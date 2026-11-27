# MoodSense — AI Emotion Intelligence

MoodSense extracts acoustic voice features with openSMILE and estimates vocal emotion with a pretrained SpeechBrain model running in the local Python service. The result is experimental and is not a reliable measurement of someone's feelings or a clinical assessment. Authentication, PostgreSQL, and persistent server-side storage are not included.

## Project structure

```text
frontend/    React, Vite, Tailwind CSS, charts, and browser audio interactions
backend/     FastAPI audio decoding and pretrained speech-emotion inference
```

## Requirements

- Node.js 20 or newer and npm
- 64-bit Python 3.11 or newer (required by the current openSMILE package)
- Internet access the first time the Python service loads the model

## Run the application

Open separate terminals from the project root.

### 1. Start the Python AI service

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

The first analysis downloads the pinned [SpeechBrain emotion model](https://huggingface.co/speechbrain/emotion-recognition-wav2vec2-IEMOCAP) and its Wav2Vec2 base weights from Hugging Face, then loads them on CPU. This may take several minutes and requires several GB of free disk space. Weights are cached under your home directory's `.cache\moodsense` folder by default; set `MOODSENSE_MODEL_CACHE` in the project-root `.env` to change this path.

The service provides:

- `GET /health` — service and model-load status
- `POST /analyze` — accepts an audio file as multipart field `file`

Audio is decoded with the FFmpeg binary bundled by `imageio-ffmpeg`, converted to mono 16 kHz, and limited to 60 seconds. openSMILE extracts eGeMAPSv02 functionals such as pitch, loudness, jitter, shimmer, and harmonics-to-noise ratio. SpeechBrain estimates one of four vocal emotion categories: happy, sad, angry, or neutral. Supported formats include WAV, MP3, M4A, MP4, AAC, OGG, WebM, and FLAC. Uploads are limited to 20 MB.

### 2. Start the React frontend

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). Select a recording or file and choose **Analyze voice**. The browser sends the audio to the local Python service; it is processed transiently and discarded after the request, not saved as an application record. Model downloads come from Hugging Face, but uploaded audio is not sent to Hugging Face.

### Configuration

Copy `.env.example` to `.env` in the project root to change service URLs or CORS origins. The frontend reads `VITE_AI_SERVICE_URL` (default `http://localhost:8000`). The Python service reads `FRONTEND_ORIGINS` and `MOODSENSE_MODEL_CACHE`.

## Tests and production build

```powershell
cd frontend
npm run build
```

```powershell
cd backend
python -m unittest discover -s tests
```

## Limitations and privacy

- This pretrained model estimates vocal emotion categories (happy, sad, angry, neutral). It does not recognize “calm” as a separate model category. Its model card reports 78.7% test accuracy and a 75.3% average on IEMOCAP; this is not a guarantee of accuracy for your recordings.
- Model confidence scores are not calibrated and can be wrong or biased. Vocal expression does not reliably establish a person's actual emotional state.
- openSMILE's open-source license restricts use to non-commercial purposes. Commercial product use requires a separate audEERING license; review the [openSMILE license](https://github.com/audeering/opensmile-python/blob/main/LICENSE) before using or distributing it.
- Do not use results for diagnosis, treatment, hiring, monitoring, or other consequential decisions.
- Microphone access is requested only after the user starts recording. Audio is sent to the configured AI service; with the default setup, that service runs on the same machine. The service does not persist uploaded audio.
- Model files are downloaded from Hugging Face on first inference and then cached locally. Review the model card and applicable license before changing the model.
- Dashboard charts and built-in history rows remain illustrative sample data; submitted analysis results are saved in this browser's local storage and can be cleared in Settings.
- There is no authentication or production-grade access control. Do not expose the local AI service to an untrusted network.
