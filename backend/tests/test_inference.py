import io
import math
from pathlib import Path
import tempfile
import unittest
import wave
from types import SimpleNamespace
from unittest.mock import patch

import numpy as np
import torch
from speechbrain.utils.fetching import LocalStrategy

from app.main import (
    SAMPLE_RATE,
    _classify_audio,
    _decode_audio,
    _extract_voice_features,
    _get_classifier,
)


def create_wav(duration_seconds=2):
    source_rate = 8000
    sample_count = int(source_rate * duration_seconds)
    samples = np.zeros(sample_count, dtype="<i2")
    output = io.BytesIO()
    with wave.open(output, "wb") as audio_file:
        audio_file.setnchannels(1)
        audio_file.setsampwidth(2)
        audio_file.setframerate(source_rate)
        audio_file.writeframes(samples.tobytes())
    return output.getvalue()


def create_tone_wav(duration_seconds=2):
    source_rate = 8000
    sample_count = source_rate * duration_seconds
    samples = np.array(
        [
            int(5000 * math.sin(2 * math.pi * 220 * index / source_rate))
            for index in range(sample_count)
        ],
        dtype="<i2",
    )
    output = io.BytesIO()
    with wave.open(output, "wb") as audio_file:
        audio_file.setnchannels(1)
        audio_file.setsampwidth(2)
        audio_file.setframerate(source_rate)
        audio_file.writeframes(samples.tobytes())
    return output.getvalue()


class InferenceTests(unittest.TestCase):
    def test_downloads_model_to_local_directory_without_cache_symlinks(self):
        classifier = object()
        with tempfile.TemporaryDirectory() as cache_dir:
            with (
                patch("app.main.MODEL_CACHE_DIR", Path(cache_dir)),
                patch("app.main._classifier", None),
                patch("app.main.snapshot_download", return_value="model-dir") as download,
                patch("app.main.foreign_class", return_value=classifier) as load_model,
            ):
                result = _get_classifier()

        self.assertIs(result, classifier)
        self.assertEqual(
            download.call_args.kwargs["local_dir"],
            str(Path(cache_dir) / "speechbrain-emotion-recognition-wav2vec2-IEMOCAP"),
        )
        self.assertNotIn("cache_dir", download.call_args.kwargs)
        self.assertEqual(
            load_model.call_args.kwargs["local_strategy"],
            LocalStrategy.COPY,
        )

    def test_decodes_audio_to_mono_model_sample_rate(self):
        samples, duration = _decode_audio(create_wav())

        self.assertEqual(len(samples), SAMPLE_RATE * 2)
        self.assertAlmostEqual(duration, 2.0, places=2)
        self.assertTrue(np.isfinite(samples).all())

    def test_extracts_egemaps_voice_features(self):
        samples, _ = _decode_audio(create_tone_wav())
        features = _extract_voice_features(samples)

        self.assertIn("mean_pitch_semitones", features)
        self.assertIn("local_jitter_percent", features)
        self.assertTrue(
            all(value is None or np.isfinite(value) for value in features.values())
        )

    def test_rejects_audio_shorter_than_one_second(self):
        with self.assertRaisesRegex(ValueError, "at least one second"):
            _decode_audio(create_wav(duration_seconds=0.5))

    def test_returns_normalized_scores_from_model_predictions(self):
        class FakeClassifier:
            hparams = SimpleNamespace(
                label_encoder=SimpleNamespace(
                    decode_torch=lambda indices: ["neu", "ang", "hap", "sad"]
                )
            )

            def classify_batch(self, audio):
                return torch.tensor([[0.6, 0.1, 0.2, 0.1]]), None, None, None

        with patch("app.main._get_classifier", return_value=FakeClassifier()):
            result = _classify_audio(
                np.zeros(SAMPLE_RATE, dtype=np.float32),
                {"mean_pitch_semitones": 10.0},
            )

        self.assertEqual(result["predicted_emotion"], "neutral")
        self.assertEqual(result["confidence"], 0.6)
        self.assertEqual(result["scores"]["calm"], 0.0)
        self.assertAlmostEqual(sum(result["scores"].values()), 1.0)
        self.assertFalse(result["demo"])
        self.assertEqual(result["voice_features"]["mean_pitch_semitones"], 10.0)


if __name__ == "__main__":
    unittest.main()
