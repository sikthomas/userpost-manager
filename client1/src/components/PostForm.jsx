import { useState } from "react";
import { api, ApiError } from "../api";

export default function PostForm({ userId, post, onSaved, onCancel }) {
  const isEditing = Boolean(post);
  const [title, setTitle] = useState(post?.title ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setErrors({});
    setSubmitting(true);

    try {
      const saved = isEditing
        ? await api.updatePost(post.id, { title, body })
        : await api.createPost(userId, { title, body });
      onSaved(saved);
      if (!isEditing) {
        setTitle("");
        setBody("");
      }
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        setErrors(err.fieldErrors);
      } else {
        setErrors({ detail: [err.message || "Something went wrong."] });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="entity-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor={isEditing ? `post-title-${post.id}` : "post-title"}>Title</label>
        <input
          id={isEditing ? `post-title-${post.id}` : "post-title"}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "post-title-error" : undefined}
          disabled={submitting}
        />
        {errors.title && (
          <p id="post-title-error" className="field__error" role="alert">
            {errors.title.join(" ")}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor={isEditing ? `post-body-${post.id}` : "post-body"}>Body</label>
        <textarea
          id={isEditing ? `post-body-${post.id}` : "post-body"}
          rows={4}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          aria-invalid={Boolean(errors.body)}
          aria-describedby={errors.body ? "post-body-error" : undefined}
          disabled={submitting}
        />
        {errors.body && (
          <p id="post-body-error" className="field__error" role="alert">
            {errors.body.join(" ")}
          </p>
        )}
      </div>

      {errors.detail && (
        <p className="field__error" role="alert">
          {errors.detail.join(" ")}
        </p>
      )}

      <div className="entity-form__actions">
        {onCancel && (
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? "Saving…" : isEditing ? "Save changes" : "Post"}
        </button>
      </div>
    </form>
  );
}
