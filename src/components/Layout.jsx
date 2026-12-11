import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import ShareModal from './ShareModal';
import SavePlaylistModal from './SavePlaylistModal';
import UploadModal from './UploadModal';
import MiniPlayer from './MiniPlayer';
import ToastContainer from './ToastContainer';
import ShortcutsModal from './ShortcutsModal';
import MobileBottomNav from './MobileBottomNav';
import { useApp } from '../context/AppContext';

export default function Layout({ children }) {
  const location = useLocation();
  const { sidebarOpen, getVideoById } = useApp();
  const isWatchPage = location.pathname.startsWith('/watch/');

  useEffect(() => {
    const path = location.pathname;
    if (path.startsWith('/watch/')) {
      const vid = getVideoById(path.replace('/watch/', ''));
      document.title = vid ? `${vid.title} — YouTube` : 'Watch — YouTube';
    } else if (path === '/shorts') {
      document.title = 'Shorts — YouTube';
    } else if (path === '/subscriptions') {
      document.title = 'Subscriptions — YouTube';
    } else if (path === '/history') {
      document.title = 'Watch History — YouTube';
    } else if (path.startsWith('/playlist')) {
      document.title = 'Playlists — YouTube';
    } else if (path === '/studio') {
      document.title = 'Creator Studio — YouTube';
    } else if (path === '/results') {
      const q = new URLSearchParams(location.search).get('search_query');
      document.title = q ? `${q} — YouTube` : 'Search — YouTube';
    } else {
      document.title = 'YouTube — Watch, Share & Discover Videos';
    }
  }, [location.pathname, location.search, getVideoById]);

  const mainOffsetClass = isWatchPage
    ? 'lg:pl-0'
    : sidebarOpen
      ? 'lg:pl-60'
      : 'lg:pl-[72px]';

  return (
    <div className="min-h-screen bg-[var(--yt-bg)] text-[var(--yt-text)] flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main
          className={`flex-1 min-w-0 pb-14 sm:pb-0 transition-[padding] duration-150 ${mainOffsetClass}`}
        >
          {children}
        </main>
      </div>
      <MobileBottomNav />
      <ShareModal />
      <SavePlaylistModal />
      <UploadModal />
      <MiniPlayer />
      <ToastContainer />
      <ShortcutsModal />
    </div>
  );
}
