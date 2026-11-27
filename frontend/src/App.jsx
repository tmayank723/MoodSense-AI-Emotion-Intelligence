import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout.jsx";

const Settings = lazy(() => import("./pages/Settings.jsx"));
const VoiceAnalysis = lazy(() => import("./pages/VoiceAnalysis.jsx"));

export default function App() {
  return (
    <Suspense fallback={<div className="px-5 py-10 text-center text-sm text-slate-400" role="status">Loading MoodSense…</div>}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Navigate to="/analysis" replace />} />
          <Route path="analysis" element={<VoiceAnalysis />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/analysis" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
