import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Upload,
  Users,
  Eye,
  Film,
  ThumbsUp,
  Trash2,
  Pencil,
  ExternalLink,
  Check,
  X,
  BarChart3,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDate, formatNumber, formatViews } from '../utils/format';

const WEEKLY_VIEWS = [
  { day: 'Mon', views: 14200 },
  { day: 'Tue', views: 19800 },
  { day: 'Wed', views: 16400 },
  { day: 'Thu', views: 27900 },
  { day: 'Fri', views: 34200 },
  { day: 'Sat', views: 29500 },
  { day: 'Sun', views: 41600 },
];

export default function StudioPage() {
  const {
    backendOnline,
    currentUser,
    userVideos,
    allVideos,
    getChannelById,
    setUploadModalOpen,
    deleteUserVideo,
    updateUserVideo,
  } = useApp();

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  const myChannel = getChannelById(currentUser.id);
  const myVideos = useMemo(
    () => allVideos.filter((v) => v.channelId === currentUser.id),
    [allVideos, currentUser.id]
  );

  const userVideoIds = new Set(userVideos.map((v) => v.id));
  const totalLikes = myVideos.reduce((s, v) => s + (v.likes || 0), 0);
  const maxBar = Math.max(...WEEKLY_VIEWS.map((d) => d.views));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-16">
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
        <div className="flex items-center gap-3.5">
          <img src={currentUser.avatar} alt={currentUser.name} className="w-12 h-12 rounded-full" />
          <div>
            <h1 className="text-2xl font-bold">Channel dashboard</h1>
            <p className="text-xs text-[var(--yt-text-secondary)] flex items-center gap-2">
              <span>{currentUser.name} ({currentUser.handle})</span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                  backendOnline
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-amber-500/15 text-amber-400'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${backendOnline ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                {backendOnline ? 'SQLite DB connected' : 'Offline localStorage mode'}
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setUploadModalOpen(true)}
          className="h-10 px-5 rounded-full bg-[#FF0000] hover:bg-[#d90000] text-white text-sm font-medium inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer transition-colors"
        >
          <Upload className="w-4 h-4" />
          Upload video
        </button>
      </div>

      {/* KPI Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        {[
          {
            label: 'Current subscribers',
            value: formatNumber(myChannel.subscribers),
            delta: '+1,240 in last 28 days',
            icon: Users,
            color: 'text-blue-400',
          },
          {
            label: 'Channel views',
            value: formatViews(myChannel.totalViews),
            delta: '+18.4% vs previous period',
            icon: Eye,
            color: 'text-emerald-400',
          },
          {
            label: 'Published videos',
            value: String(myVideos.length),
            delta: `${userVideos.length} uploaded this session`,
            icon: Film,
            color: 'text-amber-400',
          },
          {
            label: 'Total video likes',
            value: formatViews(totalLikes),
            delta: '98.2% like-to-dislike ratio',
            icon: ThumbsUp,
            color: 'text-rose-400',
          },
        ].map(({ label, value, delta, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-2xl border border-[var(--yt-border)] bg-[var(--yt-bg-elevated)] p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[var(--yt-text-secondary)]">{label}</span>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <p className="text-2xl font-bold tabular-nums">{value}</p>
            <p className="text-xs text-[var(--yt-text-secondary)] mt-1">{delta}</p>
          </div>
        ))}
      </div>

      {/* 7-Day Views Bar Chart */}
      <div className="rounded-2xl border border-[var(--yt-border)] bg-[var(--yt-bg-elevated)] p-5 mb-8">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-red-500" />
              Last 7 days performance
            </h2>
            <p className="text-xs text-[var(--yt-text-secondary)] mt-0.5">
              183.6K total views across your channel
            </p>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-3 items-end h-40 pt-4">
          {WEEKLY_VIEWS.map((item) => {
            const pct = Math.round((item.views / maxBar) * 100);
            return (
              <div key={item.day} className="flex flex-col items-center gap-2 h-full justify-end group">
                <span className="text-[11px] font-medium text-[var(--yt-text-secondary)] opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                  {formatViews(item.views)}
                </span>
                <div className="w-full max-w-[44px] flex-1 flex items-end">
                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-red-600 to-red-400 group-hover:from-blue-600 group-hover:to-blue-400 transition-all"
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span className="text-xs text-[var(--yt-text-secondary)]">{item.day}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Channel Content Table */}
      <div className="rounded-2xl border border-[var(--yt-border)] bg-[var(--yt-bg-elevated)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--yt-border)] flex items-center justify-between">
          <h2 className="text-base font-bold">Channel content</h2>
          <span className="text-xs text-[var(--yt-text-secondary)]">{myVideos.length} videos</span>
        </div>

        {myVideos.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium mb-2">No videos uploaded yet</p>
            <button
              type="button"
              onClick={() => setUploadModalOpen(true)}
              className="px-4 py-2 rounded-full bg-blue-500 text-white text-xs font-medium cursor-pointer"
            >
              Upload your first video
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-[var(--yt-text-secondary)] border-b border-[var(--yt-border)]">
                <tr>
                  <th className="py-3 px-5 font-medium">Video</th>
                  <th className="py-3 px-4 font-medium">Category</th>
                  <th className="py-3 px-4 font-medium">Date</th>
                  <th className="py-3 px-4 font-medium">Views</th>
                  <th className="py-3 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--yt-border)]">
                {myVideos.map((video) => {
                  const canManage = userVideoIds.has(video.id);
                  const isEditing = editingId === video.id;
                  return (
                    <tr key={video.id} className="hover:bg-[var(--yt-surface)]/40 transition-colors">
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-3 min-w-[260px]">
                          <img
                            src={video.thumbnail}
                            alt={video.title}
                            className="w-24 aspect-video rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            {isEditing ? (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  updateUserVideo(video.id, { title: editTitle.trim() || video.title });
                                  setEditingId(null);
                                }}
                                className="flex items-center gap-1.5"
                              >
                                <input
                                  type="text"
                                  autoFocus
                                  value={editTitle}
                                  onChange={(e) => setEditTitle(e.target.value)}
                                  className="flex-1 px-2 py-1 rounded bg-[var(--yt-bg)] border border-blue-500 text-xs outline-none"
                                />
                                <button type="submit" className="text-green-400 cursor-pointer">
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingId(null)}
                                  className="text-[var(--yt-text-secondary)] cursor-pointer"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </form>
                            ) : (
                              <Link
                                to={`/watch/${video.id}`}
                                className="font-medium text-sm line-clamp-1 hover:underline"
                              >
                                {video.title}
                              </Link>
                            )}
                            <p className="text-xs text-[var(--yt-text-secondary)] line-clamp-1 mt-0.5">
                              {video.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-[var(--yt-text-secondary)] whitespace-nowrap">
                        {video.category}
                      </td>
                      <td className="py-3 px-4 text-xs text-[var(--yt-text-secondary)] whitespace-nowrap">
                        {formatDate(video.publishedAt)}
                      </td>
                      <td className="py-3 px-4 text-xs tabular-nums">{formatNumber(video.views)}</td>
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            to={`/watch/${video.id}`}
                            className="p-1.5 rounded-full hover:bg-[var(--yt-surface)] text-[var(--yt-text-secondary)]"
                            title="Watch video"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                          {canManage && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(video.id);
                                  setEditTitle(video.title);
                                }}
                                className="p-1.5 rounded-full hover:bg-[var(--yt-surface)] text-[var(--yt-text-secondary)] cursor-pointer"
                                title="Edit title"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteUserVideo(video.id)}
                                className="p-1.5 rounded-full hover:bg-[var(--yt-surface)] text-red-400 cursor-pointer"
                                title="Delete video"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
