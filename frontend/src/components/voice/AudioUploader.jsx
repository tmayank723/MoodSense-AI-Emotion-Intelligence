import { FileAudio2, FileUp, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const ACCEPTED_TYPES = ["audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/wave", "audio/mp4", "audio/x-m4a", "audio/aac", "audio/ogg", "audio/webm", "audio/flac"];
const ACCEPTED_EXTENSIONS = /\.(mp3|wav|m4a|mp4|aac|ogg|webm|flac)$/i;

export default function AudioUploader({ audio, onAudioChange, disabled }) {
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => () => {
    if (audio?.url) URL.revokeObjectURL(audio.url);
  }, [audio]);

  function acceptFile(file) {
    setError("");
    if (!file) return;
    if (!(ACCEPTED_TYPES.includes(file.type) || ACCEPTED_EXTENSIONS.test(file.name))) {
      setError("Unsupported file type. Choose an MP3, WAV, M4A, AAC, OGG, WebM, or FLAC audio file.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError("This file is larger than 20 MB. Choose a smaller audio file.");
      return;
    }
    onAudioChange({ blob: file, name: file.name, url: URL.createObjectURL(file), source: "Uploaded audio" });
  }

  function clearFile() {
    setError("");
    onAudioChange(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <section className="surface p-5 sm:p-6">
      <div className="flex items-start gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300"><FileAudio2 size={19} /></span><div><h2 className="text-sm font-semibold text-white">Upload an audio file</h2><p className="mt-1 text-xs text-slate-500">MP3, WAV, M4A, AAC, OGG, WebM or FLAC · up to 20 MB</p></div></div>
      {!audio ? (
        <button type="button" disabled={disabled} onClick={() => inputRef.current?.click()} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); acceptFile(event.dataTransfer.files[0]); }}
          className={`mt-6 flex min-h-40 w-full flex-col items-center justify-center rounded-2xl border border-dashed px-4 text-center transition disabled:cursor-not-allowed disabled:opacity-50 ${dragging ? "border-cyan-300/60 bg-cyan-300/[0.06]" : "border-slate-700/80 bg-white/[0.015] hover:border-violet-300/40 hover:bg-violet-400/[0.03]"}`}>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800/80 text-slate-300"><FileUp size={19} /></span>
          <span className="mt-3 text-xs font-medium text-slate-300">Drop your audio here or <span className="text-violet-300">browse files</span></span>
          <span className="mt-1.5 text-[10px] text-slate-600">Sent only to your local Python service for analysis</span>
          <input ref={inputRef} className="sr-only" type="file" accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.webm,.flac" onChange={(event) => acceptFile(event.target.files?.[0])} />
        </button>
      ) : (
        <div className="mt-6 rounded-2xl border border-cyan-300/10 bg-cyan-300/[0.035] p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-300/10 text-cyan-200"><FileAudio2 size={18} /></span>
            <div className="min-w-0 flex-1"><p className="truncate text-xs font-medium text-slate-200">{audio.name}</p><p className="mt-1 text-[10px] text-slate-500">{(audio.blob.size / (1024 * 1024)).toFixed(2)} MB · Ready to preview</p></div>
            <button type="button" onClick={clearFile} className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white" aria-label="Remove audio file"><X size={16} /></button>
          </div>
          <audio className="mt-4 h-9 w-full" controls src={audio.url}>Your browser does not support audio playback.</audio>
        </div>
      )}
      {error && <p role="alert" className="mt-3 rounded-xl border border-rose-400/15 bg-rose-400/[0.06] px-3 py-2.5 text-xs leading-relaxed text-rose-200">{error}</p>}
    </section>
  );
}
