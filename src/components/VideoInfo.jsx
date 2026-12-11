import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ThumbsUp,
  ThumbsDown,
  Share2,
  ListPlus,
  Download,
  Bell,
  BellRing,
  CheckCircle2,
  Clock,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatDate,
  formatDuration,
  formatNumber,
  formatSubscribers,
  formatTimeAgo,
  formatViews,
} from '../utils/format';

export default function VideoInfo({ video, onSeekChapter }) {
  const {
    getChannelById,
    likedVideos,
    dislikedVideos,
    toggleLikeVideo,
    toggleDislikeVideo,
    subscriptions,
    toggleSubscribe,
    bellChannels,
    toggleBell,
    watchLater,
    toggleWatchLater,
    setPlaylistModalVideoId,
    setShareModalVideoId,
    addToast,
  } = useApp();

  const [expanded, setExpanded] = useState(false);

  const channel = getChannelById(video.channelId);
  const isLiked = likedVideos.includes(video.id);
  const isDisliked = dislikedVideos.includes(video.id);
  const isSubscribed = subscriptions.includes(channel.id);
  const isBellOn = bellChannels.includes(channel.id);
  const isWatchLater = watchLater.includes(video.id);

  const displayLikes = video.likes + (isLiked ? 1 : 0);
  const displaySubs = channel.subscribers + (isSubscribed ? 1 : 0);

  return (
    <div className="mt-3.5">
      <h1 className="text-lg sm:text-[20px] font-bold leading-snug text-[var(--yt-text)]">
        {video.title}
      </h1>

      {/* Channel + Engagement Bar */}
      <div className="mt-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Channel Info & Subscribe */}
        <div className="flex items-center gap-3 flex-wrap">
          <Link to={`/channel/${channel.handle}`} className="shrink-0">
            <img
              src={channel.avatar}
              alt={channel.name}
              className="w-10 h-10 rounded-full object-cover"
            />
          </Link>
          <div className="mr-2">
            <Link
              to={`/channel/${channel.handle}`}
              className="font-semibold text-[15px] inline-flex items-center gap-1 hover:opacity-90"
            >
              <span>{channel.name}</span>
              {channel.verified && <CheckCircle2 className="w-3.5 h-3.5 fill-current opacity-80" />}
            </Link>
            <p className="text-xs text-[var(--yt-text-secondary)]">{formatSubscribers(displaySubs)}</p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleSubscribe(channel.id)}
              className={`h-9 px-4 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                isSubscribed
                  ? 'bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] text-[var(--yt-text)]'
                  : 'bg-[var(--yt-chip-active-bg)] text-[var(--yt-chip-active-text)] hover:opacity-90'
              }`}
            >
              {isSubscribed ? 'Subscribed' : 'Subscribe'}
            </button>

            {isSubscribed && (
              <button
                type="button"
                onClick={() => toggleBell(channel.id)}
                className="w-9 h-9 rounded-full bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] flex items-center justify-center transition-colors cursor-pointer"
                title={isBellOn ? 'All notifications on' : 'Enable all notifications'}
              >
                {isBellOn ? <BellRing className="w-4 h-4 text-red-500" /> : <Bell className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Action Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0">
          {/* Like / Dislike Segmented Pill */}
          <div className="flex items-center h-9 rounded-full bg-[var(--yt-surface)] overflow-hidden shrink-0">
            <button
              type="button"
              onClick={() => toggleLikeVideo(video.id)}
              className={`h-full px-3.5 flex items-center gap-2 text-sm font-medium hover:bg-[var(--yt-surface-hover)] transition-colors cursor-pointer ${
                isLiked ? 'text-blue-400' : ''
              }`}
              aria-label="Like video"
            >
              <ThumbsUp className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              <span>{formatViews(displayLikes)}</span>
            </button>
            <div className="w-px h-5 bg-[var(--yt-border)]" />
            <button
              type="button"
              onClick={() => toggleDislikeVideo(video.id)}
              className={`h-full px-3.5 flex items-center hover:bg-[var(--yt-surface-hover)] transition-colors cursor-pointer ${
                isDisliked ? 'text-red-400' : ''
              }`}
              aria-label="Dislike video"
            >
              <ThumbsDown className={`w-4 h-4 ${isDisliked ? 'fill-current' : ''}`} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShareModalVideoId(video.id)}
            className="h-9 px-3.5 rounded-full bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] flex items-center gap-2 text-sm font-medium shrink-0 transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </button>

          <button
            type="button"
            onClick={() => setPlaylistModalVideoId(video.id)}
            className="h-9 px-3.5 rounded-full bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] flex items-center gap-2 text-sm font-medium shrink-0 transition-colors cursor-pointer"
          >
            <ListPlus className="w-4 h-4" />
            <span>Save</span>
          </button>

          <button
            type="button"
            onClick={() => toggleWatchLater(video.id)}
            className="h-9 px-3.5 rounded-full bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] flex items-center gap-2 text-sm font-medium shrink-0 transition-colors cursor-pointer"
          >
            {isWatchLater ? <Check className="w-4 h-4 text-green-400" /> : <Clock className="w-4 h-4" />}
            <span className="hidden sm:inline">{isWatchLater ? 'Saved' : 'Watch later'}</span>
          </button>

          <button
            type="button"
            onClick={() => addToast('Saved offline copy (simulated)')}
            className="h-9 px-3.5 rounded-full bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] hidden 2xl:flex items-center gap-2 text-sm font-medium shrink-0 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download</span>
          </button>
        </div>
      </div>

      {/* Expandable Description Box */}
      <div
        onClick={() => !expanded && setExpanded(true)}
        className={`mt-4 rounded-xl bg-[var(--yt-surface)] p-3.5 text-sm transition-colors ${
          !expanded ? 'hover:bg-[var(--yt-surface-hover)] cursor-pointer' : ''
        }`}
      >
        <div className="flex items-center flex-wrap gap-2 font-medium text-[13px] mb-1.5">
          <span>{expanded ? `${formatNumber(video.views)} views` : `${formatViews(video.views)} views`}</span>
          <span>•</span>
          <span>{expanded ? formatDate(video.publishedAt) : formatTimeAgo(video.publishedAt)}</span>
          {video.tags?.slice(0, 3).map((tag) => (
            <Link
              key={tag}
              to={`/results?search_query=${encodeURIComponent(tag)}`}
              onClick={(e) => e.stopPropagation()}
              className="text-blue-400 hover:underline font-normal"
            >
              #{tag.replace(/\s+/g, '')}
            </Link>
          ))}
        </div>

        <p className={`whitespace-pre-line leading-relaxed text-[var(--yt-text)]/90 ${expanded ? '' : 'line-clamp-2'}`}>
          {video.description}
        </p>

        {/* Interactive Clickable Chapters */}
        {expanded && video.chapters?.length > 0 && (
          <div className="mt-4 pt-3 border-t border-[var(--yt-border)]">
            <h3 className="font-semibold text-xs uppercase tracking-wider text-[var(--yt-text-secondary)] mb-2">
              Chapters
            </h3>
            <div className="space-y-1">
              {video.chapters.map((ch) => (
                <button
                  key={ch.time}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSeekChapter?.(ch.time);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--yt-surface-hover)] flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <span className="px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400 text-xs font-mono font-medium tabular-nums">
                    {formatDuration(ch.time)}
                  </span>
                  <span className="text-sm">{ch.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((prev) => !prev);
          }}
          className="mt-2 font-semibold text-xs text-[var(--yt-text)] hover:underline cursor-pointer"
        >
          {expanded ? 'Show less' : '...more'}
        </button>
      </div>
    </div>
  );
}
