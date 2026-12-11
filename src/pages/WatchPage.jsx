import { useState, useRef, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import VideoPlayer from '../components/VideoPlayer';
import VideoInfo from '../components/VideoInfo';
import RelatedVideos from '../components/RelatedVideos';
import CommentsSection from '../components/CommentsSection';

export default function WatchPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const playerRef = useRef(null);

  const {
    allVideos,
    getVideoById,
    recordWatchHistory,
    autoplay,
    setMiniPlayer,
    setSidebarOpen,
  } = useApp();

  const [theaterMode, setTheaterMode] = useState(false);

  const video = getVideoById(id);
  const initialTime = Number(searchParams.get('t')) || 0;

  useEffect(() => {
    setSidebarOpen(false);
    setMiniPlayer(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id, setSidebarOpen, setMiniPlayer]);

  useEffect(() => {
    if (video) {
      recordWatchHistory(video.id, 0.05);
    }
  }, [video?.id, recordWatchHistory]);

  const relatedVideos = useMemo(() => {
    if (!video) return [];
    return allVideos
      .filter((v) => v.id !== video.id)
      .sort((a, b) => {
        const sameCatA = a.category === video.category ? 1 : 0;
        const sameCatB = b.category === video.category ? 1 : 0;
        if (sameCatA !== sameCatB) return sameCatB - sameCatA;
        return b.views - a.views;
      });
  }, [allVideos, video]);

  if (!video) {
    return (
      <div className="max-w-xl mx-auto py-24 px-4 text-center">
        <h1 className="text-xl font-bold mb-2">This video isn’t available anymore</h1>
        <p className="text-sm text-[var(--yt-text-secondary)] mb-5">
          It may have been deleted or the URL is incorrect.
        </p>
        <Link
          to="/"
          className="inline-flex px-5 py-2.5 rounded-full bg-[var(--yt-chip-active-bg)] text-[var(--yt-chip-active-text)] text-sm font-medium"
        >
          Go to Home
        </Link>
      </div>
    );
  }

  const nextVideo = relatedVideos[0];

  const handleMiniPlayer = (currentTime, isPlaying) => {
    setMiniPlayer({ videoId: video.id, currentTime, isPlaying });
    navigate('/');
  };

  const playerNode = (
    <VideoPlayer
      ref={playerRef}
      video={video}
      initialTime={initialTime}
      theaterMode={theaterMode}
      onToggleTheater={() => setTheaterMode((t) => !t)}
      onNextVideo={nextVideo ? () => navigate(`/watch/${nextVideo.id}`) : undefined}
      onMiniPlayer={handleMiniPlayer}
      onProgress={(pct) => recordWatchHistory(video.id, pct)}
      onEnded={() => {
        if (autoplay && nextVideo) {
          navigate(`/watch/${nextVideo.id}`);
        }
      }}
    />
  );

  return (
    <div className="pb-16">
      {theaterMode && (
        <div className="w-full bg-black flex justify-center">
          <div className="w-full max-w-[1440px]">{playerNode}</div>
        </div>
      )}

      <div className="max-w-[1680px] mx-auto px-3 sm:px-6 pt-4 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_400px] gap-6">
        <div className="min-w-0">
          {!theaterMode && playerNode}
          <VideoInfo
            video={video}
            onSeekChapter={(sec) => {
              playerRef.current?.seekTo(sec);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
          <CommentsSection
            videoId={video.id}
            onSeek={(sec) => {
              playerRef.current?.seekTo(sec);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>

        <RelatedVideos currentVideo={video} videos={relatedVideos} />
      </div>
    </div>
  );
}
