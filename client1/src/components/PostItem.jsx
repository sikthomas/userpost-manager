import { useId, useState } from "react";
import PostForm from "./PostForm";
import ConfirmDialog from "./ConfirmDialog";
import { api } from "../api";

const PREVIEW_LENGTH = 140;

function formatDate(isoString) {
  try {
    return new Date(isoString).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return isoString;
  }
}

export default function PostItem({ post, onPostUpdated, onPostDeleted }) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const contentId = useId();
  const isLong = post.body.length > PREVIEW_LENGTH;
  const preview = isLong ? post.body.slice(0, PREVIEW_LENGTH).trim() + "…" : post.body;

  async function handleConfirmDelete() {
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.deletePost(post.id);
      onPostDeleted(post.id);
    } catch (err) {
      setDeleteError(err.message || "Couldn't delete this post.");
      setDeleting(false);
    }
  }

  if (editing) {
    return (
      <article className="post-card">
        <PostForm
          post={post}
          onSaved={(updated) => {
            setEditing(false);
            onPostUpdated(updated);
          }}
          onCancel={() => setEditing(false)}
        />
      </article>
    );
  }

  return (
    <article className="post-card">
      <div className="post-card__header">
        <h3 className="post-card__title">{post.title}</h3>
        <div className="post-card__actions">
          <button
            type="button"
            className="icon-btn"
            aria-label="Edit post"
            onClick={() => setEditing(true)}
          >
            ✏️
          </button>
          <button
            type="button"
            className="icon-btn icon-btn--danger"
            aria-label="Delete post"
            onClick={() => setConfirmingDelete(true)}
          >
            🗑️
          </button>
        </div>
      </div>

      <p className="post-card__date">{formatDate(post.created_at)}</p>

      <div
        id={contentId}
        className={
          "post-card__body" + (expanded ? " post-card__body--expanded" : "")
        }
      >
        <p>{expanded ? post.body : preview}</p>
      </div>

      {isLong && (
        <button
          type="button"
          className="post-card__toggle"
          aria-expanded={expanded}
          aria-controls={contentId}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}

      {confirmingDelete && (
        <div className="post-card__confirm">
          {deleteError && (
            <p className="field__error" role="alert">
              {deleteError}
            </p>
          )}
          <ConfirmDialog
            message="Delete this post? This can't be undone."
            onConfirm={handleConfirmDelete}
            onCancel={() => setConfirmingDelete(false)}
            submitting={deleting}
          />
        </div>
      )}
    </article>
  );
}
