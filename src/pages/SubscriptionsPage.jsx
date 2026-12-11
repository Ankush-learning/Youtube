import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, List, Tv, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import VideoCard from '../components/VideoCard';
import { formatDuration, formatTimeAgo, formatViews } from '../utils/format';

export default function SubscriptionsPage() {
  const { allVideos, channels, subscriptions, toggleSubscribe, getChannelById } = useApp();
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [selectedChannelId, setSelectedChannelId] = useState('all');

  const subChannels = useMemo(
    () => subscriptions.map((id) => getChannelById(id)).filter(Boolean),
    [subscriptions, getChannelById]
  );

  const feedVideos = useMemo(() => {
    const allowed = selectedChannelId === 'all' ? subscriptions : [selectedChannelId];
    return allVideos
      .filter((v) => allowed.includes(v.channelId))
      .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  }, [allVideos, subscriptions, selectedChannelId]);

  if (subChannels.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-full bg-[var(--yt-surface)] flex items-center justify-center mx-auto mb-4">
            <Tv className="w-8 h-8 text-[var(--yt-text-secondary)]" />
          </div>
          <h1 className="text-xl font-bold mb-1">Don’t miss new videos</h1>
          <p className="text-sm text-[var(--yt-text-secondary)]">
            Subscribe to creators below to build your personalized feed.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {channels.slice(0, 6).map((ch) => (
            <div
              key={ch.id}
              className="rounded-2xl border border-[var(--yt-border)] bg-[var(--yt-bg-elevated)] p-4 flex items-center justify-between gap-3"
            >
              <Link to={`/channel/${ch.handle}`} className="flex items-center gap-3 min-w-0">
                <img src={ch.avatar} alt={ch.name} className="w-11 h-11 rounded-full shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{ch.name}</p>
                  <p className="text-xs text-[var(--yt-text-secondary)] truncate">{ch.handle}</p>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => toggleSubscribe(ch.id)}
                className="px-3.5 py-1.5 rounded-full bg-[var(--yt-chip-active-bg)] text-[var(--yt-chip-active-text)] text-xs font-medium cursor-pointer shrink-0"
              >
                Subscribe
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-5 pb-16">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <h1 className="text-xl font-bold">Latest from Subscriptions</h1>
        <div className="flex items-center gap-1 bg-[var(--yt-surface)] p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-md cursor-pointer ${
              viewMode === 'grid' ? 'bg-[var(--yt-bg)] shadow-xs' : 'text-[var(--yt-text-secondary)]'
            }`}
            aria-label="Grid view"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-md cursor-pointer ${
              viewMode === 'list' ? 'bg-[var(--yt-bg)] shadow-xs' : 'text-[var(--yt-text-secondary)]'
            }`}
            aria-label="List view"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Subscribed Channel Strip */}
      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-5 mb-4 border-b border-[var(--yt-border)]">
        <button
          type="button"
          onClick={() => setSelectedChannelId('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-medium shrink-0 cursor-pointer transition-colors ${
            selectedChannelId === 'all'
              ? 'bg-[var(--yt-chip-active-bg)] text-[var(--yt-chip-active-text)]'
              : 'bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)]'
          }`}
        >
          All ({subChannels.length})
        </button>

        {subChannels.map((ch) => {
          const active = selectedChannelId === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => setSelectedChannelId(active ? 'all' : ch.id)}
              className={`pl-1.5 pr-3.5 py-1 rounded-full text-xs font-medium flex items-center gap-2 shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-[var(--yt-chip-active-bg)] text-[var(--yt-chip-active-text)]'
                  : 'bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)]'
              }`}
            >
              <img src={ch.avatar} alt={ch.name} className="w-6 h-6 rounded-full" />
              <span>{ch.name}</span>
            </button>
          );
        })}
      </div>

      {/* Videos Grid or List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
          {feedVideos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      ) : (
        <div className="space-y-4 max-w-4xl">
          {feedVideos.map((video) => {
            const ch = getChannelById(video.channelId);
            return (
              <article key={video.id} className="flex flex-col sm:flex-row gap-4 group">
                <Link
                  to={`/watch/${video.id}`}
                  className="relative w-full sm:w-64 aspect-video rounded-xl overflow-hidden bg-[var(--yt-surface)] shrink-0"
                >
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 text-white text-xs tabular-nums">
                    {formatDuration(video.duration)}
                  </span>
                </Link>
                <div className="min-w-0 flex-1">
                  <Link to={`/watch/${video.id}`} className="font-semibold text-base line-clamp-2">
                    {video.title}
                  </Link>
                  <Link
                    to={`/channel/${ch.handle}`}
                    className="mt-1 inline-flex items-center gap-1.5 text-xs text-[var(--yt-text-secondary)] hover:text-[var(--yt-text)]"
                  >
                    <span>{ch.name}</span>
                    {ch.verified && <CheckCircle2 className="w-3.5 h-3.5 fill-current opacity-80" />}
                    <span>•</span>
                    <span>{formatViews(video.views)} views</span>
                    <span>•</span>
                    <span>{formatTimeAgo(video.publishedAt)}</span>
                  </Link>
                  <p className="mt-2 text-xs text-[var(--yt-text-secondary)] line-clamp-2">
                    {video.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
