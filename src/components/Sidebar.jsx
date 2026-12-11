import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Flame,
  Tv,
  History,
  ListVideo,
  Clock,
  ThumbsUp,
  Clapperboard,
  Code2,
  Cpu,
  Music2,
  Gamepad2,
  Atom,
  Film,
  Radio,
  Menu,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const PRIMARY_ITEMS = [
  { label: 'Home', to: '/', icon: Home },
  { label: 'Shorts', to: '/shorts', icon: Flame },
  { label: 'Subscriptions', to: '/subscriptions', icon: Tv },
];

const YOU_ITEMS = [
  { label: 'History', to: '/history', icon: History },
  { label: 'Playlists', to: '/playlists', icon: ListVideo },
  { label: 'Your videos', to: '/studio', icon: Clapperboard },
  { label: 'Watch later', to: '/playlist/WL', icon: Clock },
  { label: 'Liked videos', to: '/playlist/LL', icon: ThumbsUp },
];

const EXPLORE_ITEMS = [
  { label: 'Programming', category: 'Programming', icon: Code2 },
  { label: 'AI & ML', category: 'AI & ML', icon: Cpu },
  { label: 'Music', category: 'Music', icon: Music2 },
  { label: 'Gaming', category: 'Gaming', icon: Gamepad2 },
  { label: 'Science', category: 'Science', icon: Atom },
  { label: 'Cinema', category: 'Cinema', icon: Film },
  { label: 'Live', category: 'Live', icon: Radio },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    sidebarOpen,
    setSidebarOpen,
    mobileMenuOpen,
    setMobileMenuOpen,
    subscriptions,
    getChannelById,
    currentUser,
  } = useApp();

  const isWatchPage = location.pathname.startsWith('/watch/');
  const isActive = (to) => {
    if (to === '/') return location.pathname === '/' && !location.search;
    return location.pathname === to;
  };

  const subscribedChannels = subscriptions.map((id) => getChannelById(id)).filter(Boolean);

  const renderExpandedContent = (closeDrawer = false) => (
    <div className="flex flex-col h-full overflow-y-auto px-3 py-3 select-none">
      {/* Primary Section */}
      <nav className="space-y-0.5">
        {PRIMARY_ITEMS.map(({ label, to, icon: Icon }) => {
          const active = isActive(to);
          return (
            <Link
              key={to}
              to={to}
              onClick={() => closeDrawer && setMobileMenuOpen(false)}
              className={`flex items-center gap-5 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                active
                  ? 'bg-[var(--yt-surface)] font-medium'
                  : 'hover:bg-[var(--yt-surface)] text-[var(--yt-text)]'
              }`}
            >
              <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-[#FF0000]' : ''}`} />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </nav>

      <hr className="my-3 border-[var(--yt-border)]" />

      {/* You Section */}
      <div>
        <Link
          to={`/channel/${currentUser.handle}`}
          onClick={() => closeDrawer && setMobileMenuOpen(false)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-[var(--yt-surface)] font-medium text-sm mb-0.5"
        >
          <span>You</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
        <nav className="space-y-0.5">
          {YOU_ITEMS.map(({ label, to, icon: Icon }) => {
            const active = isActive(to);
            return (
              <Link
                key={to}
                to={to}
                onClick={() => closeDrawer && setMobileMenuOpen(false)}
                className={`flex items-center gap-5 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                  active
                    ? 'bg-[var(--yt-surface)] font-medium'
                    : 'hover:bg-[var(--yt-surface)] text-[var(--yt-text)]'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="truncate">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <hr className="my-3 border-[var(--yt-border)]" />

      {/* Subscriptions Section */}
      <div>
        <p className="px-3 py-1.5 text-sm font-medium">Subscriptions</p>
        {subscribedChannels.length === 0 ? (
          <p className="px-3 py-2 text-xs text-[var(--yt-text-secondary)]">
            Subscribe to channels to see them here.
          </p>
        ) : (
          <div className="space-y-0.5">
            {subscribedChannels.map((ch) => (
              <Link
                key={ch.id}
                to={`/channel/${ch.handle}`}
                onClick={() => closeDrawer && setMobileMenuOpen(false)}
                className="flex items-center gap-3.5 px-3 py-2 rounded-xl hover:bg-[var(--yt-surface)] text-sm transition-colors"
              >
                <img
                  src={ch.avatar}
                  alt={ch.name}
                  className="w-6 h-6 rounded-full shrink-0 object-cover"
                />
                <span className="truncate flex-1">{ch.name}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </div>

      <hr className="my-3 border-[var(--yt-border)]" />

      {/* Explore Section */}
      <div>
        <p className="px-3 py-1.5 text-sm font-medium">Explore</p>
        <div className="space-y-0.5">
          {EXPLORE_ITEMS.map(({ label, category, icon: Icon }) => (
            <button
              key={category}
              type="button"
              onClick={() => {
                if (closeDrawer) setMobileMenuOpen(false);
                navigate(`/?category=${encodeURIComponent(category)}`);
              }}
              className="w-full flex items-center gap-5 px-3 py-2.5 rounded-xl hover:bg-[var(--yt-surface)] text-sm transition-colors cursor-pointer"
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>
      </div>

      <hr className="my-3 border-[var(--yt-border)]" />

      {/* Footer */}
      <footer className="px-3 py-2 text-[11px] text-[var(--yt-text-muted)] space-y-2 leading-relaxed">
        <p>About · Press · Copyright · Contact · Creators · Developers</p>
        <p>© 2026 YouTube Clone · Built in 16 Phases</p>
      </footer>
    </div>
  );

  // Watch page overlay drawer triggered by desktop sidebar toggle too
  const showOverlayDrawer = mobileMenuOpen || (isWatchPage && sidebarOpen);

  return (
    <>
      {/* Desktop Static Sidebar (hidden on /watch/:id) */}
      {!isWatchPage && (
        <aside
          className={`hidden lg:block fixed top-14 left-0 bottom-0 z-30 bg-[var(--yt-bg)] transition-[width] duration-150 ${
            sidebarOpen ? 'w-60' : 'w-[72px]'
          }`}
        >
          {sidebarOpen ? (
            renderExpandedContent(false)
          ) : (
            <nav className="flex flex-col items-center py-2 px-1 gap-1">
              {[
                { label: 'Home', to: '/', icon: Home },
                { label: 'Shorts', to: '/shorts', icon: Flame },
                { label: 'Subscriptions', to: '/subscriptions', icon: Tv },
                { label: 'History', to: '/history', icon: History },
                { label: 'Playlists', to: '/playlists', icon: ListVideo },
              ].map(({ label, to, icon: Icon }) => {
                const active = isActive(to);
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`w-full py-3.5 px-1 rounded-xl flex flex-col items-center justify-center gap-1.5 text-[10px] transition-colors ${
                      active
                        ? 'bg-[var(--yt-surface)] font-medium'
                        : 'hover:bg-[var(--yt-surface)]'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${active ? 'text-[#FF0000]' : ''}`} />
                    <span className="truncate max-w-full">{label}</span>
                  </Link>
                );
              })}
            </nav>
          )}
        </aside>
      )}

      {/* Slide-Over Overlay Drawer (Mobile & Watch Page) */}
      {showOverlayDrawer && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[1px] flex"
          onClick={() => {
            setMobileMenuOpen(false);
            if (isWatchPage) setSidebarOpen(false);
          }}
        >
          <aside
            className="w-60 h-full bg-[var(--yt-bg)] border-r border-[var(--yt-border)] flex flex-col shadow-2xl animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-14 px-4 flex items-center gap-4 border-b border-[var(--yt-border)] shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (isWatchPage) setSidebarOpen(false);
                }}
                className="p-2 rounded-full hover:bg-[var(--yt-surface)] cursor-pointer"
                aria-label="Close navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <Link
                to="/"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (isWatchPage) setSidebarOpen(false);
                }}
                className="flex items-center gap-1.5"
              >
                <div className="w-7 h-5 rounded-[5px] bg-[#FF0000] flex items-center justify-center">
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-white ml-0.5">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
                <span className="font-bold text-lg tracking-tighter">YouTube</span>
              </Link>
            </div>
            <div className="flex-1 overflow-hidden">
              {renderExpandedContent(true)}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
