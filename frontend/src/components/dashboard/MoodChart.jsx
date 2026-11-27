import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { weeklyMood } from "../../data/mockData.js";

const tooltipStyle = { background: "#151a29", border: "1px solid rgba(148,163,184,.16)", borderRadius: 12, color: "#e2e8f0", fontSize: 12 };

export default function MoodChart() {
  return (
    <section className="surface min-w-0 p-5 sm:p-6">
      <div className="mb-6 flex items-start justify-between">
        <div><h2 className="text-sm font-semibold text-white">Weekly mood trend</h2><p className="mt-1 text-xs text-slate-500">A balanced look at your emotional patterns</p></div>
        <button className="button-secondary !rounded-lg !px-3 !py-2 !text-[11px]" type="button">This week <span className="text-slate-500">⌄</span></button>
      </div>
      <div className="h-[245px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weeklyMood} barGap={5} margin={{ top: 4, right: 3, left: -24, bottom: 0 }}>
            <CartesianGrid stroke="rgba(148,163,184,.08)" vertical={false} />
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 11 }} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 10 }} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(255,255,255,.025)" }} />
            <Bar dataKey="calm" name="Calm" stackId="a" fill="#22d3ee" radius={[0, 0, 0, 0]} />
            <Bar dataKey="happy" name="Happy" stackId="a" fill="#8b5cf6" />
            <Bar dataKey="neutral" name="Neutral" stackId="a" fill="#475569" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex flex-wrap gap-4">
        {[["Calm", "#22d3ee"], ["Happy", "#8b5cf6"], ["Neutral", "#475569"]].map(([label, color]) => <span className="flex items-center gap-2 text-[11px] text-slate-400" key={label}><i className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />{label}</span>)}
      </div>
    </section>
  );
}
