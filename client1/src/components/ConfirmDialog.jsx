export default function ConfirmDialog({
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
  submitting = false,
}) {
  return (
    <div className="confirm-dialog">
      <p>{message}</p>
      <div className="entity-form__actions">
        <button
          type="button"
          className="btn btn--secondary"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
        <button
          type="button"
          className="btn btn--danger"
          onClick={onConfirm}
          disabled={submitting}
        >
          {submitting ? "Deleting…" : confirmLabel}
        </button>
      </div>
    </div>
  );
}
