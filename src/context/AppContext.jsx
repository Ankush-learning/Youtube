import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { INITIAL_VIDEOS } from '../data/videos';
import { CHANNELS, CHANNEL_MAP } from '../data/channels';
import { INITIAL_COMMENTS } from '../data/comments';
import { createAvatarDataUri } from '../utils/artwork';
import { api } from '../api/client';

const AppContext = createContext(null);

const DEMO_ACCOUNTS = [
  {
    id: 'ch-ankush',
    name: 'Ankush Learning',
    handle: '@ankush_learning',
    email: 'ankush@youtube-clone.dev',
    avatar: createAvatarDataUri('AL', '#ef4444', '#b91c1c'),
  },
  {
    id: 'ch-devcraft',
    name: 'DevCraft Studio',
    handle: '@devcraft',
    email: 'studio@devcraft.dev',
    avatar: createAvatarDataUri('DC', '#2563eb', '#1d4ed8'),
  },
];

const INITIAL_PLAYLISTS = [
  {
    id: 'pl-fullstack',
    name: 'Full-Stack Essentials',
    description: 'Architecture, React 19, Git workflows, and modern CSS.',
    privacy: 'Public',
    videoIds: ['vid-react-architecture', 'vid-git-workflow', 'vid-tailwind-v4'],
    createdAt: '2026-12-01T10:00:00Z',
  },
  {
    id: 'pl-weekend',
    name: 'Weekend Watchlist',
    description: 'Documentaries, science deep-dives, and 4K travel ambience.',
    privacy: 'Private',
    videoIds: ['vid-black-holes', 'vid-kyoto-rain', 'vid-cinema-color'],
    createdAt: '2026-12-05T18:30:00Z',
  },
];

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    channelId: 'ch-devcraft',
    videoId: 'vid-react-architecture',
    text: 'DevCraft Studio uploaded: Building a Production YouTube Clone in React 19 & Tailwind CSS',
    time: '2 hours ago',
    read: false,
  },
  {
    id: 'notif-2',
    channelId: 'ch-aifrontiers',
    videoId: 'vid-llm-agents',
    text: 'AI Frontiers uploaded: How Autonomous Coding Agents Actually Work Under the Hood',
    time: '1 day ago',
    read: false,
  },
  {
    id: 'notif-3',
    channelId: 'ch-synthwave',
    videoId: 'vid-lofi-radio',
    text: 'SynthWave Lab is live now: Midnight Synthwave & Deep Focus Beats',
    time: '3 days ago',
    read: true,
  },
];

export function AppProvider({ children }) {
  const [theme, setTheme] = useLocalStorage('yt_theme', 'dark');
  const [sidebarOpen, setSidebarOpen] = useLocalStorage('yt_sidebar_open', true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [accountIndex, setAccountIndex] = useLocalStorage('yt_account_idx', 0);
  const currentUser = DEMO_ACCOUNTS[accountIndex] || DEMO_ACCOUNTS[0];

  const [backendOnline, setBackendOnline] = useState(false);
  const [channelsState, setChannelsState] = useState(CHANNELS);
  const [dbVideos, setDbVideos] = useState(INITIAL_VIDEOS);
  const [userVideos, setUserVideos] = useLocalStorage('yt_user_videos', []);
  const [likedVideos, setLikedVideos] = useLocalStorage('yt_liked_videos', ['vid-react-architecture']);
  const [dislikedVideos, setDislikedVideos] = useLocalStorage('yt_disliked_videos', []);
  const [likedShorts, setLikedShorts] = useLocalStorage('yt_liked_shorts', []);
  const [dislikedShorts, setDislikedShorts] = useLocalStorage('yt_disliked_shorts', []);
  const [subscriptions, setSubscriptions] = useLocalStorage('yt_subscriptions', [
    'ch-devcraft',
    'ch-aifrontiers',
    'ch-techpulse',
    'ch-synthwave',
  ]);
  const [bellChannels, setBellChannels] = useLocalStorage('yt_bell_channels', ['ch-devcraft']);
  const [watchHistory, setWatchHistory] = useLocalStorage('yt_watch_history', [
    { videoId: 'vid-react-architecture', watchedAt: '2026-12-11T16:30:00Z', progress: 0.42 },
    { videoId: 'vid-llm-agents', watchedAt: '2026-12-10T21:15:00Z', progress: 0.85 },
    { videoId: 'vid-m5-review', watchedAt: '2026-12-09T14:20:00Z', progress: 0.61 },
  ]);
  const [historyPaused, setHistoryPaused] = useLocalStorage('yt_history_paused', false);
  const [watchLater, setWatchLater] = useLocalStorage('yt_watch_later', [
    'vid-black-holes',
    'vid-design-systems',
  ]);
  const [playlists, setPlaylists] = useLocalStorage('yt_playlists', INITIAL_PLAYLISTS);
  const [commentsByVideo, setCommentsByVideo] = useLocalStorage('yt_comments', INITIAL_COMMENTS);
  const [searchHistory, setSearchHistory] = useLocalStorage('yt_search_history', [
    'react 19 architecture',
    'autonomous coding agents',
    'tailwind v4 tutorial',
    'synthwave coding beats',
  ]);
  const [hiddenVideos, setHiddenVideos] = useLocalStorage('yt_hidden_videos', []);
  const [notifications, setNotifications] = useLocalStorage('yt_notifications', INITIAL_NOTIFICATIONS);
  const [autoplay, setAutoplay] = useLocalStorage('yt_autoplay', true);
  const [pollVotes, setPollVotes] = useLocalStorage('yt_poll_votes', {});

  const [miniPlayer, setMiniPlayer] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [playlistModalVideoId, setPlaylistModalVideoId] = useState(null);
  const [shareModalVideoId, setShareModalVideoId] = useState(null);

  // Hydrate from Express + SQLite backend on mount / account switch
  useEffect(() => {
    let active = true;
    api
      .bootstrap(currentUser.id)
      .then((data) => {
        if (!active) return;
        setBackendOnline(true);
        if (data.channels?.length) setChannelsState(data.channels);
        if (data.videos?.length) {
          setDbVideos(data.videos);
          setUserVideos(data.videos.filter((v) => v.isUserUpload));
        }
        if (data.commentsByVideo) setCommentsByVideo(data.commentsByVideo);
        if (data.playlists) setPlaylists(data.playlists);
        if (data.subscriptions) setSubscriptions(data.subscriptions);
        if (data.bellChannels) setBellChannels(data.bellChannels);
        if (data.likedVideos) setLikedVideos(data.likedVideos);
        if (data.dislikedVideos) setDislikedVideos(data.dislikedVideos);
        if (data.watchLater) setWatchLater(data.watchLater);
        if (data.watchHistory) setWatchHistory(data.watchHistory);
        if (data.pollVotes) setPollVotes(data.pollVotes);
      })
      .catch(() => {
        if (active) setBackendOnline(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser.id]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, [setTheme]);

  const switchAccount = useCallback(() => {
    setAccountIndex((prev) => (prev + 1) % DEMO_ACCOUNTS.length);
    addToast('Switched active account');
  }, [setAccountIndex, addToast]);

  const channelMap = useMemo(
    () => Object.fromEntries(channelsState.map((c) => [c.id, c])),
    [channelsState]
  );

  const allVideos = useMemo(() => {
    if (backendOnline) return dbVideos;
    return [...userVideos, ...INITIAL_VIDEOS];
  }, [backendOnline, dbVideos, userVideos]);

  const visibleVideos = useMemo(
    () => allVideos.filter((v) => !hiddenVideos.includes(v.id)),
    [allVideos, hiddenVideos]
  );

  const getVideoById = useCallback(
    (id) => allVideos.find((v) => v.id === id) || null,
    [allVideos]
  );

  const getChannelById = useCallback(
    (id) => channelMap[id] || CHANNEL_MAP[id] || channelsState[0],
    [channelMap, channelsState]
  );

  const getChannelByHandle = useCallback(
    (handle) => {
      const normalized = handle?.startsWith('@')
        ? handle.toLowerCase()
        : `@${(handle || '').toLowerCase()}`;
      return (
        channelsState.find((c) => c.handle.toLowerCase() === normalized || c.id === handle) || null
      );
    },
    [channelsState]
  );

  const toggleLikeVideo = useCallback(
    (videoId) => {
      const alreadyLiked = likedVideos.includes(videoId);
      if (alreadyLiked) {
        setLikedVideos((prev) => prev.filter((id) => id !== videoId));
        addToast('Removed from Liked videos');
        api.setReaction(videoId, currentUser.id, null).catch(() => {});
      } else {
        setLikedVideos((prev) => [videoId, ...prev.filter((id) => id !== videoId)]);
        setDislikedVideos((prev) => prev.filter((id) => id !== videoId));
        addToast('Added to Liked videos');
        api.setReaction(videoId, currentUser.id, 'like').catch(() => {});
      }
    },
    [likedVideos, setLikedVideos, setDislikedVideos, addToast, currentUser.id]
  );

  const toggleDislikeVideo = useCallback(
    (videoId) => {
      const alreadyDisliked = dislikedVideos.includes(videoId);
      if (alreadyDisliked) {
        setDislikedVideos((prev) => prev.filter((id) => id !== videoId));
        api.setReaction(videoId, currentUser.id, null).catch(() => {});
      } else {
        setDislikedVideos((prev) => [videoId, ...prev.filter((id) => id !== videoId)]);
        setLikedVideos((prev) => prev.filter((id) => id !== videoId));
        addToast('Feedback recorded');
        api.setReaction(videoId, currentUser.id, 'dislike').catch(() => {});
      }
    },
    [dislikedVideos, setDislikedVideos, setLikedVideos, addToast, currentUser.id]
  );

  const toggleLikeShort = useCallback(
    (shortId) => {
      setLikedShorts((prev) =>
        prev.includes(shortId) ? prev.filter((id) => id !== shortId) : [shortId, ...prev]
      );
      setDislikedShorts((prev) => prev.filter((id) => id !== shortId));
    },
    [setLikedShorts, setDislikedShorts]
  );

  const toggleDislikeShort = useCallback(
    (shortId) => {
      setDislikedShorts((prev) =>
        prev.includes(shortId) ? prev.filter((id) => id !== shortId) : [shortId, ...prev]
      );
      setLikedShorts((prev) => prev.filter((id) => id !== shortId));
    },
    [setDislikedShorts, setLikedShorts]
  );

  const toggleSubscribe = useCallback(
    (channelId) => {
      const ch = channelMap[channelId] || CHANNEL_MAP[channelId];
      const isSub = subscriptions.includes(channelId);
      if (isSub) {
        setSubscriptions((prev) => prev.filter((id) => id !== channelId));
        setBellChannels((prev) => prev.filter((id) => id !== channelId));
        addToast(`Unsubscribed from ${ch?.name || 'channel'}`);
      } else {
        setSubscriptions((prev) => [channelId, ...prev]);
        addToast(`Subscribed to ${ch?.name || 'channel'}`);
      }
      api.toggleSubscription(currentUser.id, channelId).catch(() => {});
    },
    [channelMap, subscriptions, setSubscriptions, setBellChannels, addToast, currentUser.id]
  );

  const toggleBell = useCallback(
    (channelId) => {
      const enabled = bellChannels.includes(channelId);
      setBellChannels((prev) =>
        enabled ? prev.filter((id) => id !== channelId) : [...prev, channelId]
      );
      addToast(enabled ? 'Notifications muted' : 'All notifications enabled');
      api.setBell(currentUser.id, channelId, !enabled).catch(() => {});
    },
    [bellChannels, setBellChannels, addToast, currentUser.id]
  );

  const recordWatchHistory = useCallback(
    (videoId, progress = 0.05) => {
      if (historyPaused || !videoId) return;
      setWatchHistory((prev) => {
        const existing = prev.find((h) => h.videoId === videoId);
        const nextProgress = existing ? Math.max(existing.progress || 0, progress) : progress;
        const filtered = prev.filter((h) => h.videoId !== videoId);
        return [{ videoId, watchedAt: new Date().toISOString(), progress: nextProgress }, ...filtered].slice(
          0,
          100
        );
      });
      api.recordHistory(currentUser.id, videoId, progress).catch(() => {});
    },
    [historyPaused, setWatchHistory, currentUser.id]
  );

  const removeHistoryItem = useCallback(
    (videoId) => {
      setWatchHistory((prev) => prev.filter((h) => h.videoId !== videoId));
      addToast('Removed from watch history');
      api.removeHistory(currentUser.id, videoId).catch(() => {});
    },
    [setWatchHistory, addToast, currentUser.id]
  );

  const clearWatchHistory = useCallback(() => {
    setWatchHistory([]);
    addToast('Watch history cleared');
    api.clearHistory(currentUser.id).catch(() => {});
  }, [setWatchHistory, addToast, currentUser.id]);

  const toggleWatchLater = useCallback(
    (videoId) => {
      const exists = watchLater.includes(videoId);
      if (exists) {
        setWatchLater((prev) => prev.filter((id) => id !== videoId));
        addToast('Removed from Watch Later');
      } else {
        setWatchLater((prev) => [videoId, ...prev]);
        addToast('Saved to Watch Later');
      }
      api.toggleWatchLater(currentUser.id, videoId).catch(() => {});
    },
    [watchLater, setWatchLater, addToast, currentUser.id]
  );

  const createPlaylist = useCallback(
    (name, privacy = 'Private', initialVideoId = null) => {
      const trimmed = name.trim();
      if (!trimmed) return null;
      const newPlaylist = {
        id: `pl-${Date.now()}`,
        name: trimmed,
        description: '',
        privacy,
        videoIds: initialVideoId ? [initialVideoId] : [],
        createdAt: new Date().toISOString(),
      };
      setPlaylists((prev) => [newPlaylist, ...prev]);
      addToast(`Created playlist "${trimmed}"`);
      api.createPlaylist({ ...newPlaylist, initialVideoId }).catch(() => {});
      return newPlaylist;
    },
    [setPlaylists, addToast]
  );

  const toggleVideoInPlaylist = useCallback(
    (playlistId, videoId) => {
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          const exists = pl.videoIds.includes(videoId);
          addToast(exists ? `Removed from "${pl.name}"` : `Saved to "${pl.name}"`);
          return {
            ...pl,
            videoIds: exists
              ? pl.videoIds.filter((id) => id !== videoId)
              : [videoId, ...pl.videoIds],
          };
        })
      );
      api.togglePlaylistVideo(playlistId, videoId).catch(() => {});
    },
    [setPlaylists, addToast]
  );

  const deletePlaylist = useCallback(
    (playlistId) => {
      setPlaylists((prev) => prev.filter((pl) => pl.id !== playlistId));
      addToast('Playlist deleted');
      api.deletePlaylist(playlistId).catch(() => {});
    },
    [setPlaylists, addToast]
  );

  const renamePlaylist = useCallback(
    (playlistId, newName) => {
      const trimmed = newName.trim();
      if (!trimmed) return;
      setPlaylists((prev) =>
        prev.map((pl) => (pl.id === playlistId ? { ...pl, name: trimmed } : pl))
      );
      addToast('Playlist renamed');
      api.renamePlaylist(playlistId, trimmed).catch(() => {});
    },
    [setPlaylists, addToast]
  );

  const addSearchTerm = useCallback(
    (term) => {
      const trimmed = term.trim();
      if (!trimmed) return;
      setSearchHistory((prev) =>
        [trimmed, ...prev.filter((t) => t.toLowerCase() !== trimmed.toLowerCase())].slice(0, 12)
      );
    },
    [setSearchHistory]
  );

  const removeSearchTerm = useCallback(
    (term) => {
      setSearchHistory((prev) => prev.filter((t) => t !== term));
    },
    [setSearchHistory]
  );

  const hideVideo = useCallback(
    (videoId) => {
      setHiddenVideos((prev) => (prev.includes(videoId) ? prev : [...prev, videoId]));
      addToast('Video hidden from feed');
    },
    [setHiddenVideos, addToast]
  );

  const addComment = useCallback(
    (videoId, text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const newComment = {
        id: `c-${Date.now()}`,
        author: currentUser.name,
        handle: currentUser.handle,
        avatar: currentUser.avatar,
        isOwner: true,
        isPinned: false,
        text: trimmed,
        publishedAt: new Date().toISOString(),
        likes: 0,
        hearted: false,
        replies: [],
      };
      setCommentsByVideo((prev) => ({
        ...prev,
        [videoId]: [newComment, ...(prev[videoId] || [])],
      }));
      addToast('Comment posted');
      api.addComment(videoId, newComment).catch(() => {});
    },
    [currentUser, setCommentsByVideo, addToast]
  );

  const addReply = useCallback(
    (videoId, commentId, text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const newReply = {
        id: `r-${Date.now()}`,
        author: currentUser.name,
        handle: currentUser.handle,
        avatar: currentUser.avatar,
        text: trimmed,
        publishedAt: new Date().toISOString(),
        likes: 0,
      };
      setCommentsByVideo((prev) => ({
        ...prev,
        [videoId]: (prev[videoId] || []).map((c) =>
          c.id === commentId ? { ...c, replies: [...(c.replies || []), newReply] } : c
        ),
      }));
      addToast('Reply posted');
      api.addReply(commentId, newReply).catch(() => {});
    },
    [currentUser, setCommentsByVideo, addToast]
  );

  const deleteComment = useCallback(
    (videoId, commentId) => {
      setCommentsByVideo((prev) => ({
        ...prev,
        [videoId]: (prev[videoId] || []).filter((c) => c.id !== commentId),
      }));
      addToast('Comment deleted');
      api.deleteComment(commentId).catch(() => {});
    },
    [setCommentsByVideo, addToast]
  );

  const editComment = useCallback(
    (videoId, commentId, newText) => {
      const trimmed = newText.trim();
      if (!trimmed) return;
      setCommentsByVideo((prev) => ({
        ...prev,
        [videoId]: (prev[videoId] || []).map((c) =>
          c.id === commentId ? { ...c, text: trimmed, edited: true } : c
        ),
      }));
      addToast('Comment updated');
      api.editComment(commentId, trimmed).catch(() => {});
    },
    [setCommentsByVideo, addToast]
  );

  const uploadVideo = useCallback(
    (videoPayload) => {
      const newVideo = {
        id: `vid-user-${Date.now()}`,
        channelId: currentUser.id,
        views: 1,
        likes: 0,
        publishedAt: new Date().toISOString(),
        quality: '1080p',
        isNew: true,
        isUserUpload: true,
        chapters: [],
        captions: [],
        ...videoPayload,
      };
      setUserVideos((prev) => [newVideo, ...prev]);
      setDbVideos((prev) => [newVideo, ...prev]);
      addToast(`Published "${newVideo.title}"`, 'success');
      api.createVideo(newVideo).catch(() => {});
      return newVideo;
    },
    [currentUser, setUserVideos, addToast]
  );

  const deleteUserVideo = useCallback(
    (videoId) => {
      setUserVideos((prev) => prev.filter((v) => v.id !== videoId));
      setDbVideos((prev) => prev.filter((v) => v.id !== videoId));
      addToast('Video deleted from Studio');
      api.deleteVideo(videoId).catch(() => {});
    },
    [setUserVideos, addToast]
  );

  const updateUserVideo = useCallback(
    (videoId, updates) => {
      setUserVideos((prev) => prev.map((v) => (v.id === videoId ? { ...v, ...updates } : v)));
      setDbVideos((prev) => prev.map((v) => (v.id === videoId ? { ...v, ...updates } : v)));
      addToast('Video details saved');
      api.updateVideo(videoId, updates).catch(() => {});
    },
    [setUserVideos, addToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, [setNotifications]);

  const votePoll = useCallback(
    (postId, optionId) => {
      setPollVotes((prev) => ({ ...prev, [postId]: optionId }));
      addToast('Vote recorded');
      api.votePoll(postId, currentUser.id, optionId).catch(() => {});
    },
    [setPollVotes, addToast, currentUser.id]
  );

  const value = {
    backendOnline,
    theme,
    toggleTheme,
    sidebarOpen,
    setSidebarOpen,
    mobileMenuOpen,
    setMobileMenuOpen,
    currentUser,
    accounts: DEMO_ACCOUNTS,
    switchAccount,
    channels: channelsState,
    allVideos,
    visibleVideos,
    userVideos,
    getVideoById,
    getChannelById,
    getChannelByHandle,
    likedVideos,
    dislikedVideos,
    toggleLikeVideo,
    toggleDislikeVideo,
    likedShorts,
    dislikedShorts,
    toggleLikeShort,
    toggleDislikeShort,
    subscriptions,
    toggleSubscribe,
    bellChannels,
    toggleBell,
    watchHistory,
    historyPaused,
    setHistoryPaused,
    recordWatchHistory,
    removeHistoryItem,
    clearWatchHistory,
    watchLater,
    toggleWatchLater,
    playlists,
    createPlaylist,
    toggleVideoInPlaylist,
    deletePlaylist,
    renamePlaylist,
    commentsByVideo,
    addComment,
    addReply,
    deleteComment,
    editComment,
    searchHistory,
    addSearchTerm,
    removeSearchTerm,
    hideVideo,
    notifications,
    markAllNotificationsRead,
    autoplay,
    setAutoplay,
    miniPlayer,
    setMiniPlayer,
    toasts,
    addToast,
    dismissToast,
    uploadModalOpen,
    setUploadModalOpen,
    shortcutsModalOpen,
    setShortcutsModalOpen,
    playlistModalVideoId,
    setPlaylistModalVideoId,
    shareModalVideoId,
    setShareModalVideoId,
    uploadVideo,
    deleteUserVideo,
    updateUserVideo,
    pollVotes,
    votePoll,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
