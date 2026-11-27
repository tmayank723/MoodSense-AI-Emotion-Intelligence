import { Activity, AudioLines, ArrowUpRight, Sparkles } from "lucide-react";

const stats = [
  { label: "Voice analyses", value: "24", delta: "+12.5%", note: "vs. last week", icon: AudioLines, color: "violet" },
  { label: "Most common mood", value: "Calm", delta: "42%", note: "of your recent sessions", icon: Sparkles, color: "cyan" },
  { label: "Emotional balance", value: "Good", delta: "+8.2%", note: "vs. last week", icon: Activity, color: "emerald" },
];

const iconStyles = {
  violet: "bg-violet-400/10 text-violet-300",
  cyan: "bg-cyan-400/10 text-cyan-300",
  emerald: "bg-emerald-400/10 text-emerald-300",
};

export default function MoodSummary() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {stats.map(({ label, value, delta, note, icon: Icon, color }) => (
        <article className="surface p-5 sm:p-6" key={label}>
          <div className="flex items-start justify-between">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconStyles[color]}`}><Icon size={19} /></div>
            <span className="flex items-center gap-1 rounded-full bg-emerald-400/[0.08] px-2.5 py-1 text-[10px] font-semibold text-emerald-300"><ArrowUpRight size={12} />{delta}</span>
          </div>
          <p className="mt-5 text-sm text-slate-400">{label}</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-[27px] font-semibold tracking-tight text-white">{value}</span>
            <span className="text-[11px] text-slate-500">{note}</span>
          </div>
        </article>
      ))}
    </div>
  );
}
