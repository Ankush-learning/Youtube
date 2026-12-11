import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Check, Radio } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDuration, formatTimeAgo, formatViews } from '../utils/format';

export default function RelatedVideos({ currentVideo, videos }) {
  const { getChannelById, autoplay, setAutoplay, watchLater, toggleWatchLater } = useApp();
  const [filter, setFilter] = useState('All');

  const currentChannel = getChannelById(currentVideo.channelId);

  const filterChips = ['All', `From ${currentChannel.name}`, currentVideo.category, 'Recently uploaded'];

  const filtered = useMemo(() => {
    if (filter === 'All') return videos;
    if (filter === `From ${currentChannel.name}`) {
      return videos.filter((v) => v.channelId === currentVideo.channelId);
    }
    if (filter === currentVideo.category) {
      return videos.filter((v) => v.category === currentVideo.category);
    }
    if (filter === 'Recently uploaded') {
      return [...videos].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    }
    return videos;
  }, [filter, videos, currentChannel.name, currentVideo.channelId, currentVideo.category]);

  return (
    <aside className="min-w-0">
      {/* Header + Autoplay Toggle */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold">Up next</span>
        <label className="flex items-center gap-2 text-xs text-[var(--yt-text-secondary)] cursor-pointer select-none">
          <span>Autoplay</span>
          <button
            type="button"
            role="switch"
            aria-checked={autoplay}
            onClick={() => setAutoplay((a) => !a)}
            className={`w-9 h-5 rounded-full transition-colors p-0.5 cursor-pointer ${
              autoplay ? 'bg-blue-500' : 'bg-[var(--yt-surface-hover)]'
            }`}
          >
            <span
              className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                autoplay ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </label>
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3">
        {filterChips.map((chip) => {
          const active = filter === chip;
          return (
            <button
              key={chip}
              type="button"
              onClick={() => setFilter(chip)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--yt-chip-active-bg)] text-[var(--yt-chip-active-text)]'
                  : 'bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)]'
              }`}
            >
              {chip}
            </button>
          );
        })}
      </div>

      {/* Video List */}
      <div className="space-y-3">
        {filtered.map((item) => {
          const ch = getChannelById(item.channelId);
          const saved = watchLater.includes(item.id);
          return (
            <div key={item.id} className="group flex gap-2.5">
              <Link
                to={`/watch/${item.id}`}
                className="relative w-42 aspect-video rounded-lg overflow-hidden bg-[var(--yt-surface)] shrink-0"
              >
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {item.isLive ? (
                  <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-[#FF0000] text-white text-[10px] font-bold flex items-center gap-0.5">
                    <Radio className="w-2.5 h-2.5" /> LIVE
                  </span>
                ) : (
                  <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/80 text-white text-[11px] font-medium tabular-nums">
                    {formatDuration(item.duration)}
                  </span>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    toggleWatchLater(item.id);
                  }}
                  title={saved ? 'Remove from Watch Later' : 'Watch later'}
                  className="absolute top-1 right-1 p-1 rounded bg-black/80 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                >
                  {saved ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Clock className="w-3.5 h-3.5" />}
                </button>
              </Link>

              <div className="min-w-0 flex-1 py-0.5">
                <Link
                  to={`/watch/${item.id}`}
                  className="text-[13px] font-medium leading-snug line-clamp-2 hover:text-[var(--yt-text)]"
                >
                  {item.title}
                </Link>
                <Link
                  to={`/channel/${ch.handle}`}
                  className="mt-1 inline-flex items-center gap-1 text-xs text-[var(--yt-text-secondary)] hover:text-[var(--yt-text)]"
                >
                  <span className="truncate">{ch.name}</span>
                  {ch.verified && <CheckCircle2 className="w-3 h-3 fill-current opacity-80 shrink-0" />}
                </Link>
                <p className="text-xs text-[var(--yt-text-secondary)] mt-0.5">
                  {formatViews(item.views)} views • {formatTimeAgo(item.publishedAt)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
