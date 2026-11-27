import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header.jsx";
import Sidebar from "./Sidebar.jsx";

export default function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("moodsense-theme");
    document.documentElement.dataset.theme = savedTheme === "light" ? "light" : "dark";
  }, []);

  return (
    <div className="min-h-screen">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} collapsed={collapsed} onToggleCollapse={() => setCollapsed((value) => !value)} />
      <div className={`min-h-screen transition-[padding] duration-200 ${collapsed ? "lg:pl-[84px]" : "lg:pl-[260px]"}`}>
        <Header onMenuClick={() => setMenuOpen(true)} />
        <main className="mx-auto w-full max-w-[1500px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
          <Outlet />
        </main>
        <footer className="mx-auto max-w-[1500px] px-5 pb-7 text-center text-[11px] text-slate-600 sm:px-8 lg:px-10">MoodSense · Experimental speech-emotion estimates, not clinical advice.</footer>
      </div>
    </div>
  );
}
