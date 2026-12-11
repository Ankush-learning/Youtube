import { db } from './db.js';
import { CHANNELS } from '../src/data/channels.js';
import { INITIAL_VIDEOS } from '../src/data/videos.js';
import { INITIAL_COMMENTS } from '../src/data/comments.js';

export function seedDatabaseIfEmpty() {
  const row = db.prepare('SELECT COUNT(*) AS count FROM channels').get();
  if (row.count > 0) return false;

  const insertChannel = db.prepare(`
    INSERT INTO channels (
      id, name, handle, verified, subscribers, total_views,
      joined_date, location, description, avatar, banner, community_posts_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const ch of CHANNELS) {
    insertChannel.run(
      ch.id,
      ch.name,
      ch.handle,
      ch.verified ? 1 : 0,
      ch.subscribers,
      ch.totalViews,
      ch.joinedDate,
      ch.location,
      ch.description,
      ch.avatar,
      ch.banner,
      JSON.stringify(ch.communityPosts || [])
    );
  }

  const insertVideo = db.prepare(`
    INSERT INTO videos (
      id, title, channel_id, category, views, likes, published_at, duration,
      video_url, thumbnail, description, tags_json, chapters_json, captions_json,
      quality, is_live, is_new, is_user_upload
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const v of INITIAL_VIDEOS) {
    insertVideo.run(
      v.id,
      v.title,
      v.channelId,
      v.category,
      v.views,
      v.likes,
      v.publishedAt,
      v.duration,
      v.videoUrl,
      v.thumbnail,
      v.description || '',
      JSON.stringify(v.tags || []),
      JSON.stringify(v.chapters || []),
      JSON.stringify(v.captions || []),
      v.quality || '1080p',
      v.isLive ? 1 : 0,
      v.isNew ? 1 : 0,
      0
    );
  }

  const insertComment = db.prepare(`
    INSERT INTO comments (
      id, video_id, author, handle, avatar, is_owner, is_pinned,
      text, published_at, likes, hearted, edited
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertReply = db.prepare(`
    INSERT INTO replies (id, comment_id, author, handle, avatar, text, published_at, likes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const [videoId, comments] of Object.entries(INITIAL_COMMENTS)) {
    for (const c of comments) {
      insertComment.run(
        c.id,
        videoId,
        c.author,
        c.handle,
        c.avatar || '',
        c.isOwner ? 1 : 0,
        c.isPinned ? 1 : 0,
        c.text,
        c.publishedAt,
        c.likes || 0,
        c.hearted ? 1 : 0,
        0
      );
      for (const r of c.replies || []) {
        insertReply.run(
          r.id,
          c.id,
          r.author,
          r.handle,
          r.avatar || '',
          r.text,
          r.publishedAt,
          r.likes || 0
        );
      }
    }
  }

  // Seed default playlists
  const insertPlaylist = db.prepare(
    'INSERT INTO playlists (id, name, description, privacy, created_at) VALUES (?, ?, ?, ?, ?)'
  );
  const insertPlVideo = db.prepare(
    'INSERT INTO playlist_videos (playlist_id, video_id, added_at) VALUES (?, ?, ?)'
  );

  const defaultPlaylists = [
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

  for (const pl of defaultPlaylists) {
    insertPlaylist.run(pl.id, pl.name, pl.description, pl.privacy, pl.createdAt);
    for (const vid of pl.videoIds) {
      insertPlVideo.run(pl.id, vid, pl.createdAt);
    }
  }

  // Seed default user interactions for ch-ankush
  const defaultUser = 'ch-ankush';
  const now = new Date().toISOString();

  const insertSub = db.prepare(
    'INSERT INTO subscriptions (user_id, channel_id, bell_enabled, created_at) VALUES (?, ?, ?, ?)'
  );
  for (const [chId, bell] of [
    ['ch-devcraft', 1],
    ['ch-aifrontiers', 0],
    ['ch-techpulse', 0],
    ['ch-synthwave', 0],
  ]) {
    insertSub.run(defaultUser, chId, bell, now);
  }

  db.prepare('INSERT INTO video_reactions (user_id, video_id, reaction) VALUES (?, ?, ?)').run(
    defaultUser,
    'vid-react-architecture',
    'like'
  );

  const insertWL = db.prepare('INSERT INTO watch_later (user_id, video_id, added_at) VALUES (?, ?, ?)');
  insertWL.run(defaultUser, 'vid-black-holes', now);
  insertWL.run(defaultUser, 'vid-design-systems', now);

  const insertHist = db.prepare(
    'INSERT INTO watch_history (user_id, video_id, watched_at, progress) VALUES (?, ?, ?, ?)'
  );
  insertHist.run(defaultUser, 'vid-react-architecture', '2026-12-11T16:30:00Z', 0.42);
  insertHist.run(defaultUser, 'vid-llm-agents', '2026-12-10T21:15:00Z', 0.85);
  insertHist.run(defaultUser, 'vid-m5-review', '2026-12-09T14:20:00Z', 0.61);

  return true;
}
