import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  MoreVertical,
  Clock,
  ListPlus,
  Share2,
  EyeOff,
  Radio,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDuration, formatTimeAgo, formatViews } from '../utils/format';

export default function VideoCard({ video, compact = false, showChannel = true }) {
  const {
    getChannelById,
    watchLater,
    toggleWatchLater,
    watchHistory,
    hideVideo,
    setPlaylistModalVideoId,
    setShareModalVideoId,
  } = useApp();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const channel = getChannelById(video.channelId);
  const isSavedLater = watchLater.includes(video.id);
  const historyEntry = watchHistory.find((h) => h.videoId === video.id);

  useEffect(() => {
    if (!menuOpen) return;
    const onOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [menuOpen]);

  return (
    <article className="group flex flex-col">
      {/* Thumbnail */}
      <Link
        to={`/watch/${video.id}`}
        className="relative aspect-video rounded-xl overflow-hidden bg-[var(--yt-surface)] block"
      >
        <img
          src={video.thumbnail}
          alt={video.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />

        {/* Quick Watch Later hover button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWatchLater(video.id);
          }}
          title={isSavedLater ? 'Saved to Watch Later' : 'Watch later'}
          className="absolute top-2 right-2 p-1.5 rounded-md bg-black/80 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black cursor-pointer"
        >
          {isSavedLater ? <Check className="w-4 h-4 text-green-400" /> : <Clock className="w-4 h-4" />}
        </button>

        {/* Duration or LIVE badge */}
        {video.isLive ? (
          <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-[#FF0000] text-white text-[11px] font-bold flex items-center gap-1 tracking-wide">
            <Radio className="w-3 h-3 animate-pulse" />
            LIVE
          </span>
        ) : (
          <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-xs font-medium tabular-nums">
            {formatDuration(video.duration)}
          </span>
        )}

        {/* Watched progress indicator */}
        {historyEntry?.progress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/25">
            <div
              className="h-full bg-[#FF0000]"
              style={{ width: `${Math.min(100, Math.round(historyEntry.progress * 100))}%` }}
            />
          </div>
        )}
      </Link>

      {/* Metadata Row */}
      <div className="flex items-start gap-3 mt-3 relative">
        {showChannel && !compact && (
          <Link to={`/channel/${channel.handle}`} className="shrink-0 mt-0.5">
            <img
              src={channel.avatar}
              alt={channel.name}
              className="w-9 h-9 rounded-full object-cover hover:opacity-90 transition-opacity"
            />
          </Link>
        )}

        <div className="min-w-0 flex-1 pr-6">
          <Link
            to={`/watch/${video.id}`}
            className="font-medium text-[15px] leading-snug line-clamp-2 text-[var(--yt-text)] hover:text-[var(--yt-text)]"
            title={video.title}
          >
            {video.title}
          </Link>

          {showChannel && (
            <Link
              to={`/channel/${channel.handle}`}
              className="mt-1 inline-flex items-center gap-1 text-[13px] text-[var(--yt-text-secondary)] hover:text-[var(--yt-text)] transition-colors"
            >
              <span className="truncate">{channel.name}</span>
              {channel.verified && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 fill-current opacity-80" />}
            </Link>
          )}

          <div className="text-[13px] text-[var(--yt-text-secondary)] flex items-center gap-1 flex-wrap mt-0.5">
            <span>{formatViews(video.views)} views</span>
            <span>•</span>
            <span>{video.isLive ? 'Streaming now' : formatTimeAgo(video.publishedAt)}</span>
          </div>
        </div>

        {/* 3-dot Quick Menu */}
        <div ref={menuRef} className="absolute right-0 top-0">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="p-1.5 rounded-full opacity-70 sm:opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-[var(--yt-surface)] transition-all cursor-pointer"
            aria-label="More video options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-8 w-52 rounded-xl bg-[var(--yt-menu-bg)] border border-[var(--yt-border)] shadow-[var(--yt-shadow)] py-1.5 z-30 animate-fade-in">
              <button
                type="button"
                onClick={() => {
                  toggleWatchLater(video.id);
                  setMenuOpen(false);
                }}
                className="w-full px-3.5 py-2 text-sm flex items-center gap-3 hover:bg-[var(--yt-surface)] cursor-pointer"
              >
                <Clock className="w-4 h-4" />
                {isSavedLater ? 'Remove Watch Later' : 'Save to Watch Later'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaylistModalVideoId(video.id);
                  setMenuOpen(false);
                }}
                className="w-full px-3.5 py-2 text-sm flex items-center gap-3 hover:bg-[var(--yt-surface)] cursor-pointer"
              >
                <ListPlus className="w-4 h-4" />
                Save to playlist
              </button>
              <button
                type="button"
                onClick={() => {
                  setShareModalVideoId(video.id);
                  setMenuOpen(false);
                }}
                className="w-full px-3.5 py-2 text-sm flex items-center gap-3 hover:bg-[var(--yt-surface)] cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>
              <hr className="my-1 border-[var(--yt-border)]" />
              <button
                type="button"
                onClick={() => {
                  hideVideo(video.id);
                  setMenuOpen(false);
                }}
                className="w-full px-3.5 py-2 text-sm flex items-center gap-3 hover:bg-[var(--yt-surface)] text-red-400 cursor-pointer"
              >
                <EyeOff className="w-4 h-4" />
                Not interested
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
