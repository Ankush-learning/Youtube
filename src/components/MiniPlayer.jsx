import { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Pause, X, Maximize2, Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function MiniPlayer() {
  const navigate = useNavigate();
  const { miniPlayer, setMiniPlayer, getVideoById, getChannelById } = useApp();
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);

  const video = miniPlayer ? getVideoById(miniPlayer.videoId) : null;

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !miniPlayer) return;
    if (miniPlayer.currentTime) {
      el.currentTime = miniPlayer.currentTime;
    }
    if (miniPlayer.isPlaying) {
      el.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    } else {
      setPlaying(false);
    }
  }, [miniPlayer?.videoId]);

  if (!miniPlayer || !video) return null;

  const channel = getChannelById(video.channelId);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setPlaying(true);
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  const expandBack = () => {
    const t = Math.floor(videoRef.current?.currentTime || 0);
    setMiniPlayer(null);
    navigate(`/watch/${video.id}?t=${t}`);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 w-80 sm:w-96 rounded-xl overflow-hidden bg-[var(--yt-menu-bg)] border border-[var(--yt-border)] shadow-2xl animate-fade-in">
      <div className="relative aspect-video bg-black group">
        <video
          ref={videoRef}
          src={video.videoUrl}
          poster={video.thumbnail}
          muted={muted}
          playsInline
          onClick={togglePlay}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => {
            if (e.target.duration > 0) {
              setProgress((e.target.currentTime / e.target.duration) * 100);
            }
          }}
          className="w-full h-full object-contain cursor-pointer"
        />

        {/* Hover Controls Overlay */}
        <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={expandBack}
              className="p-1.5 rounded-full bg-black/60 hover:bg-black text-white cursor-pointer"
              title="Expand back to player"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="p-1.5 rounded-full bg-black/60 hover:bg-black text-white cursor-pointer"
                title={muted ? 'Unmute' : 'Mute'}
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setMiniPlayer(null)}
                className="p-1.5 rounded-full bg-black/60 hover:bg-black text-white cursor-pointer"
                title="Close miniplayer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={togglePlay}
              className="w-11 h-11 rounded-full bg-black/75 hover:bg-[#FF0000] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              {playing ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white ml-0.5" />}
            </button>
          </div>

          <div className="h-4" />
        </div>

        {/* Mini Progress Bar */}
        <div className="absolute bottom-0 inset-x-0 h-1 bg-white/25">
          <div className="h-full bg-[#FF0000]" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Bottom Info Bar */}
      <div className="px-3 py-2.5 flex items-center justify-between gap-2">
        <button type="button" onClick={expandBack} className="min-w-0 text-left cursor-pointer">
          <p className="text-xs font-semibold truncate">{video.title}</p>
          <p className="text-[11px] text-[var(--yt-text-secondary)] truncate">{channel.name}</p>
        </button>
        <button
          type="button"
          onClick={() => setMiniPlayer(null)}
          className="p-1 rounded-full hover:bg-[var(--yt-surface)] text-[var(--yt-text-secondary)] cursor-pointer shrink-0"
          aria-label="Close miniplayer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
