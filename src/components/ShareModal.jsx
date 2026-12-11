import { useState } from 'react';
import { X, Copy, Check, Code2, Link2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDuration } from '../utils/format';

export default function ShareModal() {
  const { shareModalVideoId, setShareModalVideoId, getVideoById, addToast } = useApp();
  const [includeTimestamp, setIncludeTimestamp] = useState(false);
  const [timestampSec, setTimestampSec] = useState(45);
  const [copied, setCopied] = useState(false);
  const [showEmbed, setShowEmbed] = useState(false);

  if (!shareModalVideoId) return null;
  const video = getVideoById(shareModalVideoId);
  if (!video) return null;

  const baseUrl = `${window.location.origin}/watch/${video.id}`;
  const shareUrl = includeTimestamp ? `${baseUrl}?t=${timestampSec}` : baseUrl;
  const embedCode = `<iframe width="560" height="315" src="${shareUrl}" title="${video.title}" frameborder="0" allowfullscreen></iframe>`;

  const copyText = (text, label = 'Link copied to clipboard') => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    addToast(label);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => setShareModalVideoId(null)}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[var(--yt-menu-bg)] border border-[var(--yt-border)] p-5 shadow-2xl animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-base">Share</h3>
          <button
            type="button"
            onClick={() => setShareModalVideoId(null)}
            className="p-1.5 rounded-full hover:bg-[var(--yt-surface)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Share Mode Quick Tiles */}
        <div className="grid grid-cols-3 gap-2.5 mb-4">
          <button
            type="button"
            onClick={() => setShowEmbed((s) => !s)}
            className="p-3 rounded-xl bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] flex flex-col items-center gap-1.5 text-xs font-medium cursor-pointer"
          >
            <Code2 className="w-5 h-5" />
            Embed
          </button>
          <button
            type="button"
            onClick={() => copyText(shareUrl, 'Direct link copied')}
            className="p-3 rounded-xl bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] flex flex-col items-center gap-1.5 text-xs font-medium cursor-pointer"
          >
            <Link2 className="w-5 h-5 text-blue-400" />
            Copy URL
          </button>
          <a
            href={`mailto:?subject=${encodeURIComponent(video.title)}&body=${encodeURIComponent(shareUrl)}`}
            className="p-3 rounded-xl bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] flex flex-col items-center gap-1.5 text-xs font-medium"
          >
            <span className="text-base leading-5">✉️</span>
            Email
          </a>
        </div>

        {/* URL Box */}
        <div className="flex items-center gap-2 p-2 rounded-xl bg-[var(--yt-bg)] border border-[var(--yt-border)]">
          <input
            type="text"
            readOnly
            value={shareUrl}
            className="flex-1 bg-transparent text-xs px-2 outline-none text-[var(--yt-text-secondary)]"
          />
          <button
            type="button"
            onClick={() => copyText(shareUrl)}
            className="px-3.5 py-1.5 rounded-full bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        {/* Start at timestamp */}
        <div className="mt-4 flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includeTimestamp}
              onChange={(e) => setIncludeTimestamp(e.target.checked)}
              className="accent-blue-500"
            />
            <span>Start at</span>
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              max={video.duration || 600}
              disabled={!includeTimestamp}
              value={timestampSec}
              onChange={(e) => setTimestampSec(Math.max(0, Number(e.target.value)))}
              className="w-20 px-2 py-1 rounded bg-[var(--yt-surface)] text-right outline-none disabled:opacity-40"
            />
            <span className="text-[var(--yt-text-secondary)] tabular-nums">
              ({formatDuration(timestampSec)})
            </span>
          </div>
        </div>

        {showEmbed && (
          <div className="mt-4 pt-4 border-t border-[var(--yt-border)]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium">Embed HTML</span>
              <button
                type="button"
                onClick={() => copyText(embedCode, 'Embed code copied')}
                className="text-xs text-blue-400 hover:underline cursor-pointer"
              >
                Copy code
              </button>
            </div>
            <textarea
              readOnly
              rows={3}
              value={embedCode}
              className="w-full p-2.5 rounded-lg bg-[var(--yt-bg)] border border-[var(--yt-border)] text-[11px] font-mono outline-none resize-none"
            />
          </div>
        )}
      </div>
    </div>
  );
}
