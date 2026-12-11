import {
  useState,
  useRef,
  useEffect,
  useImperativeHandle,
  forwardRef,
  useCallback,
  useMemo,
} from 'react';
import {
  Play,
  Pause,
  Volume2,
  Volume1,
  VolumeX,
  Maximize,
  Minimize,
  RectangleHorizontal,
  PictureInPicture2,
  Settings,
  Subtitles,
  SkipForward,
  RotateCcw,
  Check,
  Repeat,
} from 'lucide-react';
import { formatDuration } from '../utils/format';

const PLAYBACK_RATES = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const QUALITIES = ['Auto (4K)', '2160p 4K', '1080p HD', '720p', '480p'];

const VideoPlayer = forwardRef(function VideoPlayer(
  {
    video,
    initialTime = 0,
    theaterMode = false,
    onToggleTheater,
    onNextVideo,
    onMiniPlayer,
    onProgress,
    onEnded,
  },
  ref
) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const progressBarRef = useRef(null);
  const hideTimerRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(video?.duration || 0);
  const [bufferedEnd, setBufferedEnd] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [quality, setQuality] = useState('Auto (4K)');
  const [loop, setLoop] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState('main'); // 'main' | 'speed' | 'quality'
  const [hoverPercent, setHoverPercent] = useState(null);
  const [statusFlash, setStatusFlash] = useState(null);
  const [videoEnded, setVideoEnded] = useState(false);

  const flash = useCallback((label) => {
    setStatusFlash(label);
    setTimeout(() => setStatusFlash(null), 650);
  }, []);

  const revealControls = useCallback(() => {
    setShowControls(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) {
        setShowControls(false);
        setSettingsOpen(false);
      }
    }, 2600);
  }, []);

  const seekTo = useCallback((seconds) => {
    const el = videoRef.current;
    if (!el) return;
    const maxDur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : duration;
    const clamped = Math.max(0, Math.min(seconds, maxDur || seconds));
    el.currentTime = clamped;
    setCurrentTime(clamped);
    setVideoEnded(false);
  }, [duration]);

  useImperativeHandle(
    ref,
    () => ({
      seekTo: (sec) => {
        seekTo(sec);
        videoRef.current?.play().catch(() => {});
      },
      getCurrentTime: () => videoRef.current?.currentTime || 0,
    }),
    [seekTo]
  );

  // Reset when video changes
  useEffect(() => {
    setCurrentTime(initialTime || 0);
    setDuration(video?.duration || 0);
    setBufferedEnd(0);
    setVideoEnded(false);
    setSettingsOpen(false);
    setSettingsTab('main');

    const el = videoRef.current;
    if (!el) return;
    el.load();
    if (initialTime > 0) {
      el.currentTime = initialTime;
    }
    el.volume = isMuted ? 0 : volume;
    el.playbackRate = playbackRate;
    el.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, [video?.id, initialTime]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const togglePlay = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused || el.ended) {
      if (el.ended) el.currentTime = 0;
      el.play().catch(() => {});
      flash('Play');
    } else {
      el.pause();
      flash('Pause');
    }
    revealControls();
  }, [flash, revealControls]);

  const toggleMute = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    el.muted = nextMuted;
    flash(nextMuted ? 'Muted' : `${Math.round(volume * 100)}%`);
  }, [isMuted, volume, flash]);

  const handleVolumeChange = (nextVol) => {
    const clamped = Math.max(0, Math.min(1, nextVol));
    setVolume(clamped);
    setIsMuted(clamped === 0);
    if (videoRef.current) {
      videoRef.current.volume = clamped;
      videoRef.current.muted = clamped === 0;
    }
  };

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === ' ' || key === 'k') {
        e.preventDefault();
        togglePlay();
      } else if (key === 'm') {
        e.preventDefault();
        toggleMute();
      } else if (key === 'f') {
        e.preventDefault();
        toggleFullscreen();
      } else if (key === 't' && onToggleTheater) {
        e.preventDefault();
        onToggleTheater();
      } else if (key === 'c') {
        e.preventDefault();
        setCaptionsOn((prev) => {
          flash(!prev ? 'Captions ON' : 'Captions OFF');
          return !prev;
        });
      } else if (key === 'j') {
        e.preventDefault();
        seekTo((videoRef.current?.currentTime || 0) - 10);
        flash('-10s');
      } else if (key === 'l') {
        e.preventDefault();
        seekTo((videoRef.current?.currentTime || 0) + 10);
        flash('+10s');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seekTo((videoRef.current?.currentTime || 0) - 5);
        flash('-5s');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        seekTo((videoRef.current?.currentTime || 0) + 5);
        flash('+5s');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const next = Math.min(1, volume + 0.1);
        handleVolumeChange(next);
        flash(`Vol ${Math.round(next * 100)}%`);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = Math.max(0, volume - 0.1);
        handleVolumeChange(next);
        flash(`Vol ${Math.round(next * 100)}%`);
      } else if (/^[0-9]$/.test(key)) {
        const pct = Number(key) / 10;
        const dur = videoRef.current?.duration || duration;
        if (dur > 0) {
          seekTo(dur * pct);
          flash(`${pct * 100}%`);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePlay, toggleMute, toggleFullscreen, onToggleTheater, seekTo, volume, duration, flash]);

  const activeChapter = useMemo(() => {
    if (!video?.chapters?.length) return null;
    let current = video.chapters[0];
    for (const ch of video.chapters) {
      if (currentTime >= ch.time) current = ch;
    }
    return current;
  }, [video?.chapters, currentTime]);

  const activeCaption = useMemo(() => {
    if (!captionsOn) return null;
    if (video?.captions?.length) {
      const cue = video.captions.find((c) => currentTime >= c.start && currentTime <= c.end);
      if (cue) return cue.text;
    }
    return activeChapter
      ? `[Auto-CC] ${activeChapter.label} — ${video.title}`
      : `[Auto-CC] Playing: ${video.title}`;
  }, [captionsOn, video, currentTime, activeChapter]);

  const handleScrub = (e) => {
    const rect = progressBarRef.current?.getBoundingClientRect();
    if (!rect || !duration) return;
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seekTo(ratio * duration);
  };

  const handleProgressHover = (e) => {
    const rect = progressBarRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setHoverPercent(ratio);
  };

  const playedPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const bufferedPercent = duration > 0 ? Math.min(100, (bufferedEnd / duration) * 100) : 0;
  const hoverTime = hoverPercent !== null ? hoverPercent * duration : 0;
  const hoverChapter = useMemo(() => {
    if (hoverPercent === null || !video?.chapters?.length) return null;
    let found = video.chapters[0];
    for (const ch of video.chapters) {
      if (hoverTime >= ch.time) found = ch;
    }
    return found?.label || null;
  }, [hoverPercent, hoverTime, video?.chapters]);

  return (
    <div
      ref={containerRef}
      onMouseMove={revealControls}
      onMouseLeave={() => {
        if (isPlaying && !settingsOpen) setShowControls(false);
      }}
      className={`relative w-full bg-black overflow-hidden select-none group ${
        theaterMode || isFullscreen ? 'aspect-video max-h-[78vh] rounded-none' : 'aspect-video rounded-xl'
      }`}
    >
      <video
        ref={videoRef}
        src={video.videoUrl}
        poster={video.thumbnail}
        loop={loop}
        playsInline
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
        onPlay={() => {
          setIsPlaying(true);
          setVideoEnded(false);
          revealControls();
        }}
        onPause={() => {
          setIsPlaying(false);
          setShowControls(true);
        }}
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.target.duration) && e.target.duration > 0) {
            setDuration(e.target.duration);
          }
        }}
        onTimeUpdate={(e) => {
          const t = e.target.currentTime;
          setCurrentTime(t);
          if (e.target.buffered.length > 0) {
            setBufferedEnd(e.target.buffered.end(e.target.buffered.length - 1));
          }
          if (onProgress && e.target.duration > 0 && Math.floor(t) % 3 === 0) {
            onProgress(t / e.target.duration);
          }
        }}
        onEnded={() => {
          setIsPlaying(false);
          setVideoEnded(true);
          setShowControls(true);
          onEnded?.();
        }}
        className="w-full h-full object-contain bg-black cursor-pointer"
      />

      {/* Status Flash Pill */}
      {statusFlash && (
        <div className="pointer-events-none absolute top-5 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-black/75 text-white text-xs font-medium backdrop-blur-xs animate-fade-in">
          {statusFlash}
        </div>
      )}

      {/* Center Play Overlay when paused */}
      {!isPlaying && !statusFlash && (
        <button
          type="button"
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/20 cursor-pointer"
          aria-label="Play video"
        >
          <div className="w-16 h-16 rounded-full bg-black/75 hover:bg-[#FF0000] text-white flex items-center justify-center transition-colors shadow-xl">
            {videoEnded ? <RotateCcw className="w-7 h-7" /> : <Play className="w-7 h-7 fill-white ml-1" />}
          </div>
        </button>
      )}

      {/* Captions Overlay */}
      {activeCaption && (
        <div className="pointer-events-none absolute bottom-16 inset-x-4 flex justify-center">
          <div className="max-w-2xl px-3.5 py-1.5 rounded-md bg-black/80 text-white text-sm sm:text-base text-center leading-snug">
            {activeCaption}
          </div>
        </div>
      )}

      {/* Control Bar */}
      <div
        className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent pt-10 pb-2.5 px-3 sm:px-4 transition-opacity duration-200 ${
          showControls || !isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Interactive Timeline Scrubber */}
        <div
          ref={progressBarRef}
          onClick={handleScrub}
          onMouseMove={handleProgressHover}
          onMouseLeave={() => setHoverPercent(null)}
          className="relative h-4 flex items-center cursor-pointer group/bar mb-1"
        >
          {/* Hover Timestamp Tooltip */}
          {hoverPercent !== null && (
            <div
              className="pointer-events-none absolute bottom-5 -translate-x-1/2 px-2 py-1 rounded bg-black/90 text-white text-[11px] font-medium whitespace-nowrap shadow-lg"
              style={{ left: `${Math.max(6, Math.min(94, hoverPercent * 100))}%` }}
            >
              {hoverChapter && <span className="text-neutral-300 mr-1.5">{hoverChapter} ·</span>}
              <span className="tabular-nums">{formatDuration(hoverTime)}</span>
            </div>
          )}

          <div className="relative w-full h-1 group-hover/bar:h-1.5 bg-white/25 rounded-full overflow-hidden transition-all">
            <div
              className="absolute inset-y-0 left-0 bg-white/40"
              style={{ width: `${bufferedPercent}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 bg-[#FF0000]"
              style={{ width: `${playedPercent}%` }}
            />
            {/* Chapter ticks */}
            {video.chapters?.map((ch) => {
              if (!duration || ch.time <= 0) return null;
              const leftPct = (ch.time / duration) * 100;
              return (
                <div
                  key={ch.time}
                  className="absolute inset-y-0 w-0.5 bg-black/80"
                  style={{ left: `${leftPct}%` }}
                />
              );
            })}
          </div>

          {/* Scrub Thumb */}
          <div
            className="absolute w-3.5 h-3.5 rounded-full bg-[#FF0000] -translate-x-1/2 scale-0 group-hover/bar:scale-100 transition-transform shadow"
            style={{ left: `${playedPercent}%` }}
          />
        </div>

        {/* Bottom Controls Row */}
        <div className="flex items-center justify-between gap-2 text-white">
          {/* Left Controls */}
          <div className="flex items-center gap-1 sm:gap-2 min-w-0">
            <button
              type="button"
              onClick={togglePlay}
              className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              title={isPlaying ? 'Pause (k)' : 'Play (k)'}
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white" />}
            </button>

            {onNextVideo && (
              <button
                type="button"
                onClick={onNextVideo}
                className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
                title="Next video"
              >
                <SkipForward className="w-4 h-4 fill-white" />
              </button>
            )}

            {/* Volume Group */}
            <div className="flex items-center gap-1 group/vol">
              <button
                type="button"
                onClick={toggleMute}
                className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
                title="Mute (m)"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-5 h-5" />
                ) : volume < 0.5 ? (
                  <Volume1 className="w-5 h-5" />
                ) : (
                  <Volume2 className="w-5 h-5" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={isMuted ? 0 : volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="w-16 sm:w-20 accent-white h-1 cursor-pointer"
                aria-label="Volume"
              />
            </div>

            {/* Time & Chapter */}
            <div className="text-xs font-medium tabular-nums ml-1 flex items-center gap-2 truncate">
              <span>
                {formatDuration(currentTime)} <span className="text-white/60">/ {formatDuration(duration)}</span>
              </span>
              {activeChapter && (
                <span className="hidden md:inline text-white/75 truncate max-w-[200px]">
                  • {activeChapter.label}
                </span>
              )}
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-0.5 sm:gap-1 relative shrink-0">
            <button
              type="button"
              onClick={() => setCaptionsOn((prev) => !prev)}
              className={`p-1.5 rounded-full hover:bg-white/15 cursor-pointer relative ${
                captionsOn ? 'text-white' : 'text-white/70'
              }`}
              title="Subtitles/closed captions (c)"
            >
              <Subtitles className="w-5 h-5" />
              {captionsOn && <span className="absolute bottom-1 left-2 right-2 h-0.5 bg-[#FF0000]" />}
            </button>

            {/* Settings Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setSettingsOpen((o) => !o);
                  setSettingsTab('main');
                }}
                className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
                title="Settings"
              >
                <Settings className={`w-5 h-5 transition-transform ${settingsOpen ? 'rotate-45' : ''}`} />
              </button>

              {settingsOpen && (
                <div className="absolute right-0 bottom-11 w-56 rounded-xl bg-neutral-900/95 border border-white/15 shadow-2xl py-1.5 text-xs text-white backdrop-blur-md z-30 animate-fade-in">
                  {settingsTab === 'main' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setSettingsTab('speed')}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between hover:bg-white/10 cursor-pointer"
                      >
                        <span>Playback speed</span>
                        <span className="text-neutral-300">{playbackRate === 1 ? 'Normal' : `${playbackRate}x`}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSettingsTab('quality')}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between hover:bg-white/10 cursor-pointer"
                      >
                        <span>Quality</span>
                        <span className="text-neutral-300">{quality}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setLoop((l) => !l)}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between hover:bg-white/10 cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <Repeat className="w-3.5 h-3.5" />
                          Loop video
                        </span>
                        <span className={loop ? 'text-red-400 font-medium' : 'text-neutral-400'}>
                          {loop ? 'On' : 'Off'}
                        </span>
                      </button>
                    </>
                  )}

                  {settingsTab === 'speed' && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setSettingsTab('main')}
                        className="w-full px-3.5 py-2 text-left font-medium border-b border-white/10 hover:bg-white/10 cursor-pointer"
                      >
                        ← Playback speed
                      </button>
                      {PLAYBACK_RATES.map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => {
                            setPlaybackRate(rate);
                            if (videoRef.current) videoRef.current.playbackRate = rate;
                            setSettingsOpen(false);
                          }}
                          className="w-full px-3.5 py-2 flex items-center justify-between hover:bg-white/10 cursor-pointer"
                        >
                          <span>{rate === 1 ? 'Normal' : `${rate}x`}</span>
                          {playbackRate === rate && <Check className="w-3.5 h-3.5 text-red-400" />}
                        </button>
                      ))}
                    </div>
                  )}

                  {settingsTab === 'quality' && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setSettingsTab('main')}
                        className="w-full px-3.5 py-2 text-left font-medium border-b border-white/10 hover:bg-white/10 cursor-pointer"
                      >
                        ← Quality
                      </button>
                      {QUALITIES.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => {
                            setQuality(q);
                            setSettingsOpen(false);
                            flash(`Quality: ${q}`);
                          }}
                          className="w-full px-3.5 py-2 flex items-center justify-between hover:bg-white/10 cursor-pointer"
                        >
                          <span>{q}</span>
                          {quality === q && <Check className="w-3.5 h-3.5 text-red-400" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {onMiniPlayer && (
              <button
                type="button"
                onClick={() => onMiniPlayer(videoRef.current?.currentTime || 0, isPlaying)}
                className="hidden sm:inline-flex p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
                title="Miniplayer"
              >
                <PictureInPicture2 className="w-5 h-5" />
              </button>
            )}

            {onToggleTheater && (
              <button
                type="button"
                onClick={onToggleTheater}
                className="hidden lg:inline-flex p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
                title="Theater mode (t)"
              >
                <RectangleHorizontal className={`w-5 h-5 ${theaterMode ? 'text-red-400' : ''}`} />
              </button>
            )}

            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              title="Full screen (f)"
            >
              {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

export default VideoPlayer;
