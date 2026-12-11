import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Trash2, PauseCircle, PlayCircle, X, History, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDuration, formatTimeAgo, formatViews } from '../utils/format';

export default function HistoryPage() {
  const {
    watchHistory,
    historyPaused,
    setHistoryPaused,
    removeHistoryItem,
    clearWatchHistory,
    getVideoById,
    getChannelById,
  } = useApp();

  const [query, setQuery] = useState('');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return watchHistory
      .map((entry) => ({
        ...entry,
        video: getVideoById(entry.videoId),
      }))
      .filter((item) => {
        if (!item.video) return false;
        if (!q) return true;
        const ch = getChannelById(item.video.channelId);
        return (
          item.video.title.toLowerCase().includes(q) ||
          ch.name.toLowerCase().includes(q) ||
          item.video.category.toLowerCase().includes(q)
        );
      });
  }, [watchHistory, query, getVideoById, getChannelById]);

  const todayStr = new Date().toDateString();
  const todayItems = items.filter((i) => new Date(i.watchedAt).toDateString() === todayStr);
  const earlierItems = items.filter((i) => new Date(i.watchedAt).toDateString() !== todayStr);

  const renderGroup = (title, list) => {
    if (!list.length) return null;
    return (
      <section className="mb-8">
        <h2 className="text-base font-bold mb-4">{title}</h2>
        <div className="space-y-4">
          {list.map(({ video, progress, watchedAt }) => {
            const ch = getChannelById(video.channelId);
            return (
              <article key={video.id} className="group flex flex-col sm:flex-row gap-4 relative pr-8">
                <Link
                  to={`/watch/${video.id}`}
                  className="relative w-full sm:w-60 aspect-video rounded-xl overflow-hidden bg-[var(--yt-surface)] shrink-0"
                >
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-xs tabular-nums">
                    {formatDuration(video.duration)}
                  </span>
                  {progress > 0 && (
                    <div className="absolute bottom-0 inset-x-0 h-1 bg-white/25">
                      <div
                        className="h-full bg-[#FF0000]"
                        style={{ width: `${Math.min(100, Math.round(progress * 100))}%` }}
                      />
                    </div>
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <Link to={`/watch/${video.id}`} className="font-medium text-base leading-snug line-clamp-2">
                    {video.title}
                  </Link>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--yt-text-secondary)] flex-wrap">
                    <Link to={`/channel/${ch.handle}`} className="hover:text-[var(--yt-text)] inline-flex items-center gap-1">
                      <span>{ch.name}</span>
                      {ch.verified && <CheckCircle2 className="w-3 h-3 fill-current opacity-80" />}
                    </Link>
                    <span>•</span>
                    <span>{formatViews(video.views)} views</span>
                    <span>•</span>
                    <span>Watched {formatTimeAgo(watchedAt)}</span>
                  </div>
                  <p className="mt-2 text-xs text-[var(--yt-text-secondary)] line-clamp-2">
                    {video.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeHistoryItem(video.id)}
                  title="Remove from watch history"
                  className="absolute right-0 top-1 p-1.5 rounded-full hover:bg-[var(--yt-surface)] text-[var(--yt-text-secondary)] hover:text-[var(--yt-text)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </article>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-16 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-8">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold mb-6">Watch history</h1>

        {items.length === 0 ? (
          <div className="py-16 text-center rounded-2xl border border-[var(--yt-border)] bg-[var(--yt-bg-elevated)]">
            <History className="w-10 h-10 mx-auto text-[var(--yt-text-secondary)] mb-3" />
            <p className="font-medium text-base">
              {query ? 'No matching videos in watch history' : 'Your watch history is empty'}
            </p>
            <p className="text-xs text-[var(--yt-text-secondary)] mt-1">
              {historyPaused
                ? 'Watch history is currently paused.'
                : 'Videos you watch will appear here automatically.'}
            </p>
          </div>
        ) : (
          <>
            {renderGroup('Today', todayItems)}
            {renderGroup('Earlier', earlierItems)}
          </>
        )}
      </div>

      {/* Right History Controls Sidebar */}
      <aside className="space-y-4 lg:pt-12">
        <div className="flex items-center gap-2 border-b border-[var(--yt-border)] pb-2">
          <Search className="w-4 h-4 text-[var(--yt-text-secondary)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search watch history"
            className="flex-1 bg-transparent text-sm outline-none"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} className="cursor-pointer">
              <X className="w-4 h-4 text-[var(--yt-text-secondary)]" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={clearWatchHistory}
          disabled={watchHistory.length === 0}
          className="w-full px-3.5 py-2.5 rounded-full hover:bg-[var(--yt-surface)] disabled:opacity-40 flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          Clear all watch history
        </button>

        <button
          type="button"
          onClick={() => setHistoryPaused((p) => !p)}
          className="w-full px-3.5 py-2.5 rounded-full hover:bg-[var(--yt-surface)] flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer"
        >
          {historyPaused ? (
            <>
              <PlayCircle className="w-4 h-4 text-green-400" />
              Turn on watch history
            </>
          ) : (
            <>
              <PauseCircle className="w-4 h-4" />
              Pause watch history
            </>
          )}
        </button>
      </aside>
    </div>
  );
}
