async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

export const api = {
  health: () => request('/api/health'),
  bootstrap: (userId) => request(`/api/bootstrap?userId=${encodeURIComponent(userId)}`),

  async uploadFile(file) {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: form });
    if (!res.ok) throw new Error('File upload failed');
    return res.json();
  },

  createVideo: (payload) =>
    request('/api/videos', { method: 'POST', body: JSON.stringify(payload) }),
  updateVideo: (id, payload) =>
    request(`/api/videos/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteVideo: (id) =>
    request(`/api/videos/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  incrementView: (id) =>
    request(`/api/videos/${encodeURIComponent(id)}/view`, { method: 'POST' }),

  setReaction: (videoId, userId, reaction) =>
    request(`/api/videos/${encodeURIComponent(videoId)}/reaction`, {
      method: 'POST',
      body: JSON.stringify({ userId, reaction }),
    }),

  addComment: (videoId, payload) =>
    request(`/api/videos/${encodeURIComponent(videoId)}/comments`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  editComment: (commentId, text) =>
    request(`/api/comments/${encodeURIComponent(commentId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ text }),
    }),
  deleteComment: (commentId) =>
    request(`/api/comments/${encodeURIComponent(commentId)}`, { method: 'DELETE' }),
  addReply: (commentId, payload) =>
    request(`/api/comments/${encodeURIComponent(commentId)}/replies`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  toggleSubscription: (userId, channelId) =>
    request('/api/subscriptions/toggle', {
      method: 'POST',
      body: JSON.stringify({ userId, channelId }),
    }),
  setBell: (userId, channelId, enabled) =>
    request('/api/subscriptions/bell', {
      method: 'POST',
      body: JSON.stringify({ userId, channelId, enabled }),
    }),

  toggleWatchLater: (userId, videoId) =>
    request('/api/watch-later/toggle', {
      method: 'POST',
      body: JSON.stringify({ userId, videoId }),
    }),

  recordHistory: (userId, videoId, progress) =>
    request('/api/history', {
      method: 'POST',
      body: JSON.stringify({ userId, videoId, progress }),
    }),
  removeHistory: (userId, videoId) =>
    request(`/api/history/${encodeURIComponent(videoId)}?userId=${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    }),
  clearHistory: (userId) =>
    request(`/api/history?userId=${encodeURIComponent(userId)}`, { method: 'DELETE' }),

  createPlaylist: (payload) =>
    request('/api/playlists', { method: 'POST', body: JSON.stringify(payload) }),
  renamePlaylist: (id, name) =>
    request(`/api/playlists/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ name }),
    }),
  deletePlaylist: (id) =>
    request(`/api/playlists/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  togglePlaylistVideo: (id, videoId) =>
    request(`/api/playlists/${encodeURIComponent(id)}/videos`, {
      method: 'POST',
      body: JSON.stringify({ videoId }),
    }),

  votePoll: (postId, userId, optionId) =>
    request(`/api/polls/${encodeURIComponent(postId)}/vote`, {
      method: 'POST',
      body: JSON.stringify({ userId, optionId }),
    }),
};
