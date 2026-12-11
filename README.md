# YouTube Clone (React + Vite + Tailwind CSS)

A full-featured, responsive **YouTube Clone** built across **16 structured, atomic git phases** using **React 19**, **Vite 6**, **Tailwind CSS v4**, **React Router v7**, and **Lucide Icons**.

---

## Highlights & Features

- **Home Feed & Discovery**: Horizontal scrollable category filter pills, responsive video grid, hover quick-actions, watched progress bars, and an embedded **Shorts** shelf.
- **Custom HTML5 Video Player**: Custom controls with interactive timeline scrubbing, hover timestamp + chapter previews, chapter tick dividers, volume/mute slider, playback speed (`0.25x`–`2x`), quality selector, loop toggle, closed captions (`CC`), theater mode (`T`), fullscreen (`F`), and full YouTube keyboard shortcuts.
- **Engagement & Sharing**: Like/Dislike counters, Subscribe + Notification Bell toggle, expandable description with clickable chapter timestamps, **Share Modal** (with start-at-timestamp & HTML embed snippet), and **Save to Playlist Modal**.
- **Interactive Comments**: Post, reply, edit, delete, like/dislike, sort (`Top comments` / `Newest first`), emoji quick-insert, and clickable inline timestamps (e.g., `1:25`).
- **Search & Voice Search**: Live autocomplete dropdown with removable recent history, Web Speech API voice search modal with instant demo phrases, and a dedicated `/results` page with multi-column upload-date, duration, type, and sort filters.
- **YouTube Shorts**: Full-height vertical 9:16 feed with wheel/arrow-key navigation, like/dislike, subscribe, and a slide-out live comments drawer.
- **Channel Profiles**: Banner, avatar, verified badges, featured spotlight video, sortable uploads (`Latest`, `Popular`, `Oldest`), Shorts tab, About stats, and **interactive Community Polls**.
- **Personal Library**: Subscriptions feed (grid/list toggle + channel filter strip), Watch History (searchable, pauseable, clearable), Watch Later, Liked Videos, and a Custom Playlists manager.
- **Creator Studio & Upload**: Drag-and-drop local MP4/WebM video preview (or instant HD demo clip), custom thumbnail upload or procedural theme studio, live preview card, channel KPI analytics, 7-day views chart, and content management table.
- **Persistent Mini-Player & Polish**: Picture-in-Picture floating mini-player, Dark/Light theme switcher, account switcher, global toast notifications, `?` keyboard shortcuts cheat-sheet, mobile bottom navigation bar, and React Error Boundary — all persisted in `localStorage`.

---

## 16-Phase Development Roadmap

| Phase | Milestone |
| :--- | :--- |
| **Phase 01** | Project initialization — React 19, Vite 6, Tailwind CSS v4, theme tokens |
| **Phase 02** | Mock data layer — Video catalog, channels, Shorts, comments & SVG artwork engine |
| **Phase 03** | Global state (`AppContext`) & `localStorage` persistence |
| **Phase 04** | Responsive Header, live search autocomplete, Voice Search modal, notifications & profile menu |
| **Phase 05** | Collapsible Sidebar, mini icon rail & responsive overlay drawer |
| **Phase 06** | Home feed, scrollable category filter pills, `VideoCard` & Shorts shelf |
| **Phase 07** | Custom HTML5 Video Player with shortcuts, captions, chapters & Watch Page layout |
| **Phase 08** | Video metadata, engagement actions, Share/Playlist modals & Up Next sidebar |
| **Phase 09** | Interactive Comments system with nested replies, sorting, editing & timestamps |
| **Phase 10** | Search Results page with channel cards, query highlighting & advanced filters |
| **Phase 11** | YouTube Shorts vertical feed with keyboard/wheel navigation & comments drawer |
| **Phase 12** | Channel Profile page with tabs, sorting & interactive Community Polls |
| **Phase 13** | Subscriptions, Watch History, Watch Later, Liked Videos & Playlists manager |
| **Phase 14** | Creator Studio analytics dashboard & interactive Video Upload modal |
| **Phase 15** | Persistent floating Mini-Player, Toast notifications & Keyboard Shortcuts modal |
| **Phase 16** | Production polish — Error Boundary, mobile bottom nav, dynamic titles & docs |
| **Phase 17** | SQLite database schema (`node:sqlite`), auto-seeder & Express REST API (`server/`) |
| **Phase 18** | React API client, Vite `/api` & `/uploads` proxy, Multer media uploads & live DB sync |
| **Phase 19** | End-to-end SQLite API verification & full-stack documentation |

---

## Backend & SQLite Database (`server/`)

The backend runs on **Express** (`http://localhost:4000`) backed by a real relational **SQLite** database (`server/youtube.db`, auto-created and seeded on first start using Node's built-in `node:sqlite`):

- **Tables:** `channels`, `videos`, `comments`, `replies`, `playlists`, `playlist_videos`, `subscriptions`, `video_reactions`, `watch_later`, `watch_history`, `poll_votes`
- **Key Endpoints:** `GET /api/health`, `GET /api/bootstrap`, `POST /api/upload`, `GET/POST/PATCH/DELETE /api/videos`, `POST /api/videos/:id/comments`, `POST /api/subscriptions/toggle`, `POST /api/playlists`, `POST /api/history`

---

## Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `Space` / `K` | Play / Pause |
| `J` / `L` | Rewind / Forward 10 seconds |
| `←` / `→` | Seek 5 seconds |
| `0`–`9` | Jump to 0%–90% of video |
| `M` | Mute / Unmute |
| `↑` / `↓` | Volume up / down (or switch Short on `/shorts`) |
| `T` | Toggle Theater mode |
| `F` | Toggle Fullscreen |
| `C` | Toggle Closed Captions |
| `/` | Focus search bar |
| `?` | Open Keyboard Shortcuts cheat-sheet |

---

## Running Locally

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```
