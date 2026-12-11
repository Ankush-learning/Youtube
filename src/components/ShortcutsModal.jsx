import { useEffect } from 'react';
import { X, Keyboard } from 'lucide-react';
import { useApp } from '../context/AppContext';

const SHORTCUT_GROUPS = [
  {
    title: 'Playback',
    items: [
      { keys: ['Space', 'K'], label: 'Play / Pause' },
      { keys: ['J'], label: 'Rewind 10 seconds' },
      { keys: ['L'], label: 'Forward 10 seconds' },
      { keys: ['←', '→'], label: 'Seek 5 seconds' },
      { keys: ['0–9'], label: 'Jump to 0%–90%' },
    ],
  },
  {
    title: 'Display & Audio',
    items: [
      { keys: ['F'], label: 'Toggle fullscreen' },
      { keys: ['T'], label: 'Toggle theater mode' },
      { keys: ['C'], label: 'Toggle closed captions' },
      { keys: ['M'], label: 'Mute / Unmute' },
      { keys: ['↑', '↓'], label: 'Volume up / down' },
    ],
  },
  {
    title: 'Navigation',
    items: [
      { keys: ['/'], label: 'Focus search bar' },
      { keys: ['?'], label: 'Open shortcuts menu' },
      { keys: ['↑', '↓'], label: 'Previous / Next Short (on Shorts page)' },
    ],
  },
];

export default function ShortcutsModal() {
  const { shortcutsModalOpen, setShortcutsModalOpen } = useApp();

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === '?') {
        e.preventDefault();
        setShortcutsModalOpen((open) => !open);
      } else if (e.key === 'Escape' && shortcutsModalOpen) {
        setShortcutsModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shortcutsModalOpen, setShortcutsModalOpen]);

  if (!shortcutsModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => setShortcutsModalOpen(false)}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[var(--yt-menu-bg)] border border-[var(--yt-border)] p-6 shadow-2xl animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-[var(--yt-border)] mb-5">
          <div className="flex items-center gap-2.5">
            <Keyboard className="w-5 h-5 text-red-500" />
            <h2 className="text-lg font-bold">Keyboard shortcuts</h2>
          </div>
          <button
            type="button"
            onClick={() => setShortcutsModalOpen(false)}
            className="p-1.5 rounded-full hover:bg-[var(--yt-surface)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.title} className={group.title === 'Navigation' ? 'sm:col-span-2' : ''}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--yt-text-secondary)] mb-3">
                {group.title}
              </h3>
              <div className="space-y-2">
                {group.items.map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-[var(--yt-text)]/90">{item.label}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      {item.keys.map((k) => (
                        <kbd
                          key={k}
                          className="px-2 py-0.5 rounded-md bg-[var(--yt-surface)] border border-[var(--yt-border)] text-xs font-mono font-semibold"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
