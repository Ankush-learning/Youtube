import { useState, useRef, useEffect, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  Search,
  Mic,
  Video,
  Bell,
  X,
  Clock,
  ArrowLeft,
  Sun,
  Moon,
  UserCircle,
  Clapperboard,
  Keyboard,
  RefreshCw,
  Upload,
  CheckCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const VOICE_DEMO_PHRASES = [
  'React 19 architecture',
  'Autonomous coding agents',
  'Midnight synthwave beats',
  'Tailwind v4 tutorial',
  'Kyoto rain 4K',
];

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    theme,
    toggleTheme,
    sidebarOpen,
    setSidebarOpen,
    setMobileMenuOpen,
    currentUser,
    switchAccount,
    allVideos,
    getChannelById,
    searchHistory,
    addSearchTerm,
    removeSearchTerm,
    notifications,
    markAllNotificationsRead,
    setUploadModalOpen,
    setShortcutsModalOpen,
  } = useApp();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(-1);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [openMenu, setOpenMenu] = useState(null); // 'create' | 'notifications' | 'profile' | null

  const searchWrapperRef = useRef(null);
  const searchInputRef = useRef(null);
  const menuWrapperRef = useRef(null);

  // Sync URL query param into input when on /results
  useEffect(() => {
    if (location.pathname === '/results') {
      const params = new URLSearchParams(location.search);
      const q = params.get('search_query') || '';
      setQuery(q);
    }
  }, [location.pathname, location.search]);

  // Press '/' to focus search
  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Close popovers on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
      if (menuWrapperRef.current && !menuWrapperRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const historyMatches = searchHistory
      .filter((term) => !q || term.toLowerCase().includes(q))
      .slice(0, 5)
      .map((term) => ({ type: 'history', text: term }));

    const titleMatches = q
      ? allVideos
          .filter(
            (v) =>
              v.title.toLowerCase().includes(q) ||
              v.tags?.some((t) => t.toLowerCase().includes(q)) ||
              getChannelById(v.channelId)?.name.toLowerCase().includes(q)
          )
          .slice(0, 6)
          .map((v) => ({ type: 'video', text: v.title, videoId: v.id }))
      : [];

    const seen = new Set(historyMatches.map((i) => i.text.toLowerCase()));
    const dedupedTitles = titleMatches.filter((t) => !seen.has(t.text.toLowerCase()));
    return [...historyMatches, ...dedupedTitles].slice(0, 8);
  }, [query, searchHistory, allVideos, getChannelById]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const submitSearch = (term) => {
    const cleaned = (term ?? query).trim();
    if (!cleaned) return;
    addSearchTerm(cleaned);
    setSearchFocused(false);
    setMobileSearchOpen(false);
    setActiveSuggestionIdx(-1);
    navigate(`/results?search_query=${encodeURIComponent(cleaned)}`);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSuggestionIdx((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSuggestionIdx((prev) => Math.max(prev - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeSuggestionIdx >= 0 && suggestions[activeSuggestionIdx]) {
        const chosen = suggestions[activeSuggestionIdx].text;
        setQuery(chosen);
        submitSearch(chosen);
      } else {
        submitSearch(query);
      }
    } else if (e.key === 'Escape') {
      setSearchFocused(false);
    }
  };

  const handleMenuToggle = () => {
    if (window.innerWidth < 1024) {
      setMobileMenuOpen((prev) => !prev);
    } else {
      setSidebarOpen((prev) => !prev);
    }
  };

  const startVoiceSearch = () => {
    setVoiceOpen(true);
    setVoiceTranscript('');
    setVoiceListening(true);

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.interimResults = true;
        recognition.onresult = (event) => {
          const text = Array.from(event.results)
            .map((r) => r[0].transcript)
            .join('');
          setVoiceTranscript(text);
          if (event.results[0]?.isFinal) {
            setVoiceListening(false);
            setQuery(text);
            setTimeout(() => {
              setVoiceOpen(false);
              submitSearch(text);
            }, 350);
          }
        };
        recognition.onerror = () => setVoiceListening(false);
        recognition.onend = () => setVoiceListening(false);
        recognition.start();
        return;
      } catch {
        // Fallback to interactive demo below
      }
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-14 px-3 sm:px-4 flex items-center justify-between gap-2 bg-[var(--yt-header-bg)] backdrop-blur-md border-b border-transparent">
        {/* Mobile Expanded Search Overlay */}
        {mobileSearchOpen ? (
          <div className="flex items-center w-full gap-2">
            <button
              type="button"
              onClick={() => setMobileSearchOpen(false)}
              className="p-2 rounded-full hover:bg-[var(--yt-surface)] transition-colors"
              aria-label="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex-1 flex items-center bg-[var(--yt-bg-elevated)] border border-[var(--yt-border)] rounded-full overflow-hidden">
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search YouTube"
                className="flex-1 bg-transparent px-4 py-2 text-sm outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="p-2 text-[var(--yt-text-secondary)] hover:text-[var(--yt-text)]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => submitSearch(query)}
                className="px-4 py-2 bg-[var(--yt-surface)] border-l border-[var(--yt-border)]"
                aria-label="Submit search"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Left: Menu + Logo */}
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <button
                type="button"
                onClick={handleMenuToggle}
                className="p-2 rounded-full hover:bg-[var(--yt-surface)] transition-colors cursor-pointer"
                aria-label="Toggle navigation sidebar"
              >
                <Menu className="w-5 h-5" />
              </button>

              <Link to="/" className="flex items-center gap-1.5 group" aria-label="YouTube Home">
                <div className="w-8 h-[22px] rounded-[6px] bg-[#FF0000] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-white ml-0.5">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
                <span className="font-bold text-[19px] tracking-tighter leading-none flex items-start">
                  YouTube
                  <span className="text-[10px] font-medium text-[var(--yt-text-secondary)] ml-0.5 -mt-0.5">
                    IN
                  </span>
                </span>
              </Link>
            </div>

            {/* Center: Search Bar + Voice */}
            <div className="hidden sm:flex items-center flex-1 max-w-[640px] mx-2 gap-2.5">
              <div ref={searchWrapperRef} className="relative flex-1 flex items-center">
                <div
                  className={`flex items-center flex-1 h-10 rounded-l-full border transition-colors ${
                    searchFocused
                      ? 'border-blue-500 bg-[var(--yt-bg)] pl-3'
                      : 'border-[var(--yt-border)] bg-[var(--yt-bg-elevated)] pl-4'
                  }`}
                >
                  {searchFocused && (
                    <Search className="w-4 h-4 text-[var(--yt-text-secondary)] mr-2.5 shrink-0" />
                  )}
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={query}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setActiveSuggestionIdx(-1);
                    }}
                    onKeyDown={handleSearchKeyDown}
                    placeholder="Search"
                    className="w-full bg-transparent text-[15px] outline-none placeholder:text-[var(--yt-text-muted)]"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        searchInputRef.current?.focus();
                      }}
                      className="p-1.5 mr-1 rounded-full hover:bg-[var(--yt-surface)] text-[var(--yt-text-secondary)]"
                      aria-label="Clear search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => submitSearch(query)}
                  className="h-10 px-5 rounded-r-full bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] border border-l-0 border-[var(--yt-border)] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Search"
                  title="Search"
                >
                  <Search className="w-[18px] h-[18px]" />
                </button>

                {/* Live Autocomplete Dropdown */}
                {searchFocused && suggestions.length > 0 && (
                  <div className="absolute left-0 right-12 top-11 rounded-2xl bg-[var(--yt-menu-bg)] border border-[var(--yt-border)] shadow-[var(--yt-shadow)] py-2 z-50 animate-fade-in overflow-hidden">
                    {suggestions.map((item, idx) => (
                      <div
                        key={`${item.type}-${item.text}`}
                        className={`flex items-center justify-between px-4 py-2 text-sm cursor-pointer transition-colors ${
                          idx === activeSuggestionIdx
                            ? 'bg-[var(--yt-surface-hover)]'
                            : 'hover:bg-[var(--yt-surface)]'
                        }`}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setQuery(item.text);
                          submitSearch(item.text);
                        }}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {item.type === 'history' ? (
                            <Clock className="w-4 h-4 text-[var(--yt-text-secondary)] shrink-0" />
                          ) : (
                            <Search className="w-4 h-4 text-[var(--yt-text-secondary)] shrink-0" />
                          )}
                          <span className="truncate font-medium">{item.text}</span>
                        </div>
                        {item.type === 'history' && (
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              removeSearchTerm(item.text);
                            }}
                            className="text-xs text-blue-400 hover:underline ml-3 shrink-0"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={startVoiceSearch}
                className="w-10 h-10 rounded-full bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                aria-label="Search with your voice"
                title="Search with your voice"
              >
                <Mic className="w-[18px] h-[18px]" />
              </button>
            </div>

            {/* Right: Mobile Search + Create + Notifications + Profile */}
            <div ref={menuWrapperRef} className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setMobileSearchOpen(true)}
                className="sm:hidden p-2 rounded-full hover:bg-[var(--yt-surface)]"
                aria-label="Open search"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Create Button */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((m) => (m === 'create' ? null : 'create'))}
                  className="flex items-center gap-1.5 h-9 px-3 sm:px-3.5 rounded-full bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] text-sm font-medium transition-colors cursor-pointer"
                  aria-label="Create video"
                >
                  <Video className="w-4 h-4" />
                  <span className="hidden md:inline">Create</span>
                </button>

                {openMenu === 'create' && (
                  <div className="absolute right-0 top-11 w-52 rounded-xl bg-[var(--yt-menu-bg)] border border-[var(--yt-border)] shadow-[var(--yt-shadow)] py-1.5 z-50 animate-fade-in">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        setUploadModalOpen(true);
                      }}
                      className="w-full px-4 py-2.5 flex items-center gap-3 text-sm hover:bg-[var(--yt-surface)] transition-colors cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      Upload video
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        navigate('/studio');
                      }}
                      className="w-full px-4 py-2.5 flex items-center gap-3 text-sm hover:bg-[var(--yt-surface)] transition-colors cursor-pointer"
                    >
                      <Clapperboard className="w-4 h-4" />
                      Creator Studio
                    </button>
                  </div>
                )}
              </div>

              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((m) => (m === 'notifications' ? null : 'notifications'))}
                  className="relative p-2 rounded-full hover:bg-[var(--yt-surface)] transition-colors cursor-pointer"
                  aria-label="Notifications"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#FF0000] text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {openMenu === 'notifications' && (
                  <div className="absolute right-0 top-11 w-80 sm:w-96 rounded-2xl bg-[var(--yt-menu-bg)] border border-[var(--yt-border)] shadow-[var(--yt-shadow)] z-50 animate-fade-in overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--yt-border)]">
                      <span className="font-medium text-sm">Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-xs text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-96 overflow-y-auto divide-y divide-[var(--yt-border)]">
                      {notifications.map((n) => {
                        const ch = getChannelById(n.channelId);
                        return (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              setOpenMenu(null);
                              navigate(`/watch/${n.videoId}`);
                            }}
                            className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-[var(--yt-surface)] transition-colors cursor-pointer ${
                              !n.read ? 'bg-blue-500/5' : ''
                            }`}
                          >
                            <div className="relative shrink-0">
                              <img
                                src={ch.avatar}
                                alt={ch.name}
                                className="w-9 h-9 rounded-full object-cover"
                              />
                              {!n.read && (
                                <span className="absolute -left-2 top-3.5 w-1.5 h-1.5 rounded-full bg-blue-500" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs leading-relaxed line-clamp-2">{n.text}</p>
                              <span className="text-[11px] text-[var(--yt-text-secondary)] mt-1 block">
                                {n.time}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((m) => (m === 'profile' ? null : 'profile'))}
                  className="ml-1 w-8 h-8 rounded-full overflow-hidden ring-2 ring-transparent hover:ring-[var(--yt-surface-hover)] transition-all cursor-pointer"
                  aria-label="Account menu"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-full h-full object-cover"
                  />
                </button>

                {openMenu === 'profile' && (
                  <div className="absolute right-0 top-11 w-72 rounded-2xl bg-[var(--yt-menu-bg)] border border-[var(--yt-border)] shadow-[var(--yt-shadow)] py-2 z-50 animate-fade-in">
                    <div className="px-4 py-3 flex items-center gap-3 border-b border-[var(--yt-border)]">
                      <img
                        src={currentUser.avatar}
                        alt={currentUser.name}
                        className="w-10 h-10 rounded-full"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{currentUser.name}</p>
                        <p className="text-xs text-[var(--yt-text-secondary)] truncate">
                          {currentUser.handle}
                        </p>
                        <Link
                          to={`/channel/${currentUser.handle}`}
                          onClick={() => setOpenMenu(null)}
                          className="text-xs text-blue-400 hover:underline mt-0.5 inline-block"
                        >
                          View your channel
                        </Link>
                      </div>
                    </div>

                    <div className="py-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          navigate('/studio');
                        }}
                        className="w-full px-4 py-2.5 flex items-center gap-3 text-sm hover:bg-[var(--yt-surface)] cursor-pointer"
                      >
                        <Clapperboard className="w-4 h-4" />
                        YouTube Studio
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          switchAccount();
                          setOpenMenu(null);
                        }}
                        className="w-full px-4 py-2.5 flex items-center gap-3 text-sm hover:bg-[var(--yt-surface)] cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4" />
                        Switch account
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          toggleTheme();
                        }}
                        className="w-full px-4 py-2.5 flex items-center justify-between text-sm hover:bg-[var(--yt-surface)] cursor-pointer"
                      >
                        <span className="flex items-center gap-3">
                          {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                          Appearance: {theme === 'dark' ? 'Dark' : 'Light'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          setShortcutsModalOpen(true);
                        }}
                        className="w-full px-4 py-2.5 flex items-center gap-3 text-sm hover:bg-[var(--yt-surface)] cursor-pointer"
                      >
                        <Keyboard className="w-4 h-4" />
                        Keyboard shortcuts
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          navigate(`/channel/${currentUser.handle}`);
                        }}
                        className="w-full px-4 py-2.5 flex items-center gap-3 text-sm hover:bg-[var(--yt-surface)] cursor-pointer"
                      >
                        <UserCircle className="w-4 h-4" />
                        Your channel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </header>

      {/* Voice Search Modal */}
      {voiceOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setVoiceOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[var(--yt-menu-bg)] border border-[var(--yt-border)] p-6 shadow-2xl animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-medium">
                {voiceListening ? 'Listening...' : 'Search with your voice'}
              </h3>
              <button
                type="button"
                onClick={() => setVoiceOpen(false)}
                className="p-1.5 rounded-full hover:bg-[var(--yt-surface)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col items-center py-6">
              <button
                type="button"
                onClick={() => setVoiceListening((v) => !v)}
                className={`w-20 h-20 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  voiceListening
                    ? 'bg-[#FF0000] text-white shadow-[0_0_0_14px_rgba(255,0,0,0.2)] animate-pulse'
                    : 'bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)]'
                }`}
              >
                <Mic className="w-8 h-8" />
              </button>
              <p className="mt-5 text-sm text-[var(--yt-text-secondary)] text-center min-h-[20px]">
                {voiceTranscript || 'Speak now or try a quick voice query below'}
              </p>
            </div>

            <div className="border-t border-[var(--yt-border)] pt-4">
              <p className="text-xs text-[var(--yt-text-secondary)] mb-2.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-red-500" />
                Quick try phrases
              </p>
              <div className="flex flex-wrap gap-2">
                {VOICE_DEMO_PHRASES.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => {
                      setQuery(phrase);
                      setVoiceOpen(false);
                      submitSearch(phrase);
                    }}
                    className="px-3 py-1.5 rounded-full text-xs bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] transition-colors cursor-pointer"
                  >
                    “{phrase}”
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
