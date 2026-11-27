import { ArrowRight, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { emotionMeta } from "../../data/mockData.js";
import { getAnalysisHistory } from "../../utils/history.js";

export function formatDate(date) {
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(date));
}

export default function RecentAnalyses({ compact = false }) {
  const analyses = getAnalysisHistory().slice(0, compact ? 5 : 4);
  return (
    <section className="surface min-w-0 overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-5 sm:px-6">
        <div><h2 className="text-sm font-semibold text-white">Recent analyses</h2><p className="mt-1 text-xs text-slate-500">Your latest voice insights</p></div>
        <Link className="flex items-center gap-1 text-xs font-medium text-violet-300 transition hover:text-violet-200" to="/history">View all <ArrowRight size={14} /></Link>
      </div>
      <div className="divide-y divide-white/[0.055]">
        {analyses.map((analysis) => {
          const emotion = emotionMeta[analysis.emotion] || emotionMeta.neutral;
          return (
            <div key={analysis.id} className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg" style={{ color: emotion.color, backgroundColor: `${emotion.color}14` }}>{emotion.icon}</span>
                <div className="min-w-0"><p className="text-sm font-medium text-slate-200">{emotion.label} <span className="ml-1 text-xs font-normal text-slate-500">· {Math.round(analysis.confidence * 100)}% confidence</span></p><p className="mt-1 flex items-center gap-1.5 truncate text-[11px] text-slate-500"><Clock3 size={11} />{formatDate(analysis.date)}</p></div>
              </div>
              <span className="hidden shrink-0 rounded-lg border border-white/[0.06] px-2.5 py-1.5 text-[10px] text-slate-500 sm:block">{analysis.duration}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
