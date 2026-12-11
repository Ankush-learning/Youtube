import { Link, useLocation } from 'react-router-dom';
import { Home, Flame, PlusCircle, Tv, ListVideo } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function MobileBottomNav() {
  const location = useLocation();
  const { setUploadModalOpen } = useApp();

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="sm:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-[var(--yt-header-bg)] backdrop-blur-md border-t border-[var(--yt-border)] grid grid-cols-5 items-center px-1">
      <Link
        to="/"
        className={`flex flex-col items-center justify-center gap-0.5 text-[10px] ${
          isActive('/') ? 'text-[#FF0000] font-semibold' : 'text-[var(--yt-text-secondary)]'
        }`}
      >
        <Home className="w-5 h-5" />
        <span>Home</span>
      </Link>

      <Link
        to="/shorts"
        className={`flex flex-col items-center justify-center gap-0.5 text-[10px] ${
          isActive('/shorts') ? 'text-[#FF0000] font-semibold' : 'text-[var(--yt-text-secondary)]'
        }`}
      >
        <Flame className="w-5 h-5" />
        <span>Shorts</span>
      </Link>

      <button
        type="button"
        onClick={() => setUploadModalOpen(true)}
        className="flex flex-col items-center justify-center text-[var(--yt-text)] cursor-pointer"
        aria-label="Upload video"
      >
        <PlusCircle className="w-8 h-8 stroke-[1.6]" />
      </button>

      <Link
        to="/subscriptions"
        className={`flex flex-col items-center justify-center gap-0.5 text-[10px] ${
          isActive('/subscriptions') ? 'text-[#FF0000] font-semibold' : 'text-[var(--yt-text-secondary)]'
        }`}
      >
        <Tv className="w-5 h-5" />
        <span>Subs</span>
      </Link>

      <Link
        to="/playlists"
        className={`flex flex-col items-center justify-center gap-0.5 text-[10px] ${
          isActive('/playlists') || isActive('/playlist')
            ? 'text-[#FF0000] font-semibold'
            : 'text-[var(--yt-text-secondary)]'
        }`}
      >
        <ListVideo className="w-5 h-5" />
        <span>Library</span>
      </Link>
    </nav>
  );
}
