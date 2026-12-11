import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ListVideo,
  Clock,
  ThumbsUp,
  Plus,
  Trash2,
  Pencil,
  Lock,
  Globe,
  Check,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function PlaylistsPage() {
  const {
    watchLater,
    likedVideos,
    playlists,
    getVideoById,
    createPlaylist,
    deletePlaylist,
    renamePlaylist,
  } = useApp();

  const [newName, setNewName] = useState('');
  const [newPrivacy, setNewPrivacy] = useState('Private');
  const [showNewForm, setShowNewForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createPlaylist(newName, newPrivacy);
    setNewName('');
    setShowNewForm(false);
  };

  const renderCard = ({ id, title, count, privacy, thumbVideoId, isSystem, icon: Icon }) => {
    const coverVideo = thumbVideoId ? getVideoById(thumbVideoId) : null;
    const isEditing = editingId === id;

    return (
      <div
        key={id}
        className="group rounded-2xl border border-[var(--yt-border)] bg-[var(--yt-bg-elevated)] overflow-hidden flex flex-col"
      >
        <Link
          to={`/playlist/${id}`}
          className="relative aspect-video bg-[var(--yt-surface)] block overflow-hidden"
        >
          {coverVideo ? (
            <img
              src={coverVideo.thumbnail}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[var(--yt-text-secondary)]">
              <Icon className="w-10 h-10 opacity-50" />
            </div>
          )}

          <div className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-black/80 text-white text-xs font-medium flex items-center gap-1.5">
            <ListVideo className="w-3.5 h-3.5" />
            <span>
              {count} {count === 1 ? 'video' : 'videos'}
            </span>
          </div>
        </Link>

        <div className="p-3.5 flex-1 flex flex-col justify-between">
          {isEditing ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                renamePlaylist(id, editDraft);
                setEditingId(null);
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                autoFocus
                value={editDraft}
                onChange={(e) => setEditDraft(e.target.value)}
                className="flex-1 px-2 py-1 rounded bg-[var(--yt-bg)] border border-blue-500 text-sm outline-none"
              />
              <button type="submit" className="p-1 text-green-400 cursor-pointer">
                <Check className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="p-1 text-[var(--yt-text-secondary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <Link to={`/playlist/${id}`} className="font-semibold text-sm line-clamp-1 hover:underline">
                  {title}
                </Link>
                <p className="text-xs text-[var(--yt-text-secondary)] mt-0.5 flex items-center gap-1">
                  {privacy === 'Public' ? <Globe className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                  <span>{privacy}</span>
                </p>
              </div>

              {!isSystem && (
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(id);
                      setEditDraft(title);
                    }}
                    className="p-1.5 rounded-full hover:bg-[var(--yt-surface)] text-[var(--yt-text-secondary)] cursor-pointer"
                    title="Rename playlist"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePlaylist(id)}
                    className="p-1.5 rounded-full hover:bg-[var(--yt-surface)] text-red-400 cursor-pointer"
                    title="Delete playlist"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          <Link
            to={`/playlist/${id}`}
            className="mt-3 text-xs font-medium text-[var(--yt-text-secondary)] hover:text-[var(--yt-text)]"
          >
            View full playlist →
          </Link>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-16">
      <div className="flex items-center justify-between gap-3 flex-wrap mb-6">
        <h1 className="text-2xl font-bold">Playlists</h1>
        <button
          type="button"
          onClick={() => setShowNewForm((s) => !s)}
          className="h-9 px-4 rounded-full bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New playlist
        </button>
      </div>

      {showNewForm && (
        <form
          onSubmit={handleCreate}
          className="mb-6 p-4 rounded-2xl border border-[var(--yt-border)] bg-[var(--yt-bg-elevated)] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center animate-fade-in"
        >
          <input
            type="text"
            autoFocus
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Playlist title (e.g. React Interview Prep)"
            className="flex-1 px-3.5 py-2 rounded-xl bg-[var(--yt-bg)] border border-[var(--yt-border)] text-sm outline-none focus:border-blue-500"
          />
          <select
            value={newPrivacy}
            onChange={(e) => setNewPrivacy(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[var(--yt-bg)] border border-[var(--yt-border)] text-sm outline-none"
          >
            <option value="Private">Private</option>
            <option value="Public">Public</option>
          </select>
          <button
            type="submit"
            disabled={!newName.trim()}
            className="px-5 py-2 rounded-full bg-blue-500 hover:bg-blue-600 disabled:opacity-40 text-white text-sm font-medium cursor-pointer"
          >
            Create
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {renderCard({
          id: 'WL',
          title: 'Watch later',
          count: watchLater.length,
          privacy: 'Private',
          thumbVideoId: watchLater[0],
          isSystem: true,
          icon: Clock,
        })}

        {renderCard({
          id: 'LL',
          title: 'Liked videos',
          count: likedVideos.length,
          privacy: 'Private',
          thumbVideoId: likedVideos[0],
          isSystem: true,
          icon: ThumbsUp,
        })}

        {playlists.map((pl) =>
          renderCard({
            id: pl.id,
            title: pl.name,
            count: pl.videoIds.length,
            privacy: pl.privacy,
            thumbVideoId: pl.videoIds[0],
            isSystem: false,
            icon: ListVideo,
          })
        )}
      </div>
    </div>
  );
}
