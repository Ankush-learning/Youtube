import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, DB_PATH } from './db.js';
import { seedDatabaseIfEmpty } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const seeded = seedDatabaseIfEmpty();
if (seeded) {
  console.log(`[SQLite] Seeded fresh database at ${DB_PATH}`);
}

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '') || '.bin';
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 250 * 1024 * 1024 }, // 250 MB
});

function mapChannel(row) {
  return {
    id: row.id,
    name: row.name,
    handle: row.handle,
    verified: Boolean(row.verified),
    subscribers: row.subscribers,
    totalViews: row.total_views,
    joinedDate: row.joined_date,
    location: row.location,
    description: row.description,
    avatar: row.avatar,
    banner: row.banner,
    communityPosts: JSON.parse(row.community_posts_json || '[]'),
  };
}

function mapVideo(row) {
  return {
    id: row.id,
    title: row.title,
    channelId: row.channel_id,
    category: row.category,
    views: row.views,
    likes: row.likes,
    publishedAt: row.published_at,
    duration: row.duration,
    videoUrl: row.video_url,
    thumbnail: row.thumbnail,
    description: row.description,
    tags: JSON.parse(row.tags_json || '[]'),
    chapters: JSON.parse(row.chapters_json || '[]'),
    captions: JSON.parse(row.captions_json || '[]'),
    quality: row.quality,
    isLive: Boolean(row.is_live),
    isNew: Boolean(row.is_new),
    isUserUpload: Boolean(row.is_user_upload),
  };
}

// Health check
app.get('/api/health', (_req, res) => {
  const counts = {
    channels: db.prepare('SELECT COUNT(*) AS c FROM channels').get().c,
    videos: db.prepare('SELECT COUNT(*) AS c FROM videos').get().c,
    comments: db.prepare('SELECT COUNT(*) AS c FROM comments').get().c,
    playlists: db.prepare('SELECT COUNT(*) AS c FROM playlists').get().c,
  };
  res.json({ status: 'ok', database: 'sqlite', path: DB_PATH, counts });
});

// Bootstrap entire user + catalog state from SQLite
app.get('/api/bootstrap', (req, res) => {
  const userId = String(req.query.userId || 'ch-ankush');

  const channels = db.prepare('SELECT * FROM channels').all().map(mapChannel);
  const videos = db
    .prepare('SELECT * FROM videos ORDER BY is_user_upload DESC, published_at DESC')
    .all()
    .map(mapVideo);

  const commentRows = db.prepare('SELECT * FROM comments ORDER BY published_at DESC').all();
  const replyRows = db.prepare('SELECT * FROM replies ORDER BY published_at ASC').all();
  const repliesByComment = {};
  for (const r of replyRows) {
    if (!repliesByComment[r.comment_id]) repliesByComment[r.comment_id] = [];
    repliesByComment[r.comment_id].push({
      id: r.id,
      author: r.author,
      handle: r.handle,
      avatar: r.avatar,
      text: r.text,
      publishedAt: r.published_at,
      likes: r.likes,
    });
  }

  const commentsByVideo = {};
  for (const c of commentRows) {
    if (!commentsByVideo[c.video_id]) commentsByVideo[c.video_id] = [];
    commentsByVideo[c.video_id].push({
      id: c.id,
      author: c.author,
      handle: c.handle,
      avatar: c.avatar,
      isOwner: Boolean(c.is_owner),
      isPinned: Boolean(c.is_pinned),
      text: c.text,
      publishedAt: c.published_at,
      likes: c.likes,
      hearted: Boolean(c.hearted),
      edited: Boolean(c.edited),
      replies: repliesByComment[c.id] || [],
    });
  }

  const playlistRows = db.prepare('SELECT * FROM playlists ORDER BY created_at DESC').all();
  const plVideoRows = db.prepare('SELECT * FROM playlist_videos ORDER BY added_at DESC').all();
  const plMap = {};
  for (const pv of plVideoRows) {
    if (!plMap[pv.playlist_id]) plMap[pv.playlist_id] = [];
    plMap[pv.playlist_id].push(pv.video_id);
  }
  const playlists = playlistRows.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    privacy: p.privacy,
    createdAt: p.created_at,
    videoIds: plMap[p.id] || [],
  }));

  const subRows = db.prepare('SELECT channel_id, bell_enabled FROM subscriptions WHERE user_id = ?').all(userId);
  const subscriptions = subRows.map((s) => s.channel_id);
  const bellChannels = subRows.filter((s) => s.bell_enabled).map((s) => s.channel_id);

  const reactionRows = db.prepare('SELECT video_id, reaction FROM video_reactions WHERE user_id = ?').all(userId);
  const likedVideos = reactionRows.filter((r) => r.reaction === 'like').map((r) => r.video_id);
  const dislikedVideos = reactionRows.filter((r) => r.reaction === 'dislike').map((r) => r.video_id);

  const watchLater = db
    .prepare('SELECT video_id FROM watch_later WHERE user_id = ? ORDER BY added_at DESC')
    .all(userId)
    .map((r) => r.video_id);

  const watchHistory = db
    .prepare('SELECT video_id, watched_at, progress FROM watch_history WHERE user_id = ? ORDER BY watched_at DESC')
    .all(userId)
    .map((r) => ({ videoId: r.video_id, watchedAt: r.watched_at, progress: r.progress }));

  const pollVoteRows = db.prepare('SELECT post_id, option_id FROM poll_votes WHERE user_id = ?').all(userId);
  const pollVotes = Object.fromEntries(pollVoteRows.map((p) => [p.post_id, p.option_id]));

  res.json({
    channels,
    videos,
    commentsByVideo,
    playlists,
    subscriptions,
    bellChannels,
    likedVideos,
    dislikedVideos,
    watchLater,
    watchHistory,
    pollVotes,
  });
});

// Media file upload (video or thumbnail)
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  res.json({
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename,
    size: req.file.size,
  });
});

// Videos CRUD
app.get('/api/videos', (_req, res) => {
  const rows = db.prepare('SELECT * FROM videos ORDER BY is_user_upload DESC, published_at DESC').all();
  res.json(rows.map(mapVideo));
});

app.post('/api/videos', (req, res) => {
  const {
    id = `vid-user-${Date.now()}`,
    title,
    channelId = 'ch-ankush',
    category = 'Programming',
    duration = 180,
    videoUrl,
    thumbnail,
    description = '',
    tags = [],
  } = req.body;

  if (!title || !videoUrl || !thumbnail) {
    return res.status(400).json({ error: 'title, videoUrl, and thumbnail are required' });
  }

  const publishedAt = new Date().toISOString();
  db.prepare(`
    INSERT INTO videos (
      id, title, channel_id, category, views, likes, published_at, duration,
      video_url, thumbnail, description, tags_json, chapters_json, captions_json,
      quality, is_live, is_new, is_user_upload
    ) VALUES (?, ?, ?, ?, 1, 0, ?, ?, ?, ?, ?, ?, '[]', '[]', '1080p', 0, 1, 1)
  `).run(
    id,
    title,
    channelId,
    category,
    publishedAt,
    Number(duration) || 180,
    videoUrl,
    thumbnail,
    description,
    JSON.stringify(tags)
  );

  const created = db.prepare('SELECT * FROM videos WHERE id = ?').get(id);
  res.status(201).json(mapVideo(created));
});

app.patch('/api/videos/:id', (req, res) => {
  const { title, description, category } = req.body;
  const existing = db.prepare('SELECT * FROM videos WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Video not found' });

  db.prepare('UPDATE videos SET title = ?, description = ?, category = ? WHERE id = ?').run(
    title ?? existing.title,
    description ?? existing.description,
    category ?? existing.category,
    req.params.id
  );
  const updated = db.prepare('SELECT * FROM videos WHERE id = ?').get(req.params.id);
  res.json(mapVideo(updated));
});

app.delete('/api/videos/:id', (req, res) => {
  db.prepare('DELETE FROM videos WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

app.post('/api/videos/:id/view', (req, res) => {
  db.prepare('UPDATE videos SET views = views + 1 WHERE id = ?').run(req.params.id);
  const row = db.prepare('SELECT views FROM videos WHERE id = ?').get(req.params.id);
  res.json({ views: row?.views || 0 });
});

// Reactions (like / dislike)
app.post('/api/videos/:id/reaction', (req, res) => {
  const { userId = 'ch-ankush', reaction } = req.body;
  if (!reaction) {
    db.prepare('DELETE FROM video_reactions WHERE user_id = ? AND video_id = ?').run(userId, req.params.id);
  } else {
    db.prepare(`
      INSERT INTO video_reactions (user_id, video_id, reaction) VALUES (?, ?, ?)
      ON CONFLICT(user_id, video_id) DO UPDATE SET reaction = excluded.reaction
    `).run(userId, req.params.id, reaction);
  }
  res.json({ ok: true });
});

// Comments & Replies
app.post('/api/videos/:id/comments', (req, res) => {
  const {
    id = `c-${Date.now()}`,
    author,
    handle,
    avatar = '',
    text,
    isOwner = true,
  } = req.body;
  if (!text?.trim()) return res.status(400).json({ error: 'Comment text required' });
  const publishedAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO comments (id, video_id, author, handle, avatar, is_owner, is_pinned, text, published_at, likes, hearted, edited)
    VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, 0, 0, 0)
  `).run(id, req.params.id, author, handle, avatar, isOwner ? 1 : 0, text.trim(), publishedAt);

  res.status(201).json({
    id,
    author,
    handle,
    avatar,
    isOwner: Boolean(isOwner),
    isPinned: false,
    text: text.trim(),
    publishedAt,
    likes: 0,
    hearted: false,
    edited: false,
    replies: [],
  });
});

app.patch('/api/comments/:id', (req, res) => {
  const { text } = req.body;
  if (!text?.trim()) return res.status(400).json({ error: 'Comment text required' });
  db.prepare('UPDATE comments SET text = ?, edited = 1 WHERE id = ?').run(text.trim(), req.params.id);
  res.json({ ok: true });
});

app.delete('/api/comments/:id', (req, res) => {
  db.prepare('DELETE FROM comments WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

app.post('/api/comments/:id/replies', (req, res) => {
  const { id = `r-${Date.now()}`, author, handle, avatar = '', text } = req.body;
  if (!text?.trim()) return res.status(400).json({ error: 'Reply text required' });
  const publishedAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO replies (id, comment_id, author, handle, avatar, text, published_at, likes)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0)
  `).run(id, req.params.id, author, handle, avatar, text.trim(), publishedAt);

  res.status(201).json({ id, author, handle, avatar, text: text.trim(), publishedAt, likes: 0 });
});

// Subscriptions & Bell
app.post('/api/subscriptions/toggle', (req, res) => {
  const { userId = 'ch-ankush', channelId } = req.body;
  const existing = db
    .prepare('SELECT 1 FROM subscriptions WHERE user_id = ? AND channel_id = ?')
    .get(userId, channelId);
  if (existing) {
    db.prepare('DELETE FROM subscriptions WHERE user_id = ? AND channel_id = ?').run(userId, channelId);
    res.json({ subscribed: false });
  } else {
    db.prepare('INSERT INTO subscriptions (user_id, channel_id, bell_enabled, created_at) VALUES (?, ?, 0, ?)').run(
      userId,
      channelId,
      new Date().toISOString()
    );
    res.json({ subscribed: true });
  }
});

app.post('/api/subscriptions/bell', (req, res) => {
  const { userId = 'ch-ankush', channelId, enabled } = req.body;
  db.prepare('UPDATE subscriptions SET bell_enabled = ? WHERE user_id = ? AND channel_id = ?').run(
    enabled ? 1 : 0,
    userId,
    channelId
  );
  res.json({ bellEnabled: Boolean(enabled) });
});

// Watch Later
app.post('/api/watch-later/toggle', (req, res) => {
  const { userId = 'ch-ankush', videoId } = req.body;
  const existing = db
    .prepare('SELECT 1 FROM watch_later WHERE user_id = ? AND video_id = ?')
    .get(userId, videoId);
  if (existing) {
    db.prepare('DELETE FROM watch_later WHERE user_id = ? AND video_id = ?').run(userId, videoId);
    res.json({ saved: false });
  } else {
    db.prepare('INSERT INTO watch_later (user_id, video_id, added_at) VALUES (?, ?, ?)').run(
      userId,
      videoId,
      new Date().toISOString()
    );
    res.json({ saved: true });
  }
});

// Watch History
app.post('/api/history', (req, res) => {
  const { userId = 'ch-ankush', videoId, progress = 0.05 } = req.body;
  db.prepare(`
    INSERT INTO watch_history (user_id, video_id, watched_at, progress) VALUES (?, ?, ?, ?)
    ON CONFLICT(user_id, video_id) DO UPDATE SET
      watched_at = excluded.watched_at,
      progress = MAX(watch_history.progress, excluded.progress)
  `).run(userId, videoId, new Date().toISOString(), progress);
  res.json({ ok: true });
});

app.delete('/api/history/:videoId', (req, res) => {
  const userId = String(req.query.userId || 'ch-ankush');
  db.prepare('DELETE FROM watch_history WHERE user_id = ? AND video_id = ?').run(userId, req.params.videoId);
  res.json({ deleted: true });
});

app.delete('/api/history', (req, res) => {
  const userId = String(req.query.userId || 'ch-ankush');
  db.prepare('DELETE FROM watch_history WHERE user_id = ?').run(userId);
  res.json({ cleared: true });
});

// Playlists
app.post('/api/playlists', (req, res) => {
  const { id = `pl-${Date.now()}`, name, description = '', privacy = 'Private', initialVideoId = null } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Playlist name required' });
  const createdAt = new Date().toISOString();
  db.prepare('INSERT INTO playlists (id, name, description, privacy, created_at) VALUES (?, ?, ?, ?, ?)').run(
    id,
    name.trim(),
    description,
    privacy,
    createdAt
  );
  if (initialVideoId) {
    db.prepare('INSERT OR IGNORE INTO playlist_videos (playlist_id, video_id, added_at) VALUES (?, ?, ?)').run(
      id,
      initialVideoId,
      createdAt
    );
  }
  res.status(201).json({
    id,
    name: name.trim(),
    description,
    privacy,
    createdAt,
    videoIds: initialVideoId ? [initialVideoId] : [],
  });
});

app.patch('/api/playlists/:id', (req, res) => {
  const { name } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Name required' });
  db.prepare('UPDATE playlists SET name = ? WHERE id = ?').run(name.trim(), req.params.id);
  res.json({ ok: true });
});

app.delete('/api/playlists/:id', (req, res) => {
  db.prepare('DELETE FROM playlists WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

app.post('/api/playlists/:id/videos', (req, res) => {
  const { videoId } = req.body;
  const existing = db
    .prepare('SELECT 1 FROM playlist_videos WHERE playlist_id = ? AND video_id = ?')
    .get(req.params.id, videoId);
  if (existing) {
    db.prepare('DELETE FROM playlist_videos WHERE playlist_id = ? AND video_id = ?').run(req.params.id, videoId);
    res.json({ saved: false });
  } else {
    db.prepare('INSERT INTO playlist_videos (playlist_id, video_id, added_at) VALUES (?, ?, ?)').run(
      req.params.id,
      videoId,
      new Date().toISOString()
    );
    res.json({ saved: true });
  }
});

// Community Poll Votes
app.post('/api/polls/:postId/vote', (req, res) => {
  const { userId = 'ch-ankush', optionId } = req.body;
  db.prepare(`
    INSERT INTO poll_votes (user_id, post_id, option_id) VALUES (?, ?, ?)
    ON CONFLICT(user_id, post_id) DO UPDATE SET option_id = excluded.option_id
  `).run(userId, req.params.postId, optionId);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`[API] YouTube Clone backend running at http://localhost:${PORT}`);
  console.log(`[SQLite] Database file: ${DB_PATH}`);
});
