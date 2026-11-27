import { Mic, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";

function formatTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function VoiceRecorder({ onRecordingReady, disabled }) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    if (!recording) return undefined;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  useEffect(() => () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  async function startRecording() {
    setError("");
    setSeconds(0);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Audio recording is not supported in this browser. Try a recent version of Chrome, Edge, or Firefox.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        setError("Recording stopped unexpectedly. Please try again or upload an audio file.");
        setRecording(false);
        stream.getTracks().forEach((track) => track.stop());
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (blob.size) onRecordingReady(blob);
      };
      recorder.start();
      setRecording(true);
    } catch (recordingError) {
      const message = recordingError.name === "NotAllowedError" || recordingError.name === "PermissionDeniedError"
        ? "Microphone access was denied. Allow microphone access in your browser settings, or upload an audio file instead."
        : recordingError.name === "NotFoundError"
          ? "No microphone was found. Connect a microphone or upload an audio file instead."
          : "Could not start recording. Check your microphone connection and try again.";
      setError(message);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }

  function stopRecording() {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    setRecording(false);
  }

  return (
    <section className="surface p-5 sm:p-6">
      <div className="flex items-start gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-400/10 text-violet-300"><Mic size={19} /></span><div><h2 className="text-sm font-semibold text-white">Record a voice sample</h2><p className="mt-1 text-xs leading-relaxed text-slate-500">Your microphone activates only after you press record and grant permission.</p></div></div>
      <div className="my-9 flex flex-col items-center">
        <div className="relative flex h-24 items-center justify-center gap-[4px]" aria-label={recording ? "Audio waveform recording" : "Audio waveform idle"} aria-live="polite">
          {Array.from({ length: 31 }, (_, index) => <span key={index} className={`wave-bar w-[3px] rounded-full ${recording ? "bg-gradient-to-t from-violet-500 to-cyan-300" : "bg-slate-700"}`} style={{ height: `${12 + Math.abs(Math.sin(index * 0.72)) * (recording ? 54 : 26)}px`, animationDelay: `${index * 35}ms`, animationPlayState: recording ? "running" : "paused" }} />)}
        </div>
        <span className={`mt-3 font-mono text-lg tracking-[0.16em] ${recording ? "text-violet-400" : "text-slate-400"}`}>{formatTime(seconds)}</span>
        <p className="mt-1 text-[11px] text-slate-600">{recording ? "Recording in progress" : "Recommended duration: 10–30 seconds"}</p>
        <button className={`relative mt-5 flex h-14 w-14 items-center justify-center rounded-full transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40 ${recording ? "recording-ring bg-violet-500 text-white" : "bg-violet-500 text-white shadow-lg shadow-violet-900/40"}`} onClick={recording ? stopRecording : startRecording} disabled={disabled} aria-label={recording ? "Stop recording" : "Start recording"}>
          {recording ? <Square size={19} fill="currentColor" /> : <Mic size={21} />}
        </button>
        <span className="mt-3 text-xs font-medium text-slate-400">{recording ? "Stop recording" : "Start recording"}</span>
      </div>
      {error && <p role="alert" className="rounded-xl border border-rose-400/15 bg-rose-400/[0.06] px-3 py-2.5 text-xs leading-relaxed text-rose-200">{error}</p>}
      <div className="rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2.5 text-[11px] leading-relaxed text-slate-500">Use a quiet space and speak naturally. The demo does not diagnose mental health conditions.</div>
    </section>
  );
}
