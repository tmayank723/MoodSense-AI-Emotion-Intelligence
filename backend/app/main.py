import ctypes
import logging
import os
from pathlib import Path
import subprocess
from threading import Lock

import imageio_ffmpeg
import numpy as np
import opensmile
import torch
from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from huggingface_hub import snapshot_download
from huggingface_hub.utils import HfHubHTTPError
from speechbrain.inference.interfaces import foreign_class
from speechbrain.utils.fetching import LocalStrategy
from starlette.concurrency import run_in_threadpool

logger = logging.getLogger("moodsense.ai")
load_dotenv(Path(__file__).resolve().parents[2] / ".env")
MODEL_ID = "speechbrain/emotion-recognition-wav2vec2-IEMOCAP"
MODEL_REVISION = "117a9c3dff08be81a3628eecf6a66b547ec1659b"
MODEL_CACHE_DIR = Path(
    os.getenv("MOODSENSE_MODEL_CACHE", Path.home() / ".cache" / "moodsense")
)
SAMPLE_RATE = 16_000
MAX_AUDIO_BYTES = 20 * 1024 * 1024
MAX_AUDIO_SECONDS = 60
MIN_AUDIO_SECONDS = 1
EMOTION_LABELS = {
    "ang": "angry",
    "angry": "angry",
    "hap": "happy",
    "happy": "happy",
    "neu": "neutral",
    "neutral": "neutral",
    "sad": "sad",
}

_classifier = None
_classifier_lock = Lock()
_feature_extractor = None
_feature_extractor_lock = Lock()
_inference_lock = Lock()

OPENSMILE_FEATURES = {
    "mean_pitch_semitones": "F0semitoneFrom27.5Hz_sma3nz_amean",
    "mean_loudness_sone": "loudness_sma3_amean",
    "local_jitter_percent": "jitterLocal_sma3nz_amean",
    "local_shimmer_db": "shimmerLocaldB_sma3nz_amean",
    "harmonics_to_noise_db": "HNRdBACF_sma3nz_amean",
}


def _windows_ascii_path(path):
    if path.isascii():
        return path

    kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
    get_short_path_name = kernel32.GetShortPathNameW
    get_short_path_name.argtypes = [
        ctypes.c_wchar_p,
        ctypes.c_wchar_p,
        ctypes.c_uint,
    ]
    get_short_path_name.restype = ctypes.c_uint
    required_size = get_short_path_name(path, None, 0)
    if not required_size:
        raise ctypes.WinError(ctypes.get_last_error())

    buffer = ctypes.create_unicode_buffer(required_size)
    if not get_short_path_name(path, buffer, required_size):
        raise ctypes.WinError(ctypes.get_last_error())

    short_path = buffer.value
    if not short_path.isascii():
        raise OSError("OpenSMILE requires an ASCII-compatible config path.")
    return short_path


class _WindowsCompatibleSmile(opensmile.Smile):
    @property
    def default_config_root(self):
        return _windows_ascii_path(super().default_config_root)


app = FastAPI(
    title="MoodSense AI Service",
    description="Local openSMILE feature extraction and SpeechBrain speech-emotion inference.",
    version="0.3.0",
)

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


def _get_classifier():
    global _classifier
    if _classifier is None:
        with _classifier_lock:
            if _classifier is None:
                MODEL_CACHE_DIR.mkdir(parents=True, exist_ok=True)
                model_dir = snapshot_download(
                    repo_id=MODEL_ID,
                    revision=MODEL_REVISION,
                    local_dir=str(
                        MODEL_CACHE_DIR
                        / "speechbrain-emotion-recognition-wav2vec2-IEMOCAP"
                    ),
                    allow_patterns=[
                        "custom_interface.py",
                        "hyperparams.yaml",
                        "label_encoder.txt",
                        "*.ckpt",
                    ],
                )
                _classifier = foreign_class(
                    source=model_dir,
                    pymodule_file="custom_interface.py",
                    classname="CustomEncoderWav2vec2Classifier",
                    savedir=model_dir,
                    overrides={"pretrained_path": Path(model_dir).as_posix()},
                    local_strategy=LocalStrategy.COPY,
                    run_opts={"device": "cpu"},
                )
    return _classifier


def _get_feature_extractor():
    global _feature_extractor
    if _feature_extractor is None:
        with _feature_extractor_lock:
            if _feature_extractor is None:
                smile_class = (
                    _WindowsCompatibleSmile if os.name == "nt" else opensmile.Smile
                )
                _feature_extractor = smile_class(
                    feature_set=opensmile.FeatureSet.eGeMAPSv02,
                    feature_level=opensmile.FeatureLevel.Functionals,
                )
    return _feature_extractor


def _decode_audio(audio_bytes):
    try:
        decoded = subprocess.run(
            [
                imageio_ffmpeg.get_ffmpeg_exe(),
                "-nostdin",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                "pipe:0",
                "-t",
                str(MAX_AUDIO_SECONDS + 1),
                "-vn",
                "-ac",
                "1",
                "-ar",
                str(SAMPLE_RATE),
                "-f",
                "f32le",
                "pipe:1",
            ],
            input=audio_bytes,
            capture_output=True,
            timeout=30,
        )
    except subprocess.TimeoutExpired as error:
        raise ValueError("Audio decoding took too long. Try a shorter audio file.") from error

    if decoded.returncode != 0 or not decoded.stdout:
        raise ValueError("Could not decode this audio. Try a WAV, MP3, M4A, OGG, or WebM file.")

    try:
        audio = np.frombuffer(decoded.stdout, dtype="<f4").copy()
    except ValueError as error:
        raise ValueError(
            "Could not decode this audio. Try a WAV, MP3, M4A, OGG, or WebM file."
        ) from error

    if audio.size == 0:
        raise ValueError("The uploaded audio contains no readable samples.")

    duration = len(audio) / SAMPLE_RATE
    if duration < MIN_AUDIO_SECONDS:
        raise ValueError("Please provide at least one second of audio.")
    if not np.isfinite(audio).all():
        raise ValueError("The audio contains invalid sample values.")

    return audio, duration


def _extract_voice_features(audio):
    features = _get_feature_extractor().process_signal(audio, SAMPLE_RATE)
    if features.empty:
        raise RuntimeError("openSMILE did not return any acoustic features.")

    feature_row = features.iloc[0]
    missing_features = set(OPENSMILE_FEATURES.values()) - set(feature_row.index)
    if missing_features:
        raise RuntimeError(
            f"openSMILE did not return expected features: {sorted(missing_features)}"
        )

    multipliers = {"local_jitter_percent": 100}
    extracted = {}
    for name, feature_name in OPENSMILE_FEATURES.items():
        value = float(feature_row[feature_name])
        extracted[name] = (
            round(value * multipliers.get(name, 1), 4)
            if np.isfinite(value)
            else None
        )
    return extracted


def _classify_audio(audio, voice_features):
    classifier = _get_classifier()
    with torch.inference_mode():
        probabilities, _, _, _ = classifier.classify_batch(
            torch.from_numpy(np.ascontiguousarray(audio)).float()
        )
    probabilities = probabilities.squeeze(0).detach().cpu()
    labels = classifier.hparams.label_encoder.decode_torch(
        torch.arange(probabilities.shape[-1])
    )

    scores = {emotion: 0.0 for emotion in ("happy", "sad", "angry", "calm", "neutral")}
    for label, probability in zip(labels, probabilities.tolist()):
        emotion = EMOTION_LABELS.get(label)
        if emotion is None:
            raise RuntimeError(f"The model returned an unsupported emotion label: {label}")
        scores[emotion] = float(probability)

    total = sum(scores.values())
    if not np.isfinite(total) or total <= 0:
        raise RuntimeError("The model returned invalid emotion scores.")
    scores = {emotion: score / total for emotion, score in scores.items()}
    predicted_emotion = max(scores, key=scores.get)

    return {
        "demo": False,
        "predicted_emotion": predicted_emotion,
        "confidence": scores[predicted_emotion],
        "scores": scores,
        "model": MODEL_ID,
        "voice_features": voice_features,
        "duration_seconds": round(len(audio) / SAMPLE_RATE, 2),
        "warning": "Experimental voice-emotion estimate. The model reports 78.7% accuracy (75.3% average) on IEMOCAP test data; performance may differ on your recordings. This is not a clinical assessment.",
    }


def _analyze_audio(audio):
    with _inference_lock:
        voice_features = _extract_voice_features(audio)
        return _classify_audio(audio, voice_features)


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "moodsense-ai",
        "inference_enabled": True,
        "model": MODEL_ID,
        "model_loaded": _classifier is not None,
        "feature_extractor_ready": _feature_extractor is not None,
    }


@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    audio_bytes = await file.read(MAX_AUDIO_BYTES + 1)
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Choose a non-empty audio file.")
    if len(audio_bytes) > MAX_AUDIO_BYTES:
        raise HTTPException(status_code=413, detail="Audio file must be 20 MB or smaller.")

    try:
        audio, _ = await run_in_threadpool(_decode_audio, audio_bytes)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error

    try:
        return await run_in_threadpool(_analyze_audio, audio)
    except (HfHubHTTPError, OSError, ImportError, RuntimeError, ValueError) as error:
        logger.exception("Speech-emotion inference failed.")
        raise HTTPException(
            status_code=503,
            detail="Voice feature extraction or emotion inference failed. Check the AI service logs and model download, then try again.",
        ) from error
