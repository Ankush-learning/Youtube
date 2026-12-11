import { Play } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--yt-bg)] text-[var(--yt-text)] p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-11 h-8 rounded-lg bg-[#FF0000] flex items-center justify-center shadow-lg">
          <Play className="w-5 h-5 text-white fill-white" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">YouTube Clone</h1>
      </div>
      <p className="text-[var(--yt-text-secondary)] text-sm">
        Phase 01 initialized — React, Vite &amp; Tailwind CSS ready.
      </p>
    </div>
  );
}
