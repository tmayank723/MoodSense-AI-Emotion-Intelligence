import { AlertTriangle, Check, Mic, Moon, RotateCcw, ShieldCheck, Sun, Trash2 } from "lucide-react";
import { useState } from "react";
import { clearAnalysisHistory } from "../utils/history.js";

export default function Settings() {
  const [theme, setTheme] = useState(() => localStorage.getItem("moodsense-theme") === "light" ? "light" : "dark");
  const [message, setMessage] = useState("");

  function changeTheme(nextTheme) {
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("moodsense-theme", nextTheme);
  }

  function resetHistory() {
    try {
      clearAnalysisHistory();
      setMessage("Analysis history cleared.");
    } catch (error) {
      console.error("Could not clear MoodSense analysis history.", error);
      setMessage("Could not clear history. Check your browser storage settings and try again.");
    }
  }

  return (
    <div className="max-w-4xl space-y-7">
      <div><div className="eyebrow">Personalize your space</div><h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-[28px]">Your settings.</h2><p className="mt-2 text-sm text-slate-400">Manage the experience and learn how local audio processing works.</p></div>
      <section className="surface overflow-hidden">
        <div className="flex items-center gap-3 border-b border-white/[0.06] px-5 py-5 sm:px-6"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-400/10 text-violet-300">{theme === "light" ? <Sun size={17} /> : <Moon size={17} />}</span><div><h2 className="text-sm font-semibold text-white">Appearance</h2><p className="mt-1 text-[11px] text-slate-500">Choose your preferred interface theme</p></div></div>
        <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"><div><p className="text-xs font-medium text-slate-200">Theme</p><p className="mt-1 text-[11px] text-slate-500">Choose between the dark and light interfaces.</p></div><div className="theme-switch" role="group" aria-label="Choose appearance theme">{[["dark", "Dark", Moon], ["light", "Light", Sun]].map(([value, label, Icon]) => <button key={value} type="button" aria-pressed={theme === value} onClick={() => changeTheme(value)} className={`theme-switch-option ${theme === value ? "is-active" : ""}`}><Icon size={15} />{label}</button>)}</div></div>
      </section>
      <section className="surface overflow-hidden">
        <div className="flex items-center gap-3 border-b border-white/[0.06] px-5 py-5 sm:px-6"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300"><Mic size={17} /></span><div><h2 className="text-sm font-semibold text-white">Microphone & privacy</h2><p className="mt-1 text-[11px] text-slate-500">You remain in control of your audio</p></div></div>
        <div className="space-y-4 px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3"><Mic size={16} className="mt-0.5 shrink-0 text-violet-300" /><div><p className="text-xs font-medium text-slate-200">Microphone permission</p><p className="mt-1 text-[11px] leading-relaxed text-slate-500">Your browser will ask for permission only when you start recording. To revoke access, use the site permissions in your browser’s address bar or privacy settings.</p></div></div>
          <div className="flex items-start gap-3"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-300" /><div><p className="text-xs font-medium text-slate-200">Not a clinical tool</p><p className="mt-1 text-[11px] leading-relaxed text-slate-500">Emotion readings are randomly generated examples. They are not actual AI predictions or mental health assessments.</p></div></div>
        </div>
      </section>
      <section className="surface overflow-hidden">
        <div className="flex items-center gap-3 border-b border-white/[0.06] px-5 py-5 sm:px-6"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-400/10 text-rose-300"><Trash2 size={17} /></span><div><h2 className="text-sm font-semibold text-white">Local analysis history</h2><p className="mt-1 text-[11px] text-slate-500">Manage analysis history saved in this browser</p></div></div>
        <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"><div><p className="text-xs font-medium text-slate-200">Clear local history</p><p className="mt-1 text-[11px] text-slate-500">Remove saved analysis results from this browser.</p></div><button type="button" onClick={resetHistory} className="clear-history-button"><RotateCcw size={14} /> Clear history</button></div>
        {message && <p role="status" className={`mx-5 mb-5 flex items-center gap-2 text-xs sm:mx-6 ${message.startsWith("Could") ? "text-rose-300" : "text-emerald-300"}`}>{!message.startsWith("Could") && <Check size={14} />}{message}</p>}
      </section>
      <div className="flex items-center gap-2 text-[10px] text-slate-600"><ShieldCheck size={13} /> Audio analysis uses a local model. Authentication and persistent server storage are not enabled.</div>
    </div>
  );
}
