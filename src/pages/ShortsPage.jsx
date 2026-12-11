import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Share2,
  Volume2,
  VolumeX,
  Play,
  Pause,
  ChevronUp,
  ChevronDown,
  Music,
  X,
  Send,
} from 'lucide-react';
import { SHORTS } from '../data/shorts';
import { useApp } from '../context/AppContext';
import { formatViews } from '../utils/format';

export default function ShortsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    getChannelById,
    likedShorts,
    dislikedShorts,
    toggleLikeShort,
    toggleDislikeShort,
    subscriptions,
    toggleSubscribe,
    currentUser,
    addToast,
  } = useApp();

  const initialId = searchParams.get('v');
  const initialIdx = Math.max(
    0,
    SHORTS.findIndex((s) => s.id === initialId)
  );

  const [index, setIndex] = useState(initialIdx);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [shortComments, setShortComments] = useState({
    'short-1': [
      { id: 'sc-1', author: '@dev_nina', text: 'This saved me two hours of debugging grid overflow!' },
      { id: 'sc-2', author: '@carlos_js', text: 'Cleanest 60-second explanation on YouTube.' },
    ],
    'short-2': [
      { id: 'sc-3', author: '@oled_fan', text: 'Those subpixels look unreal in macro!' },
    ],
  });

  const videoRef = useRef(null);
  const wheelLockRef = useRef(false);

  const currentShort = SHORTS[index] || SHORTS[0];
  const channel = getChannelById(currentShort.channelId);
  const isLiked = likedShorts.includes(currentShort.id);
  const isDisliked = dislikedShorts.includes(currentShort.id);
  const isSub = subscriptions.includes(channel.id);

  const goNext = useCallback(() => {
    setIndex((prev) => {
      const next = Math.min(SHORTS.length - 1, prev + 1);
      setSearchParams({ v: SHORTS[next].id }, { replace: true });
      return next;
    });
  }, [setSearchParams]);

  const goPrev = useCallback(() => {
    setIndex((prev) => {
      const next = Math.max(0, prev - 1);
      setSearchParams({ v: SHORTS[next].id }, { replace: true });
      return next;
    });
  }, [setSearchParams]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e) => {
      if (document.activeElement?.tagName === 'INPUT') return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'm' || e.key === 'M') {
        setMuted((m) => !m);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev]);

  useEffect(() => {
    setProgress(0);
    setPaused(false);
    const el = videoRef.current;
    if (!el) return;
    el.load();
    el.play().catch(() => {});
  }, [currentShort.id]);

  const handleWheel = (e) => {
    if (commentsOpen || wheelLockRef.current) return;
    if (Math.abs(e.deltaY) < 35) return;
    wheelLockRef.current = true;
    if (e.deltaY > 0) goNext();
    else goPrev();
    setTimeout(() => {
      wheelLockRef.current = false;
    }, 450);
  };

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setPaused(false);
    } else {
      el.pause();
      setPaused(true);
    }
  };

  const handleAddShortComment = (e) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    setShortComments((prev) => ({
      ...prev,
      [currentShort.id]: [
        { id: `sc-${Date.now()}`, author: currentUser.handle, text: commentInput.trim() },
        ...(prev[currentShort.id] || []),
      ],
    }));
    setCommentInput('');
    addToast('Comment posted on Short');
  };

  const commentsList = shortComments[currentShort.id] || [];

  return (
    <div
      onWheel={handleWheel}
      className="h-[calc(100vh-56px)] flex items-center justify-center relative px-4 py-4 overflow-hidden select-none"
    >
      <div className="flex items-end gap-4 h-full max-h-[780px]">
        {/* Vertical 9:16 Player Frame */}
        <div className="relative h-full aspect-[9/16] max-w-[calc(100vw-88px)] rounded-2xl overflow-hidden bg-black shadow-2xl border border-white/10">
          <video
            ref={videoRef}
            src={currentShort.videoUrl}
            poster={currentShort.poster}
            muted={muted}
            loop
            playsInline
            onClick={togglePlay}
            onTimeUpdate={(e) => {
              if (e.target.duration > 0) {
                setProgress((e.target.currentTime / e.target.duration) * 100);
              }
            }}
            className="w-full h-full object-cover cursor-pointer"
          />

          {/* Top Controls */}
          <div className="absolute top-3 inset-x-3 flex items-center justify-between">
            <button
              type="button"
              onClick={togglePlay}
              className="w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-xs cursor-pointer"
              aria-label={paused ? 'Play Short' : 'Pause Short'}
            >
              {paused ? <Play className="w-4 h-4 fill-white ml-0.5" /> : <Pause className="w-4 h-4 fill-white" />}
            </button>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-xs cursor-pointer"
              aria-label={muted ? 'Unmute' : 'Mute'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Center Paused Indicator */}
          {paused && (
            <button
              type="button"
              onClick={togglePlay}
              className="absolute inset-0 flex items-center justify-center bg-black/25 cursor-pointer"
            >
              <div className="w-16 h-16 rounded-full bg-black/70 text-white flex items-center justify-center">
                <Play className="w-7 h-7 fill-white ml-1" />
              </div>
            </button>
          )}

          {/* Bottom Metadata Overlay */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-4 pt-16 text-white">
            <div className="flex items-center gap-2.5 mb-2.5">
              <Link to={`/channel/${channel.handle}`} className="flex items-center gap-2 min-w-0">
                <img src={channel.avatar} alt={channel.name} className="w-8 h-8 rounded-full shrink-0" />
                <span className="font-semibold text-sm truncate">{channel.handle}</span>
              </Link>
              <button
                type="button"
                onClick={() => toggleSubscribe(channel.id)}
                className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  isSub ? 'bg-white/20 text-white' : 'bg-white text-black hover:bg-neutral-200'
                }`}
              >
                {isSub ? 'Subscribed' : 'Subscribe'}
              </button>
            </div>

            <p className="text-sm leading-snug line-clamp-2 mb-2">{currentShort.title}</p>

            <div className="flex items-center gap-1.5 text-xs text-white/80">
              <Music className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{currentShort.audioTitle}</span>
            </div>
          </div>

          {/* Bottom Progress Bar */}
          <div className="absolute bottom-0 inset-x-0 h-1 bg-white/25">
            <div className="h-full bg-[#FF0000] transition-all duration-100" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Right Vertical Action Rail */}
        <div className="flex flex-col items-center gap-4 pb-2">
          <button
            type="button"
            onClick={() => toggleLikeShort(currentShort.id)}
            className="flex flex-col items-center gap-1 cursor-pointer group"
          >
            <span
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                isLiked
                  ? 'bg-blue-500 text-white'
                  : 'bg-[var(--yt-surface)] group-hover:bg-[var(--yt-surface-hover)]'
              }`}
            >
              <ThumbsUp className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            </span>
            <span className="text-xs font-medium">
              {formatViews(currentShort.likes + (isLiked ? 1 : 0))}
            </span>
          </button>

          <button
            type="button"
            onClick={() => toggleDislikeShort(currentShort.id)}
            className="flex flex-col items-center gap-1 cursor-pointer group"
          >
            <span
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                isDisliked
                  ? 'bg-red-500/20 text-red-400'
                  : 'bg-[var(--yt-surface)] group-hover:bg-[var(--yt-surface-hover)]'
              }`}
            >
              <ThumbsDown className={`w-5 h-5 ${isDisliked ? 'fill-current' : ''}`} />
            </span>
            <span className="text-xs font-medium">Dislike</span>
          </button>

          <button
            type="button"
            onClick={() => setCommentsOpen((o) => !o)}
            className="flex flex-col items-center gap-1 cursor-pointer group"
          >
            <span className="w-12 h-12 rounded-full bg-[var(--yt-surface)] group-hover:bg-[var(--yt-surface-hover)] flex items-center justify-center transition-colors">
              <MessageSquare className="w-5 h-5" />
            </span>
            <span className="text-xs font-medium">
              {formatViews(currentShort.commentsCount + commentsList.length)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href).catch(() => {});
              addToast('Short link copied');
            }}
            className="flex flex-col items-center gap-1 cursor-pointer group"
          >
            <span className="w-12 h-12 rounded-full bg-[var(--yt-surface)] group-hover:bg-[var(--yt-surface-hover)] flex items-center justify-center transition-colors">
              <Share2 className="w-5 h-5" />
            </span>
            <span className="text-xs font-medium">Share</span>
          </button>

          <Link to={`/channel/${channel.handle}`} className="mt-1">
            <img
              src={channel.avatar}
              alt={channel.name}
              className="w-10 h-10 rounded-lg border-2 border-[var(--yt-border)] object-cover"
            />
          </Link>
        </div>

        {/* Interactive Comments Side Panel */}
        {commentsOpen && (
          <div className="hidden md:flex flex-col w-80 h-full rounded-2xl bg-[var(--yt-bg-elevated)] border border-[var(--yt-border)] shadow-xl overflow-hidden animate-fade-in">
            <div className="px-4 py-3 border-b border-[var(--yt-border)] flex items-center justify-between">
              <span className="font-semibold text-sm">
                Comments ({currentShort.commentsCount + commentsList.length})
              </span>
              <button
                type="button"
                onClick={() => setCommentsOpen(false)}
                className="p-1 rounded-full hover:bg-[var(--yt-surface)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {commentsList.length === 0 ? (
                <p className="text-xs text-[var(--yt-text-secondary)] text-center py-8">
                  No comments yet. Say something nice!
                </p>
              ) : (
                commentsList.map((c) => (
                  <div key={c.id} className="text-xs space-y-0.5">
                    <span className="font-semibold text-[var(--yt-text)]">{c.author}</span>
                    <p className="text-[var(--yt-text)]/90 leading-relaxed">{c.text}</p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddShortComment}
              className="p-3 border-t border-[var(--yt-border)] flex items-center gap-2"
            >
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 bg-[var(--yt-surface)] rounded-full px-3.5 py-2 text-xs outline-none"
              />
              <button
                type="submit"
                disabled={!commentInput.trim()}
                className="p-2 rounded-full bg-blue-500 disabled:opacity-40 text-white cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Up / Down Feed Navigation Controls */}
      <div className="hidden sm:flex flex-col gap-3 absolute right-6 top-1/2 -translate-y-1/2">
        <button
          type="button"
          disabled={index === 0}
          onClick={goPrev}
          className="w-12 h-12 rounded-full bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] disabled:opacity-30 flex items-center justify-center transition-colors cursor-pointer"
          title="Previous Short (Arrow Up)"
        >
          <ChevronUp className="w-6 h-6" />
        </button>
        <div className="text-center text-xs text-[var(--yt-text-secondary)] tabular-nums">
          {index + 1}/{SHORTS.length}
        </div>
        <button
          type="button"
          disabled={index === SHORTS.length - 1}
          onClick={goNext}
          className="w-12 h-12 rounded-full bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] disabled:opacity-30 flex items-center justify-center transition-colors cursor-pointer"
          title="Next Short (Arrow Down)"
        >
          <ChevronDown className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
