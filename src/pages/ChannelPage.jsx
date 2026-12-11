import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Bell,
  BellRing,
  Play,
  ThumbsUp,
  MessageSquare,
  MapPin,
  Calendar,
  TrendingUp,
  Clapperboard,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SHORTS } from '../data/shorts';
import VideoCard from '../components/VideoCard';
import {
  formatDate,
  formatNumber,
  formatSubscribers,
  formatTimeAgo,
  formatViews,
} from '../utils/format';

const TABS = ['Home', 'Videos', 'Shorts', 'Community', 'About'];

export default function ChannelPage() {
  const { handle } = useParams();
  const {
    allVideos,
    getChannelByHandle,
    subscriptions,
    toggleSubscribe,
    bellChannels,
    toggleBell,
    currentUser,
    pollVotes,
    votePoll,
  } = useApp();

  const [activeTab, setActiveTab] = useState('Home');
  const [videoSort, setVideoSort] = useState('latest'); // 'latest' | 'popular' | 'oldest'

  const channel = getChannelByHandle(handle);

  const channelVideos = useMemo(() => {
    if (!channel) return [];
    const list = allVideos.filter((v) => v.channelId === channel.id);
    if (videoSort === 'popular') return [...list].sort((a, b) => b.views - a.views);
    if (videoSort === 'oldest') return [...list].sort((a, b) => new Date(a.publishedAt) - new Date(b.publishedAt));
    return [...list].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  }, [allVideos, channel, videoSort]);

  const channelShorts = useMemo(
    () => (channel ? SHORTS.filter((s) => s.channelId === channel.id) : []),
    [channel]
  );

  if (!channel) {
    return (
      <div className="max-w-xl mx-auto py-24 px-4 text-center">
        <h1 className="text-xl font-bold mb-2">Channel not found</h1>
        <p className="text-sm text-[var(--yt-text-secondary)] mb-5">
          This channel handle doesn’t exist or may have moved.
        </p>
        <Link
          to="/"
          className="inline-flex px-5 py-2.5 rounded-full bg-[var(--yt-chip-active-bg)] text-[var(--yt-chip-active-text)] text-sm font-medium"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const isSubscribed = subscriptions.includes(channel.id);
  const isBellOn = bellChannels.includes(channel.id);
  const isOwnChannel = currentUser.id === channel.id;
  const featuredVideo = channelVideos[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
      {/* Banner */}
      <div className="mt-3 rounded-2xl overflow-hidden aspect-[5/1] min-h-[120px] bg-[var(--yt-surface)]">
        <img src={channel.banner} alt={channel.name} className="w-full h-full object-cover" />
      </div>

      {/* Channel Header */}
      <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <img
          src={channel.avatar}
          alt={channel.name}
          className="w-24 h-24 sm:w-36 sm:h-36 rounded-full object-cover shrink-0 ring-4 ring-[var(--yt-bg)]"
        />

        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <span>{channel.name}</span>
            {channel.verified && <CheckCircle2 className="w-5 h-5 fill-current opacity-80" />}
          </h1>
          <p className="text-sm text-[var(--yt-text-secondary)] mt-1 flex flex-wrap items-center gap-1.5">
            <span className="font-medium text-[var(--yt-text)]">{channel.handle}</span>
            <span>•</span>
            <span>{formatSubscribers(channel.subscribers + (isSubscribed ? 1 : 0))}</span>
            <span>•</span>
            <span>
              {channelVideos.length} {channelVideos.length === 1 ? 'video' : 'videos'}
            </span>
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('About')}
            className="mt-2 text-left text-sm text-[var(--yt-text-secondary)] hover:text-[var(--yt-text)] line-clamp-2 max-w-2xl cursor-pointer"
          >
            {channel.description}
          </button>

          <div className="mt-4 flex items-center gap-2 flex-wrap">
            {isOwnChannel ? (
              <Link
                to="/studio"
                className="h-9 px-4 rounded-full bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] text-sm font-medium inline-flex items-center gap-2 transition-colors"
              >
                <Clapperboard className="w-4 h-4" />
                Manage videos
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => toggleSubscribe(channel.id)}
                  className={`h-9 px-5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                    isSubscribed
                      ? 'bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)]'
                      : 'bg-[var(--yt-chip-active-bg)] text-[var(--yt-chip-active-text)] hover:opacity-90'
                  }`}
                >
                  {isSubscribed ? 'Subscribed' : 'Subscribe'}
                </button>
                {isSubscribed && (
                  <button
                    type="button"
                    onClick={() => toggleBell(channel.id)}
                    className="w-9 h-9 rounded-full bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] flex items-center justify-center cursor-pointer"
                    title="Notifications"
                  >
                    {isBellOn ? <BellRing className="w-4 h-4 text-red-500" /> : <Bell className="w-4 h-4" />}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="mt-6 border-b border-[var(--yt-border)] flex items-center gap-6 overflow-x-auto no-scrollbar">
        {TABS.map((tab) => {
          const active = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-[var(--yt-text)] text-[var(--yt-text)]'
                  : 'border-transparent text-[var(--yt-text-secondary)] hover:text-[var(--yt-text)]'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'Home' && (
          <div className="space-y-8">
            {featuredVideo && (
              <div className="grid grid-cols-1 md:grid-cols-[420px_minmax(0,1fr)] gap-6 pb-8 border-b border-[var(--yt-border)]">
                <Link
                  to={`/watch/${featuredVideo.id}`}
                  className="relative aspect-video rounded-xl overflow-hidden bg-[var(--yt-surface)] group"
                >
                  <img
                    src={featuredVideo.thumbnail}
                    alt={featuredVideo.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-black/75 group-hover:bg-[#FF0000] text-white flex items-center justify-center transition-colors">
                      <Play className="w-6 h-6 fill-white ml-0.5" />
                    </div>
                  </div>
                </Link>
                <div className="flex flex-col justify-center">
                  <span className="text-xs font-semibold uppercase tracking-wider text-red-400 mb-1.5">
                    Featured video
                  </span>
                  <Link
                    to={`/watch/${featuredVideo.id}`}
                    className="text-lg sm:text-xl font-bold leading-snug hover:underline"
                  >
                    {featuredVideo.title}
                  </Link>
                  <p className="text-xs text-[var(--yt-text-secondary)] mt-2">
                    {formatViews(featuredVideo.views)} views • {formatTimeAgo(featuredVideo.publishedAt)}
                  </p>
                  <p className="text-sm text-[var(--yt-text-secondary)] mt-3 line-clamp-3 leading-relaxed">
                    {featuredVideo.description}
                  </p>
                </div>
              </div>
            )}

            <div>
              <h2 className="text-base font-bold mb-4">Uploads</h2>
              {channelVideos.length === 0 ? (
                <p className="text-sm text-[var(--yt-text-secondary)]">No uploads yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-7">
                  {channelVideos.map((v) => (
                    <VideoCard key={v.id} video={v} showChannel={false} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'Videos' && (
          <div>
            <div className="flex items-center gap-2 mb-5">
              {[
                { id: 'latest', label: 'Latest' },
                { id: 'popular', label: 'Popular' },
                { id: 'oldest', label: 'Oldest' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setVideoSort(s.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    videoSort === s.id
                      ? 'bg-[var(--yt-chip-active-bg)] text-[var(--yt-chip-active-text)]'
                      : 'bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {channelVideos.length === 0 ? (
              <p className="text-sm text-[var(--yt-text-secondary)] py-10 text-center">
                This channel hasn’t uploaded any videos yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-7">
                {channelVideos.map((v) => (
                  <VideoCard key={v.id} video={v} showChannel={false} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'Shorts' && (
          <div>
            {channelShorts.length === 0 ? (
              <p className="text-sm text-[var(--yt-text-secondary)] py-10 text-center">
                No Shorts from {channel.name} yet.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {channelShorts.map((short) => (
                  <Link key={short.id} to={`/shorts?v=${short.id}`} className="group block">
                    <div className="aspect-[9/16] rounded-xl overflow-hidden bg-[var(--yt-surface)]">
                      <img
                        src={short.poster}
                        alt={short.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <h3 className="mt-2 text-sm font-medium line-clamp-2">{short.title}</h3>
                    <p className="text-xs text-[var(--yt-text-secondary)] mt-0.5">
                      {formatViews(short.views)} views
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'Community' && (
          <div className="max-w-2xl space-y-5">
            {!channel.communityPosts?.length ? (
              <p className="text-sm text-[var(--yt-text-secondary)] py-10">
                {channel.name} hasn’t shared any community posts yet.
              </p>
            ) : (
              channel.communityPosts.map((post) => {
                const selectedVote = pollVotes[post.id];
                const totalVotes = post.poll
                  ? post.poll.reduce((s, o) => s + o.votes, 0) + (selectedVote ? 1 : 0)
                  : 0;

                return (
                  <div
                    key={post.id}
                    className="rounded-2xl border border-[var(--yt-border)] bg-[var(--yt-bg-elevated)] p-5"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <img src={channel.avatar} alt={channel.name} className="w-9 h-9 rounded-full" />
                      <div>
                        <span className="font-semibold text-sm">{channel.name}</span>
                        <span className="text-xs text-[var(--yt-text-secondary)] ml-2">
                          {formatTimeAgo(post.publishedAt)}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed mb-4">{post.text}</p>

                    {post.poll && (
                      <div className="space-y-2 mb-4">
                        {post.poll.map((opt) => {
                          const isChosen = selectedVote === opt.id;
                          const votes = opt.votes + (isChosen ? 1 : 0);
                          const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;

                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => votePoll(post.id, opt.id)}
                              className={`relative w-full text-left px-4 py-2.5 rounded-xl border overflow-hidden transition-colors cursor-pointer ${
                                isChosen
                                  ? 'border-blue-500 bg-blue-500/10'
                                  : 'border-[var(--yt-border)] hover:bg-[var(--yt-surface)]'
                              }`}
                            >
                              {selectedVote && (
                                <div
                                  className="absolute inset-y-0 left-0 bg-blue-500/20 transition-all duration-300"
                                  style={{ width: `${pct}%` }}
                                />
                              )}
                              <div className="relative flex items-center justify-between text-sm">
                                <span className={isChosen ? 'font-semibold' : ''}>{opt.label}</span>
                                {selectedVote && (
                                  <span className="text-xs font-semibold tabular-nums ml-3">{pct}%</span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                        <p className="text-xs text-[var(--yt-text-secondary)] pt-1">
                          {formatNumber(totalVotes)} votes
                        </p>
                      </div>
                    )}

                    <div className="flex items-center gap-5 text-xs text-[var(--yt-text-secondary)]">
                      <span className="inline-flex items-center gap-1.5">
                        <ThumbsUp className="w-4 h-4" /> {formatViews(post.likes)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MessageSquare className="w-4 h-4" /> {post.commentsCount}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'About' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl">
            <div className="md:col-span-2 space-y-4">
              <h2 className="text-base font-bold">Description</h2>
              <p className="text-sm leading-relaxed text-[var(--yt-text)]/90 whitespace-pre-line">
                {channel.description}
              </p>
            </div>
            <div className="space-y-3 rounded-2xl bg-[var(--yt-bg-elevated)] border border-[var(--yt-border)] p-5 h-fit">
              <h2 className="text-base font-bold mb-2">Channel details</h2>
              <div className="flex items-center gap-3 text-sm text-[var(--yt-text-secondary)]">
                <Calendar className="w-4 h-4 shrink-0" />
                <span>Joined {formatDate(channel.joinedDate)}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-[var(--yt-text-secondary)]">
                <TrendingUp className="w-4 h-4 shrink-0" />
                <span>{formatNumber(channel.totalViews)} views</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-[var(--yt-text-secondary)]">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>{channel.location}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
