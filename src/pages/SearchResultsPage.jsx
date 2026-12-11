import { useState, useMemo } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  SlidersHorizontal,
  CheckCircle2,
  Clock,
  Check,
  SearchX,
  Radio,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatDuration,
  formatSubscribers,
  formatTimeAgo,
  formatViews,
  escapeRegex,
} from '../utils/format';

function HighlightText({ text, query }) {
  if (!query.trim()) return text;
  const regex = new RegExp(`(${escapeRegex(query.trim())})`, 'gi');
  const parts = String(text).split(regex);
  return parts.map((part, i) =>
    part.toLowerCase() === query.trim().toLowerCase() ? (
      <mark key={i} className="bg-transparent font-bold text-[var(--yt-text)] underline decoration-red-500/60">
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

export default function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('search_query') || '';

  const {
    allVideos,
    channels,
    getChannelById,
    subscriptions,
    toggleSubscribe,
    watchLater,
    toggleWatchLater,
    addSearchTerm,
  } = useApp();

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'videos' | 'channels' | '4k' | 'live'
  const [uploadDate, setUploadDate] = useState('any'); // 'any' | 'week' | 'month' | 'year'
  const [durationFilter, setDurationFilter] = useState('any'); // 'any' | 'short' | 'medium' | 'long'
  const [sortBy, setSortBy] = useState('relevance'); // 'relevance' | 'date' | 'views' | 'likes'

  const qLower = query.trim().toLowerCase();

  const matchingChannels = useMemo(() => {
    if (!qLower || typeFilter === 'videos' || typeFilter === '4k' || typeFilter === 'live') return [];
    return channels.filter(
      (c) =>
        c.name.toLowerCase().includes(qLower) ||
        c.handle.toLowerCase().includes(qLower) ||
        c.description.toLowerCase().includes(qLower)
    );
  }, [channels, qLower, typeFilter]);

  const matchingVideos = useMemo(() => {
    if (typeFilter === 'channels') return [];
    const now = new Date('2026-12-11T23:00:00Z');

    let list = allVideos.filter((v) => {
      const ch = getChannelById(v.channelId);
      const matchesQuery =
        !qLower ||
        v.title.toLowerCase().includes(qLower) ||
        v.description.toLowerCase().includes(qLower) ||
        v.category.toLowerCase().includes(qLower) ||
        v.tags?.some((t) => t.toLowerCase().includes(qLower)) ||
        ch.name.toLowerCase().includes(qLower);

      if (!matchesQuery) return false;
      if (typeFilter === '4k' && v.quality !== '4K') return false;
      if (typeFilter === 'live' && !v.isLive) return false;

      if (uploadDate !== 'any') {
        const diffDays = (now - new Date(v.publishedAt)) / (1000 * 60 * 60 * 24);
        if (uploadDate === 'week' && diffDays > 7) return false;
        if (uploadDate === 'month' && diffDays > 31) return false;
        if (uploadDate === 'year' && diffDays > 365) return false;
      }

      if (durationFilter === 'short' && v.duration >= 480) return false;
      if (durationFilter === 'medium' && (v.duration < 480 || v.duration > 720)) return false;
      if (durationFilter === 'long' && v.duration <= 720) return false;

      return true;
    });

    if (sortBy === 'date') {
      list = [...list].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    } else if (sortBy === 'views') {
      list = [...list].sort((a, b) => b.views - a.views);
    } else if (sortBy === 'likes') {
      list = [...list].sort((a, b) => b.likes - a.likes);
    } else if (qLower) {
      list = [...list].sort((a, b) => {
        const score = (v) =>
          (v.title.toLowerCase().includes(qLower) ? 10 : 0) +
          (v.tags?.some((t) => t.toLowerCase().includes(qLower)) ? 4 : 0);
        return score(b) - score(a);
      });
    }

    return list;
  }, [allVideos, getChannelById, qLower, typeFilter, uploadDate, durationFilter, sortBy]);

  const hasActiveFilters =
    typeFilter !== 'all' || uploadDate !== 'any' || durationFilter !== 'any' || sortBy !== 'relevance';

  const resetFilters = () => {
    setTypeFilter('all');
    setUploadDate('any');
    setDurationFilter('any');
    setSortBy('relevance');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 pb-16">
      {/* Top Filter Bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap pb-3 border-b border-[var(--yt-border)]">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: 'All' },
            { id: 'videos', label: 'Videos' },
            { id: 'channels', label: 'Channels' },
            { id: '4k', label: '4K' },
            { id: 'live', label: 'Live' },
          ].map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setTypeFilter(chip.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                typeFilter === chip.id
                  ? 'bg-[var(--yt-chip-active-bg)] text-[var(--yt-chip-active-text)]'
                  : 'bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)]'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-3 py-1.5 rounded-full text-xs text-blue-400 hover:bg-blue-500/10 flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Clear filters
            </button>
          )}
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            className={`px-3.5 py-1.5 rounded-full text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer ${
              filtersOpen
                ? 'bg-[var(--yt-surface-hover)]'
                : 'hover:bg-[var(--yt-surface)]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Expandable Multi-Column Filter Drawer */}
      {filtersOpen && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-5 border-b border-[var(--yt-border)] text-sm animate-fade-in">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--yt-text-secondary)] mb-2.5">
              Upload date
            </h3>
            <div className="space-y-1.5">
              {[
                { id: 'any', label: 'Any time' },
                { id: 'week', label: 'This week' },
                { id: 'month', label: 'This month' },
                { id: 'year', label: 'This year' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setUploadDate(opt.id)}
                  className={`block text-left text-xs py-1 cursor-pointer ${
                    uploadDate === opt.id
                      ? 'font-bold text-[var(--yt-text)]'
                      : 'text-[var(--yt-text-secondary)] hover:text-[var(--yt-text)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--yt-text-secondary)] mb-2.5">
              Duration
            </h3>
            <div className="space-y-1.5">
              {[
                { id: 'any', label: 'Any duration' },
                { id: 'short', label: 'Under 8 minutes' },
                { id: 'medium', label: '8 – 12 minutes' },
                { id: 'long', label: 'Over 12 minutes' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDurationFilter(opt.id)}
                  className={`block text-left text-xs py-1 cursor-pointer ${
                    durationFilter === opt.id
                      ? 'font-bold text-[var(--yt-text)]'
                      : 'text-[var(--yt-text-secondary)] hover:text-[var(--yt-text)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--yt-text-secondary)] mb-2.5">
              Sort by
            </h3>
            <div className="space-y-1.5">
              {[
                { id: 'relevance', label: 'Relevance' },
                { id: 'date', label: 'Upload date' },
                { id: 'views', label: 'View count' },
                { id: 'likes', label: 'Most liked' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id)}
                  className={`block text-left text-xs py-1 cursor-pointer ${
                    sortBy === opt.id
                      ? 'font-bold text-[var(--yt-text)]'
                      : 'text-[var(--yt-text-secondary)] hover:text-[var(--yt-text)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Result Summary */}
      {query && (
        <p className="text-xs text-[var(--yt-text-secondary)] mt-4 mb-2">
          Showing {matchingChannels.length + matchingVideos.length} results for{' '}
          <span className="font-semibold text-[var(--yt-text)]">“{query}”</span>
        </p>
      )}

      {/* Channel Results */}
      {matchingChannels.length > 0 && (
        <div className="divide-y divide-[var(--yt-border)] border-b border-[var(--yt-border)] mb-5">
          {matchingChannels.map((ch) => {
            const isSub = subscriptions.includes(ch.id);
            return (
              <div
                key={ch.id}
                className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <Link to={`/channel/${ch.handle}`} className="flex items-center gap-5 min-w-0">
                  <div className="w-24 sm:w-32 flex justify-center shrink-0">
                    <img src={ch.avatar} alt={ch.name} className="w-20 h-20 sm:w-24 sm:h-24 rounded-full" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-semibold text-base inline-flex items-center gap-1.5">
                      <span>{ch.name}</span>
                      {ch.verified && <CheckCircle2 className="w-4 h-4 fill-current opacity-80" />}
                    </h2>
                    <p className="text-xs text-[var(--yt-text-secondary)] mt-0.5">
                      {ch.handle} • {formatSubscribers(ch.subscribers + (isSub ? 1 : 0))}
                    </p>
                    <p className="text-xs text-[var(--yt-text-secondary)] line-clamp-2 mt-1.5 max-w-xl">
                      {ch.description}
                    </p>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={() => toggleSubscribe(ch.id)}
                  className={`h-9 px-4 rounded-full text-sm font-medium shrink-0 self-start sm:self-center cursor-pointer transition-colors ${
                    isSub
                      ? 'bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)]'
                      : 'bg-[var(--yt-chip-active-bg)] text-[var(--yt-chip-active-text)] hover:opacity-90'
                  }`}
                >
                  {isSub ? 'Subscribed' : 'Subscribe'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Video Results */}
      {matchingVideos.length > 0 ? (
        <div className="space-y-4 mt-4">
          {matchingVideos.map((video) => {
            const ch = getChannelById(video.channelId);
            const saved = watchLater.includes(video.id);
            return (
              <article key={video.id} className="group flex flex-col sm:flex-row gap-4">
                <Link
                  to={`/watch/${video.id}`}
                  className="relative w-full sm:w-[340px] md:w-[360px] aspect-video rounded-xl overflow-hidden bg-[var(--yt-surface)] shrink-0"
                >
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  {video.isLive ? (
                    <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-[#FF0000] text-white text-[11px] font-bold flex items-center gap-1">
                      <Radio className="w-3 h-3" /> LIVE
                    </span>
                  ) : (
                    <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-xs font-medium tabular-nums">
                      {formatDuration(video.duration)}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      toggleWatchLater(video.id);
                    }}
                    className="absolute top-2 right-2 p-1.5 rounded bg-black/80 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Watch later"
                  >
                    {saved ? <Check className="w-4 h-4 text-green-400" /> : <Clock className="w-4 h-4" />}
                  </button>
                </Link>

                <div className="min-w-0 flex-1 py-0.5">
                  <Link
                    to={`/watch/${video.id}`}
                    className="text-base sm:text-lg font-medium leading-snug line-clamp-2"
                  >
                    <HighlightText text={video.title} query={query} />
                  </Link>
                  <p className="text-xs text-[var(--yt-text-secondary)] mt-1">
                    {formatViews(video.views)} views • {formatTimeAgo(video.publishedAt)}
                  </p>

                  <Link
                    to={`/channel/${ch.handle}`}
                    className="mt-3 inline-flex items-center gap-2 text-xs text-[var(--yt-text-secondary)] hover:text-[var(--yt-text)]"
                  >
                    <img src={ch.avatar} alt={ch.name} className="w-6 h-6 rounded-full" />
                    <span>{ch.name}</span>
                    {ch.verified && <CheckCircle2 className="w-3.5 h-3.5 fill-current opacity-80" />}
                  </Link>

                  <p className="mt-2.5 text-xs text-[var(--yt-text-secondary)] line-clamp-2 leading-relaxed">
                    {video.description}
                  </p>

                  <div className="mt-2.5 flex items-center gap-2">
                    {video.quality && (
                      <span className="px-1.5 py-0.5 rounded bg-[var(--yt-surface)] text-[11px] font-semibold text-[var(--yt-text-secondary)]">
                        {video.quality}
                      </span>
                    )}
                    {video.isNew && (
                      <span className="px-1.5 py-0.5 rounded bg-[var(--yt-surface)] text-[11px] font-semibold text-[var(--yt-text-secondary)]">
                        New
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        matchingChannels.length === 0 && (
          <div className="py-20 text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-[var(--yt-surface)] flex items-center justify-center mb-4">
              <SearchX className="w-8 h-8 text-[var(--yt-text-secondary)]" />
            </div>
            <h2 className="text-lg font-medium mb-1">No results found</h2>
            <p className="text-sm text-[var(--yt-text-secondary)] mb-5">
              Try different keywords or clear your active search filters.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {['React 19', 'AI agents', 'Synthwave', 'Black holes', 'Git workflow'].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    resetFilters();
                    addSearchTerm(term);
                    navigate(`/results?search_query=${encodeURIComponent(term)}`);
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] text-xs font-medium cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )
      )}
    </div>
  );
}
