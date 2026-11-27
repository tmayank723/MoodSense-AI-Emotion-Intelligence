import { Check, Heart, MessageSquare, Sparkles, ThumbsDown, ThumbsUp } from "lucide-react";
import { useState } from "react";
import { emotionMeta } from "../../data/mockData.js";

export default function AnalysisResult({ result }) {
  const [feedback, setFeedback] = useState("");
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  if (!result) return null;

  const emotion = emotionMeta[result.predicted_emotion] || emotionMeta.neutral;
  return (
    <section className="surface overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4 sm:px-6">
        <div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-400/10 text-violet-300"><Sparkles size={14} /></span><h2 className="text-sm font-semibold text-white">Your voice insight</h2></div>
        <span className="rounded-full border border-cyan-300/15 bg-cyan-300/[0.06] px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] text-cyan-200">{result.demo ? "DEMO RESULT" : "MODEL RESULT"}</span>
      </div>
      <div className="p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-3xl" style={{ background: `linear-gradient(145deg, ${emotion.color}25, ${emotion.color}08)`, color: emotion.color }}>{emotion.icon}</div>
          <div className="min-w-0"><p className="text-xs text-slate-500">Estimated vocal emotion</p><p className="mt-1 text-2xl font-semibold tracking-tight text-white">{emotion.label}</p><p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400"><Heart size={11} className="text-rose-300" /> A moment to notice, not a diagnosis</p></div>
        </div>
        <div className="mt-6 rounded-xl border border-white/[0.05] bg-white/[0.02] p-4">
          <div className="mb-4 flex items-center justify-between"><span className="text-xs font-medium text-slate-300">Emotion distribution</span><span className="text-[10px] text-slate-600">{result.demo ? "Illustrative" : "Model scores"}</span></div>
          <div className="space-y-3">
            {Object.entries(result.scores).map(([key, score]) => {
              const meta = emotionMeta[key];
              return <div key={key} className="grid grid-cols-[62px_1fr_34px] items-center gap-3"><span className="text-[11px] text-slate-400">{meta.label}</span><div className="h-1.5 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full transition-all duration-700" style={{ width: `${score * 100}%`, background: meta.color }} /></div><span className="text-right font-mono text-[10px] text-slate-500">{Math.round(score * 100)}%</span></div>;
            })}
          </div>
        </div>
        {result.voice_features && <div className="mt-4 rounded-xl border border-white/[0.05] bg-white/[0.02] p-4">
          <div className="mb-3 text-xs font-medium text-slate-300">Voice characteristics <span className="ml-1 font-normal text-slate-600">· openSMILE eGeMAPSv02</span></div>
          <div className="grid grid-cols-2 gap-3">
            {[
              ["Mean pitch", result.voice_features.mean_pitch_semitones, "st"],
              ["Mean loudness", result.voice_features.mean_loudness_sone, "sone"],
              ["Local jitter", result.voice_features.local_jitter_percent, "%"],
              ["Local shimmer", result.voice_features.local_shimmer_db, "dB"],
              ["Harmonics-to-noise", result.voice_features.harmonics_to_noise_db, "dB"],
            ].map(([label, value, unit]) => <div key={label} className="rounded-lg bg-white/[0.02] px-3 py-2"><p className="text-[10px] text-slate-500">{label}</p><p className="mt-1 text-xs font-medium text-slate-300">{value == null ? "—" : `${Number(value).toFixed(2)} ${unit}`}</p></div>)}
          </div>
        </div>}
        <div className="mt-4 flex items-center justify-between rounded-xl bg-violet-400/[0.055] px-4 py-3"><span className="text-xs text-slate-300">Model confidence (not calibrated)</span><span className="text-sm font-semibold text-violet-200">{Math.round(result.confidence * 100)}%</span></div>
        {result.demo && <p className="mt-4 text-[10px] leading-relaxed text-slate-600">This is simulated sample data, not an actual AI assessment.</p>}
        <div className="mt-5 border-t border-white/[0.06] pt-4">
          <p className="flex items-center gap-2 text-xs font-medium text-slate-300"><MessageSquare size={13} className="text-slate-500" />How did this result feel?</p>
          {submitted ? (
            <p role="status" className="feedback-thank-you mt-3 flex items-center gap-2 text-xs"><Check size={14} />Thank you for sharing your feedback.</p>
          ) : (
            <>
              <div className="mt-3 flex flex-wrap gap-2">
                <button className={`button-secondary !px-3 !py-2 !text-[11px] ${feedback === "helpful" ? "feedback-helpful-selected" : ""}`} onClick={() => setFeedback("helpful")}><ThumbsUp size={13} /> Helpful</button>
                <button className={`button-secondary !px-3 !py-2 !text-[11px] ${feedback === "not-helpful" ? "feedback-not-helpful-selected" : ""}`} onClick={() => setFeedback("not-helpful")}><ThumbsDown size={13} /> Not quite</button>
              </div>
              {feedback && <div className="mt-3 flex min-w-0 gap-2"><input maxLength={240} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Anything you'd like to add? (optional)" spellCheck={false} className="feedback-note-input min-w-0 flex-1" /><button className="feedback-send-button" onClick={() => setSubmitted(true)}>Send</button></div>}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
