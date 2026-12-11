import { useState, useMemo } from 'react';
import {
  ThumbsUp,
  ThumbsDown,
  ChevronDown,
  ChevronUp,
  Pin,
  Heart,
  ArrowUpDown,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatNumber, formatTimeAgo, formatViews } from '../utils/format';

const QUICK_EMOJIS = ['🔥', '👏', '❤️', '🙌', '🚀', '💯'];

function CommentItem({ comment, videoId, onSeek }) {
  const { currentUser, addReply, deleteComment, editComment } = useApp();
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [showReplies, setShowReplies] = useState(comment.replies?.length > 0 && comment.isPinned);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.text);

  const isOwnComment = comment.handle === currentUser.handle;

  const handleReplySubmit = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    addReply(videoId, comment.id, replyText);
    setReplyText('');
    setReplyOpen(false);
    setShowReplies(true);
  };

  const handleEditSave = (e) => {
    e.preventDefault();
    if (!editText.trim()) return;
    editComment(videoId, comment.id, editText);
    setEditing(false);
  };

  // Render clickable timestamps like 1:25 inside comment text
  const renderRichText = (text) => {
    const parts = text.split(/(\b\d{1,2}:\d{2}\b)/g);
    return parts.map((part, idx) => {
      if (/^\d{1,2}:\d{2}$/.test(part)) {
        const [m, s] = part.split(':').map(Number);
        const total = m * 60 + s;
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onSeek?.(total)}
            className="text-blue-400 hover:underline font-medium cursor-pointer"
          >
            {part}
          </button>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div className="flex items-start gap-3.5">
      <img
        src={comment.avatar}
        alt={comment.author}
        className="w-10 h-10 rounded-full object-cover shrink-0 mt-0.5"
      />

      <div className="min-w-0 flex-1">
        {comment.isPinned && (
          <p className="text-xs text-[var(--yt-text-secondary)] flex items-center gap-1.5 mb-1">
            <Pin className="w-3 h-3" />
            Pinned by creator
          </p>
        )}

        <div className="flex items-center gap-2 flex-wrap text-xs">
          <span
            className={`font-semibold ${
              comment.isOwner
                ? 'px-2 py-0.5 rounded-full bg-[var(--yt-surface-hover)] text-[var(--yt-text)]'
                : 'text-[var(--yt-text)]'
            }`}
          >
            {comment.handle}
          </span>
          <span className="text-[var(--yt-text-secondary)]">{formatTimeAgo(comment.publishedAt)}</span>
          {comment.edited && <span className="text-[var(--yt-text-muted)]">(edited)</span>}
        </div>

        {editing ? (
          <form onSubmit={handleEditSave} className="mt-2 space-y-2">
            <input
              type="text"
              autoFocus
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="w-full bg-transparent border-b-2 border-blue-500 py-1 text-sm outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setEditText(comment.text);
                }}
                className="px-3 py-1 rounded-full text-xs hover:bg-[var(--yt-surface)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1 rounded-full bg-blue-500 text-white text-xs font-medium cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>
        ) : (
          <p className="mt-1 text-sm leading-relaxed whitespace-pre-line">{renderRichText(comment.text)}</p>
        )}

        {/* Action Row */}
        <div className="mt-1.5 flex items-center gap-1 text-xs">
          <button
            type="button"
            onClick={() => {
              setLiked((l) => !l);
              if (disliked) setDisliked(false);
            }}
            className={`p-1.5 rounded-full hover:bg-[var(--yt-surface)] flex items-center gap-1.5 cursor-pointer ${
              liked ? 'text-blue-400' : 'text-[var(--yt-text-secondary)]'
            }`}
          >
            <ThumbsUp className={`w-3.5 h-3.5 ${liked ? 'fill-current' : ''}`} />
            {(comment.likes + (liked ? 1 : 0)) > 0 && (
              <span>{formatViews(comment.likes + (liked ? 1 : 0))}</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setDisliked((d) => !d);
              if (liked) setLiked(false);
            }}
            className={`p-1.5 rounded-full hover:bg-[var(--yt-surface)] cursor-pointer ${
              disliked ? 'text-red-400' : 'text-[var(--yt-text-secondary)]'
            }`}
          >
            <ThumbsDown className={`w-3.5 h-3.5 ${disliked ? 'fill-current' : ''}`} />
          </button>

          {comment.hearted && (
            <span
              title="Hearted by creator"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/15 text-red-400 text-[11px]"
            >
              <Heart className="w-3 h-3 fill-current" />
            </span>
          )}

          <button
            type="button"
            onClick={() => setReplyOpen((r) => !r)}
            className="px-3 py-1.5 rounded-full hover:bg-[var(--yt-surface)] font-medium text-[var(--yt-text-secondary)] hover:text-[var(--yt-text)] cursor-pointer"
          >
            Reply
          </button>

          {isOwnComment && !editing && (
            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="p-1.5 rounded-full hover:bg-[var(--yt-surface)] text-[var(--yt-text-secondary)] cursor-pointer"
                title="Edit comment"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => deleteComment(videoId, comment.id)}
                className="p-1.5 rounded-full hover:bg-[var(--yt-surface)] text-red-400 cursor-pointer"
                title="Delete comment"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Inline Reply Composer */}
        {replyOpen && (
          <form onSubmit={handleReplySubmit} className="mt-3 flex items-start gap-2.5">
            <img src={currentUser.avatar} alt={currentUser.name} className="w-7 h-7 rounded-full shrink-0" />
            <div className="flex-1">
              <input
                type="text"
                autoFocus
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Reply to ${comment.handle}...`}
                className="w-full bg-transparent border-b border-[var(--yt-border)] focus:border-[var(--yt-text)] py-1 text-sm outline-none"
              />
              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setReplyOpen(false);
                    setReplyText('');
                  }}
                  className="px-3 py-1.5 rounded-full text-xs font-medium hover:bg-[var(--yt-surface)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!replyText.trim()}
                  className="px-3.5 py-1.5 rounded-full bg-blue-500 hover:bg-blue-600 disabled:opacity-40 text-white text-xs font-medium cursor-pointer"
                >
                  Reply
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Nested Replies Thread */}
        {comment.replies?.length > 0 && (
          <div className="mt-1.5">
            <button
              type="button"
              onClick={() => setShowReplies((s) => !s)}
              className="px-3 py-1.5 rounded-full hover:bg-blue-500/15 text-blue-400 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {showReplies ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              {comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}
            </button>

            {showReplies && (
              <div className="mt-2.5 space-y-3.5 pl-1 border-l-2 border-[var(--yt-border)] ml-2">
                {comment.replies.map((reply) => (
                  <div key={reply.id} className="flex items-start gap-2.5 pl-3">
                    <img
                      src={reply.avatar}
                      alt={reply.author}
                      className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-semibold">{reply.handle}</span>
                        <span className="text-[var(--yt-text-secondary)]">
                          {formatTimeAgo(reply.publishedAt)}
                        </span>
                      </div>
                      <p className="text-sm mt-0.5 leading-relaxed">{renderRichText(reply.text)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function CommentsSection({ videoId, onSeek }) {
  const { currentUser, commentsByVideo, addComment } = useApp();
  const [sortBy, setSortBy] = useState('top'); // 'top' | 'newest'
  const [sortOpen, setSortOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [composerFocused, setComposerFocused] = useState(false);

  const rawComments = commentsByVideo[videoId] || [];

  const totalCount = useMemo(
    () => rawComments.reduce((sum, c) => sum + 1 + (c.replies?.length || 0), 0),
    [rawComments]
  );

  const sortedComments = useMemo(() => {
    const list = [...rawComments];
    if (sortBy === 'newest') {
      return list.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    }
    return list.sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      return (b.likes || 0) - (a.likes || 0);
    });
  }, [rawComments, sortBy]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    addComment(videoId, draft);
    setDraft('');
    setComposerFocused(false);
  };

  return (
    <section className="mt-6">
      {/* Header & Sort */}
      <div className="flex items-center gap-6 mb-5">
        <h2 className="text-lg font-bold">
          {formatNumber(totalCount)} {totalCount === 1 ? 'Comment' : 'Comments'}
        </h2>

        <div className="relative">
          <button
            type="button"
            onClick={() => setSortOpen((o) => !o)}
            className="flex items-center gap-2 text-sm font-medium px-2.5 py-1.5 rounded-lg hover:bg-[var(--yt-surface)] cursor-pointer"
          >
            <ArrowUpDown className="w-4 h-4" />
            <span>Sort by</span>
          </button>

          {sortOpen && (
            <div className="absolute left-0 top-10 w-44 rounded-xl bg-[var(--yt-menu-bg)] border border-[var(--yt-border)] shadow-[var(--yt-shadow)] py-1.5 z-20 animate-fade-in">
              <button
                type="button"
                onClick={() => {
                  setSortBy('top');
                  setSortOpen(false);
                }}
                className={`w-full px-4 py-2 text-left text-sm hover:bg-[var(--yt-surface)] cursor-pointer ${
                  sortBy === 'top' ? 'bg-[var(--yt-surface)] font-medium' : ''
                }`}
              >
                Top comments
              </button>
              <button
                type="button"
                onClick={() => {
                  setSortBy('newest');
                  setSortOpen(false);
                }}
                className={`w-full px-4 py-2 text-left text-sm hover:bg-[var(--yt-surface)] cursor-pointer ${
                  sortBy === 'newest' ? 'bg-[var(--yt-surface)] font-medium' : ''
                }`}
              >
                Newest first
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Composer */}
      <form onSubmit={handleSubmit} className="flex items-start gap-3.5 mb-7">
        <img src={currentUser.avatar} alt={currentUser.name} className="w-10 h-10 rounded-full shrink-0" />
        <div className="flex-1">
          <input
            type="text"
            value={draft}
            onFocus={() => setComposerFocused(true)}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add a comment... (tip: type timestamps like 1:25)"
            className="w-full bg-transparent border-b border-[var(--yt-border)] focus:border-[var(--yt-text)] py-1.5 text-sm outline-none transition-colors"
          />

          {composerFocused && (
            <div className="mt-2.5 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1">
                {QUICK_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setDraft((prev) => `${prev}${em}`)}
                    className="w-7 h-7 rounded-full hover:bg-[var(--yt-surface)] text-sm cursor-pointer"
                  >
                    {em}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraft('');
                    setComposerFocused(false);
                  }}
                  className="px-3.5 py-1.5 rounded-full text-sm font-medium hover:bg-[var(--yt-surface)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="px-4 py-1.5 rounded-full bg-blue-500 hover:bg-blue-600 disabled:bg-[var(--yt-surface)] disabled:text-[var(--yt-text-muted)] text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  Comment
                </button>
              </div>
            </div>
          )}
        </div>
      </form>

      {/* Comments List */}
      {sortedComments.length === 0 ? (
        <p className="text-sm text-[var(--yt-text-secondary)] py-6 text-center">
          No comments yet — be the first to start the conversation!
        </p>
      ) : (
        <div className="space-y-6">
          {sortedComments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} videoId={videoId} onSeek={onSeek} />
          ))}
        </div>
      )}
    </section>
  );
}
