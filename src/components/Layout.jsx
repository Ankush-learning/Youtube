import { useLocation } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import ShareModal from './ShareModal';
import SavePlaylistModal from './SavePlaylistModal';
import UploadModal from './UploadModal';
import MiniPlayer from './MiniPlayer';
import ToastContainer from './ToastContainer';
import ShortcutsModal from './ShortcutsModal';
import { useApp } from '../context/AppContext';

export default function Layout({ children }) {
  const location = useLocation();
  const { sidebarOpen } = useApp();
  const isWatchPage = location.pathname.startsWith('/watch/');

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
        <main className={`flex-1 min-w-0 transition-[padding] duration-150 ${mainOffsetClass}`}>
          {children}
        </main>
      </div>
      <ShareModal />
      <SavePlaylistModal />
      <UploadModal />
      <MiniPlayer />
      <ToastContainer />
      <ShortcutsModal />
    </div>
  );
}
