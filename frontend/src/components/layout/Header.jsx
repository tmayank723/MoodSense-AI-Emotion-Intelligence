import { Menu } from "lucide-react";
import { useLocation } from "react-router-dom";

const pageTitles = {
  "/analysis": ["Voice analysis", "Understand the emotion behind your voice"],
  "/settings": ["Settings", "Manage your preferences and local data"],
};

export default function Header({ onMenuClick }) {
  const { pathname } = useLocation();
  const [title, subtitle] = pageTitles[pathname] || pageTitles["/analysis"];
  return (
    <header className="sticky top-0 z-20 flex h-[82px] items-center justify-between border-b border-white/[0.06] bg-[#090b14]/85 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
      <div className="flex min-w-0 items-center gap-3">
        <button className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden" onClick={onMenuClick} aria-label="Open navigation"><Menu size={20} /></button>
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold tracking-tight text-white sm:text-lg">{title}</h1>
          <p className="hidden truncate text-xs text-slate-500 sm:block">{subtitle}</p>
        </div>
      </div>
      <div className="flex items-center">
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-violet-300/20 bg-gradient-to-br from-violet-400/30 to-cyan-400/20 text-xs font-bold text-violet-100" aria-label="Demo profile">MS</div>
      </div>
    </header>
  );
}
