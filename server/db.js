import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DB_PATH = path.join(__dirname, 'youtube.db');

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS channels (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    handle TEXT UNIQUE NOT NULL,
    verified INTEGER DEFAULT 0,
    subscribers INTEGER DEFAULT 0,
    total_views INTEGER DEFAULT 0,
    joined_date TEXT,
    location TEXT,
    description TEXT,
    avatar TEXT,
    banner TEXT,
    community_posts_json TEXT DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS videos (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    channel_id TEXT NOT NULL,
    category TEXT NOT NULL,
    views INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    published_at TEXT NOT NULL,
    duration INTEGER DEFAULT 0,
    video_url TEXT NOT NULL,
    thumbnail TEXT NOT NULL,
    description TEXT DEFAULT '',
    tags_json TEXT DEFAULT '[]',
    chapters_json TEXT DEFAULT '[]',
    captions_json TEXT DEFAULT '[]',
    quality TEXT DEFAULT '1080p',
    is_live INTEGER DEFAULT 0,
    is_new INTEGER DEFAULT 0,
    is_user_upload INTEGER DEFAULT 0,
    FOREIGN KEY (channel_id) REFERENCES channels(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS comments (
    id TEXT PRIMARY KEY,
    video_id TEXT NOT NULL,
    author TEXT NOT NULL,
    handle TEXT NOT NULL,
    avatar TEXT,
    is_owner INTEGER DEFAULT 0,
    is_pinned INTEGER DEFAULT 0,
    text TEXT NOT NULL,
    published_at TEXT NOT NULL,
    likes INTEGER DEFAULT 0,
    hearted INTEGER DEFAULT 0,
    edited INTEGER DEFAULT 0,
    FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS replies (
    id TEXT PRIMARY KEY,
    comment_id TEXT NOT NULL,
    author TEXT NOT NULL,
    handle TEXT NOT NULL,
    avatar TEXT,
    text TEXT NOT NULL,
    published_at TEXT NOT NULL,
    likes INTEGER DEFAULT 0,
    FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS playlists (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    privacy TEXT DEFAULT 'Private',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS playlist_videos (
    playlist_id TEXT NOT NULL,
    video_id TEXT NOT NULL,
    added_at TEXT NOT NULL,
    PRIMARY KEY (playlist_id, video_id),
    FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE,
    FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS subscriptions (
    user_id TEXT NOT NULL,
    channel_id TEXT NOT NULL,
    bell_enabled INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    PRIMARY KEY (user_id, channel_id),
    FOREIGN KEY (channel_id) REFERENCES channels(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS video_reactions (
    user_id TEXT NOT NULL,
    video_id TEXT NOT NULL,
    reaction TEXT NOT NULL CHECK (reaction IN ('like', 'dislike')),
    PRIMARY KEY (user_id, video_id),
    FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS watch_later (
    user_id TEXT NOT NULL,
    video_id TEXT NOT NULL,
    added_at TEXT NOT NULL,
    PRIMARY KEY (user_id, video_id),
    FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS watch_history (
    user_id TEXT NOT NULL,
    video_id TEXT NOT NULL,
    watched_at TEXT NOT NULL,
    progress REAL DEFAULT 0,
    PRIMARY KEY (user_id, video_id),
    FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS poll_votes (
    user_id TEXT NOT NULL,
    post_id TEXT NOT NULL,
    option_id TEXT NOT NULL,
    PRIMARY KEY (user_id, post_id)
  );

  CREATE INDEX IF NOT EXISTS idx_videos_channel ON videos(channel_id);
  CREATE INDEX IF NOT EXISTS idx_videos_category ON videos(category);
  CREATE INDEX IF NOT EXISTS idx_comments_video ON comments(video_id);
  CREATE INDEX IF NOT EXISTS idx_replies_comment ON replies(comment_id);
  CREATE INDEX IF NOT EXISTS idx_history_user ON watch_history(user_id, watched_at DESC);
`);
