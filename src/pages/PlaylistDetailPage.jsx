import { Link, useParams, useNavigate } from 'react-router-dom';
import { Play, Shuffle, Trash2, Lock, Globe, ListVideo, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDuration, formatTimeAgo, formatViews } from '../utils/format';

export default function PlaylistDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    currentUser,
    watchLater,
    toggleWatchLater,
    likedVideos,
    toggleLikeVideo,
    playlists,
    toggleVideoInPlaylist,
    getVideoById,
    getChannelById,
  } = useApp();

  let title = 'Playlist';
  let privacy = 'Private';
  let description = '';
  let videoIds = [];
  let onRemoveVideo = null;

  if (id === 'WL') {
    title = 'Watch later';
    description = 'Videos you saved to watch whenever you have time.';
    videoIds = watchLater;
    onRemoveVideo = toggleWatchLater;
  } else if (id === 'LL') {
    title = 'Liked videos';
    description = 'All videos you have liked across YouTube.';
    videoIds = likedVideos;
    onRemoveVideo = toggleLikeVideo;
  } else {
    const found = playlists.find((p) => p.id === id);
    if (!found) {
      return (
        <div className="max-w-xl mx-auto py-24 px-4 text-center">
          <h1 className="text-xl font-bold mb-2">Playlist not found</h1>
          <Link
            to="/playlists"
            className="inline-flex px-5 py-2.5 rounded-full bg-[var(--yt-chip-active-bg)] text-[var(--yt-chip-active-text)] text-sm font-medium mt-3"
          >
            View all playlists
          </Link>
        </div>
      );
    }
    title = found.name;
    privacy = found.privacy;
    description = found.description;
    videoIds = found.videoIds;
    onRemoveVideo = (vid) => toggleVideoInPlaylist(found.id, vid);
  }

  const videos = videoIds.map((vid) => getVideoById(vid)).filter(Boolean);
  const cover = videos[0];

  const handlePlayAll = () => {
    if (videos[0]) navigate(`/watch/${videos[0].id}`);
  };

  const handleShuffle = () => {
    if (!videos.length) return;
    const random = videos[Math.floor(Math.random() * videos.length)];
    navigate(`/watch/${random.id}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-16 grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-6">
      {/* Left Hero Panel */}
      <aside className="rounded-2xl overflow-hidden bg-gradient-to-b from-red-950/75 via-[var(--yt-bg-elevated)] to-[var(--yt-bg-elevated)] border border-[var(--yt-border)] p-5 h-fit lg:sticky lg:top-20">
        <div className="aspect-video rounded-xl overflow-hidden bg-[var(--yt-surface)] mb-4">
          {cover ? (
            <img src={cover.thumbnail} alt={title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[var(--yt-text-secondary)]">
              <ListVideo className="w-12 h-12 opacity-40" />
            </div>
          )}
        </div>

        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-sm font-medium mt-2">{currentUser.name}</p>
        <p className="text-xs text-[var(--yt-text-secondary)] mt-1 flex items-center gap-1.5">
          <span>
            {videos.length} {videos.length === 1 ? 'video' : 'videos'}
          </span>
          <span>•</span>
          <span className="inline-flex items-center gap-1">
            {privacy === 'Public' ? <Globe className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
            {privacy}
          </span>
        </p>

        {description && (
          <p className="text-xs text-[var(--yt-text-secondary)] mt-3 leading-relaxed">{description}</p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={videos.length === 0}
            onClick={handlePlayAll}
            className="h-9 rounded-full bg-[var(--yt-chip-active-bg)] text-[var(--yt-chip-active-text)] disabled:opacity-40 text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Play all
          </button>
          <button
            type="button"
            disabled={videos.length === 0}
            onClick={handleShuffle}
            className="h-9 rounded-full bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] disabled:opacity-40 text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
            Shuffle
          </button>
        </div>
      </aside>

      {/* Right Ordered List */}
      <div className="min-w-0">
        {videos.length === 0 ? (
          <div className="py-20 text-center rounded-2xl border border-[var(--yt-border)] bg-[var(--yt-bg-elevated)]">
            <ListVideo className="w-10 h-10 mx-auto text-[var(--yt-text-secondary)] mb-3" />
            <p className="font-medium">No videos in this playlist yet</p>
            <p className="text-xs text-[var(--yt-text-secondary)] mt-1">
              Click “Save” or “Watch later” on any video to add it here.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {videos.map((video, idx) => {
              const ch = getChannelById(video.channelId);
              return (
                <div
                  key={video.id}
                  className="group flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--yt-surface)]/70 transition-colors"
                >
                  <span className="w-6 text-center text-xs font-medium text-[var(--yt-text-secondary)] tabular-nums shrink-0">
                    {idx + 1}
                  </span>

                  <Link
                    to={`/watch/${video.id}`}
                    className="relative w-36 sm:w-44 aspect-video rounded-lg overflow-hidden bg-[var(--yt-surface)] shrink-0"
                  >
                    <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                    <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/80 text-white text-[11px] tabular-nums">
                      {formatDuration(video.duration)}
                    </span>
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/watch/${video.id}`}
                      className="font-medium text-sm sm:text-[15px] line-clamp-2 leading-snug"
                    >
                      {video.title}
                    </Link>
                    <p className="text-xs text-[var(--yt-text-secondary)] mt-1 flex items-center gap-1 flex-wrap">
                      <Link to={`/channel/${ch.handle}`} className="hover:text-[var(--yt-text)] inline-flex items-center gap-1">
                        <span>{ch.name}</span>
                        {ch.verified && <CheckCircle2 className="w-3 h-3 fill-current opacity-80" />}
                      </Link>
                      <span>•</span>
                      <span>{formatViews(video.views)} views</span>
                      <span>•</span>
                      <span>{formatTimeAgo(video.publishedAt)}</span>
                    </p>
                  </div>

                  {onRemoveVideo && (
                    <button
                      type="button"
                      onClick={() => onRemoveVideo(video.id)}
                      title="Remove from playlist"
                      className="p-2 rounded-full opacity-70 sm:opacity-0 group-hover:opacity-100 hover:bg-[var(--yt-surface-hover)] text-red-400 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
