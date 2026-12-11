import Header from './components/Header';

export default function App() {
  return (
    <div className="min-h-screen bg-[var(--yt-bg)] text-[var(--yt-text)]">
      <Header />
      <main className="p-6 text-center text-sm text-[var(--yt-text-secondary)]">
        Header, live search autocomplete, voice search, notifications, and account switcher ready.
      </main>
    </div>
  );
}
