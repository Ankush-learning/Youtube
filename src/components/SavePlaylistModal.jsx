import { useState } from 'react';
import { X, Plus, Lock, Globe } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function SavePlaylistModal() {
  const {
    playlistModalVideoId,
    setPlaylistModalVideoId,
    watchLater,
    toggleWatchLater,
    playlists,
    toggleVideoInPlaylist,
    createPlaylist,
  } = useApp();

  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [privacy, setPrivacy] = useState('Private');

  if (!playlistModalVideoId) return null;

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    createPlaylist(name, privacy, playlistModalVideoId);
    setName('');
    setCreating(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => setPlaylistModalVideoId(null)}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-[var(--yt-menu-bg)] border border-[var(--yt-border)] p-5 shadow-2xl animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-base">Save video to...</h3>
          <button
            type="button"
            onClick={() => setPlaylistModalVideoId(null)}
            className="p-1.5 rounded-full hover:bg-[var(--yt-surface)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
          <label className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-[var(--yt-surface)] cursor-pointer text-sm">
            <span className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={watchLater.includes(playlistModalVideoId)}
                onChange={() => toggleWatchLater(playlistModalVideoId)}
                className="w-4 h-4 accent-blue-500"
              />
              <span>Watch later</span>
            </span>
            <Lock className="w-3.5 h-3.5 text-[var(--yt-text-secondary)]" />
          </label>

          {playlists.map((pl) => {
            const checked = pl.videoIds.includes(playlistModalVideoId);
            return (
              <label
                key={pl.id}
                className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-[var(--yt-surface)] cursor-pointer text-sm"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleVideoInPlaylist(pl.id, playlistModalVideoId)}
                    className="w-4 h-4 accent-blue-500 shrink-0"
                  />
                  <span className="truncate">{pl.name}</span>
                </span>
                {pl.privacy === 'Public' ? (
                  <Globe className="w-3.5 h-3.5 text-[var(--yt-text-secondary)] shrink-0" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[var(--yt-text-secondary)] shrink-0" />
                )}
              </label>
            );
          })}
        </div>

        <hr className="my-4 border-[var(--yt-border)]" />

        {!creating ? (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="w-full py-2 rounded-full bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New playlist
          </button>
        ) : (
          <form onSubmit={handleCreate} className="space-y-3">
            <div>
              <label className="text-xs text-[var(--yt-text-secondary)] block mb-1">Name</label>
              <input
                type="text"
                autoFocus
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter playlist title..."
                className="w-full px-3 py-2 rounded-lg bg-[var(--yt-bg)] border border-[var(--yt-border)] text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="text-xs text-[var(--yt-text-secondary)] block mb-1">Privacy</label>
              <select
                value={privacy}
                onChange={(e) => setPrivacy(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--yt-bg)] border border-[var(--yt-border)] text-sm outline-none"
              >
                <option value="Private">Private</option>
                <option value="Public">Public</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium hover:bg-[var(--yt-surface)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!name.trim()}
                className="px-4 py-1.5 rounded-full bg-blue-500 hover:bg-blue-600 disabled:opacity-40 text-white text-xs font-medium cursor-pointer"
              >
                Create
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
