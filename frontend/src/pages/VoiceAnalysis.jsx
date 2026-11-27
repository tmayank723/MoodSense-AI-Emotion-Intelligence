import { AlertCircle, ArrowRight, LoaderCircle, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import AnalysisResult from "../components/voice/AnalysisResult.jsx";
import AudioUploader from "../components/voice/AudioUploader.jsx";
import VoiceRecorder from "../components/voice/VoiceRecorder.jsx";
import { analyzeVoiceAudio } from "../services/api.js";
import { saveAnalysis } from "../utils/history.js";

function createAudioUrl(blob) {
  const extension = blob.type.includes("webm") ? "webm" : blob.type.includes("mp4") ? "m4a" : "wav";
  return { blob, name: `Voice recording.${extension}`, url: URL.createObjectURL(blob), source: "Voice recording" };
}

export default function VoiceAnalysis() {
  const [audio, setAudio] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => {
    if (audio?.url) URL.revokeObjectURL(audio.url);
  }, [audio]);

  function updateAudio(nextAudio) {
    setAudio(nextAudio);
    setResult(null);
    setError("");
  }

  async function analyzeVoice() {
    if (!audio || loading) return;
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const analysis = await analyzeVoiceAudio(audio.blob, audio.name);
      try {
        saveAnalysis({
          id: `analysis-${Date.now()}`,
          emotion: analysis.predicted_emotion,
          confidence: analysis.confidence,
          date: new Date().toISOString(),
          duration: `${Math.floor(analysis.duration_seconds / 60)}:${String(Math.round(analysis.duration_seconds % 60)).padStart(2, "0")}`,
          source: audio.source,
        });
      } catch (saveError) {
        setError(saveError.message);
      }
      setResult(analysis);
    } catch (analysisError) {
      const detail = analysisError.response?.data?.detail;
      setError(detail || (analysisError.code === "ERR_NETWORK"
        ? "Could not connect to the Python AI service. Start it with the README instructions, then try again."
        : analysisError.message || "Voice analysis failed. Please try again."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-7">
      <div className="max-w-3xl"><div className="eyebrow">A mindful moment</div><h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-[28px]">Let your voice tell a story.</h2><p className="mt-2 text-sm leading-6 text-slate-400">Record a short sample or upload audio for an experimental speech-emotion model.</p></div>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <div className="space-y-5">
          <VoiceRecorder disabled={loading} onRecordingReady={(blob) => updateAudio(createAudioUrl(blob))} />
          <div className="flex items-center gap-3"><span className="h-px flex-1 bg-white/[0.07]" /><span className="text-[10px] font-semibold tracking-[0.14em] text-slate-600">OR</span><span className="h-px flex-1 bg-white/[0.07]" /></div>
          <AudioUploader audio={audio} onAudioChange={updateAudio} disabled={loading} />
          <button className="button-primary w-full" onClick={analyzeVoice} disabled={!audio || loading}>
            {loading ? <><LoaderCircle size={17} className="animate-spin" /> Processing…</> : <>Process your voice <ArrowRight size={16} /></>}
          </button>
          {loading && <><div className="h-1 overflow-hidden rounded-full bg-slate-800"><div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-violet-500 to-cyan-300" /></div><p role="status" className="text-[11px] text-slate-500">First run may take a few minutes while the model downloads.</p></>}
          {error && <p role="alert" className="flex items-start gap-2 rounded-xl border border-amber-300/15 bg-amber-300/[0.05] px-3 py-2.5 text-xs leading-relaxed text-amber-200"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>}
        </div>
        <div className="space-y-5">
          {result ? <AnalysisResult result={result} /> : (
            <div className="surface flex min-h-[410px] flex-col items-center justify-center px-7 py-10 text-center">
              <div className="relative flex h-20 w-20 items-center justify-center rounded-[26px] border border-violet-300/10 bg-gradient-to-br from-violet-400/10 to-cyan-300/[0.04]">
                <div className="flex h-11 items-center gap-[3px]">{[12, 24, 34, 20, 29, 15, 36, 22, 12].map((height, index) => <span key={index} className="w-[3px] rounded-full bg-gradient-to-t from-violet-400/70 to-cyan-300/70" style={{ height }} />)}</div>
                <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-lg border border-[#171b2b] bg-violet-500/20 text-violet-200"><RotateCcw size={13} /></span>
              </div>
              <h3 className="mt-6 text-base font-semibold text-slate-200">Your insight will appear here</h3>
              <p className="mt-2 max-w-xs text-xs leading-relaxed text-slate-500">Choose a recording or audio file, then select “Analyse voice” to run the local speech-emotion model.</p>
              <div className="mt-7 flex flex-wrap justify-center gap-2">{["Emotion profile", "Confidence score", "Voice patterns"].map((item) => <span key={item} className="rounded-full border border-white/[0.06] px-3 py-1.5 text-[10px] text-slate-500">{item}</span>)}</div>
            </div>
          )}
        </div>
      </div>
      <div className="rounded-xl border border-white/[0.05] px-4 py-3 text-[10px] leading-relaxed text-slate-600"><b className="text-slate-500">Important:</b> The pretrained model estimates vocal emotion from speech. It can be inaccurate or biased, does not determine how someone truly feels, and is not a clinical evaluation or mental-health guidance.</div>
    </div>
  );
}
