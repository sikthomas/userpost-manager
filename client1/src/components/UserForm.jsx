import { useState } from "react";
import { api, ApiError } from "../api";

const EMPTY_FORM = {
  name: "",
  email: "",
  company_name: "",
  address_city: "",
  address_street: "",
};

export default function UserForm({ user, onSaved, onCancel }) {
  const isEditing = Boolean(user);
  const [form, setForm] = useState(
    user
      ? {
          name: user.name ?? "",
          email: user.email ?? "",
          company_name: user.company_name ?? "",
          address_city: user.address_city ?? "",
          address_street: user.address_street ?? "",
        }
      : EMPTY_FORM,
  );
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrors({});
    setSubmitting(true);

    try {
      const saved = isEditing
        ? await api.updateUser(user.id, form)
        : await api.createUser(form);
      onSaved(saved);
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
        <label htmlFor="user-name">Name</label>
        <input
          id="user-name"
          type="text"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "user-name-error" : undefined}
          disabled={submitting}
        />
        {errors.name && (
          <p id="user-name-error" className="field__error" role="alert">
            {errors.name.join(" ")}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="user-email">Email</label>
        <input
          id="user-email"
          type="email"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "user-email-error" : undefined}
          disabled={submitting}
        />
        {errors.email && (
          <p id="user-email-error" className="field__error" role="alert">
            {errors.email.join(" ")}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="user-company">Company</label>
        <input
          id="user-company"
          type="text"
          value={form.company_name}
          onChange={(e) => update("company_name", e.target.value)}
          disabled={submitting}
        />
      </div>


    
        <div className="field">
          <label htmlFor="user-city">City</label>
          <input
            id="user-city"
            type="text"
            value={form.address_city}
            onChange={(e) => update("address_city", e.target.value)}
            disabled={submitting}
          />
          {errors.detail && (
        <p className="field__error" role="alert">
          {errors.detail.join(" ")}
        </p>
      )}
        </div>

        <div className="field">
          <label htmlFor="user-street">Street</label>
          <input
            id="user-street"
            type="text"
            value={form.address_street}
            onChange={(e) => update("address_street", e.target.value)}
            disabled={submitting}
          />
          {errors.detail && (
        <p className="field__error" role="alert">
          {errors.detail.join(" ")}
        </p>
      )}
        </div>
 

      {errors.detail && (
        <p className="field__error" role="alert">
          {errors.detail.join(" ")}
        </p>
      )}

      <div className="entity-form__actions">
        <button
          type="button"
          className="btn btn--secondary"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? "Saving…" : isEditing ? "Save changes" : "Create user"}
        </button>
      </div>
    </form>
  );
}
