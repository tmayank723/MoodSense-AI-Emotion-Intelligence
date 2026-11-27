import { Activity, AudioLines, ChevronLeft, ChevronRight, Settings2 } from "lucide-react";
import { NavLink } from "react-router-dom";

const links = [
  { to: "/analysis", label: "Voice analysis", icon: AudioLines },
];

export default function Sidebar({ open, onClose, collapsed, onToggleCollapse }) {
  return (
    <>
      {open && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-white/[0.06] bg-[#101321] transition-all duration-200 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"} ${collapsed ? "lg:w-[84px]" : ""}`}>
        <div className={`flex h-[82px] items-center border-b border-white/[0.06] px-6 ${collapsed ? "lg:justify-center lg:px-0" : ""}`}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-950/30">
            <Activity size={21} strokeWidth={2.2} />
          </div>
          <div className={`ml-3 min-w-0 ${collapsed ? "lg:hidden" : ""}`}>
            <div className="text-[15px] font-bold tracking-tight text-white">MoodSense</div>
            <div className="text-[10px] font-semibold tracking-[0.18em] text-slate-500">EMOTION INTELLIGENCE</div>
          </div>
        </div>
        <div className={`px-4 pt-8 ${collapsed ? "lg:px-3" : ""}`}>
          <p className={`mb-3 px-3 text-[10px] font-bold tracking-[0.17em] text-slate-600 ${collapsed ? "lg:hidden" : ""}`}>WORKSPACE</p>
          <nav className="space-y-1">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} onClick={onClose} title={collapsed ? label : undefined}
                className={({ isActive }) => `group flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition-colors ${isActive ? "bg-violet-500/15 text-violet-200 ring-1 ring-inset ring-violet-400/10" : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"} ${collapsed ? "lg:justify-center lg:px-0" : ""}`}>
                <Icon size={18} strokeWidth={1.8} />
                <span className={collapsed ? "lg:hidden" : ""}>{label}</span>
                {to === "/analysis" && <span className={`ml-auto h-1.5 w-1.5 rounded-full bg-cyan-400 ${collapsed ? "lg:hidden" : ""}`} />}
              </NavLink>
            ))}
          </nav>
          <p className={`mb-3 mt-9 px-3 text-[10px] font-bold tracking-[0.17em] text-slate-600 ${collapsed ? "lg:hidden" : ""}`}>PREFERENCES</p>
          <NavLink to="/settings" onClick={onClose} title={collapsed ? "Settings" : undefined}
            className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition-colors ${isActive ? "bg-violet-500/15 text-violet-200" : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"} ${collapsed ? "lg:justify-center lg:px-0" : ""}`}>
            <Settings2 size={18} strokeWidth={1.8} />
            <span className={collapsed ? "lg:hidden" : ""}>Settings</span>
          </NavLink>
        </div>
        <div className="mt-auto p-4">
          <button onClick={onToggleCollapse} className="mt-3 hidden w-full items-center justify-end rounded-lg p-2 text-slate-500 transition hover:bg-white/[0.04] hover:text-white lg:flex" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
        </div>
      </aside>
    </>
  );
}
