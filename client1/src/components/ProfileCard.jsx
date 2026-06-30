import Skeleton from "./Skeleton";
import ErrorState from "./ErrorState";

export default function ProfileCard({ user, status, onRetry, onCreatePost, onEdit, onDelete }) {
  if (status === "loading") {
    return (
      <section className="profile-card" aria-label="User profile">
        <Skeleton width="40%" height="1.4rem" />
        <Skeleton width="60%" height="1rem" />
        <Skeleton width="50%" height="1rem" />
        <Skeleton width="55%" height="1rem" />
      </section>
    );
  }

  if (status === "error") {
    return (
      <section className="profile-card" aria-label="User profile">
        <ErrorState message="Couldn't load this profile." onRetry={onRetry} />
      </section>
    );
  }

  if (!user) return null;

  return (
    <section className="profile-card" aria-label="User profile">
      <div className="profile-card__header">
        <span className="profile-card__avatar" aria-hidden="true">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <div className="profile-card__heading">
          <h1 className="profile-card__name">{user.name}</h1>
          <a className="profile-card__email" href={`mailto:${user.email}`}>
            {user.email}
          </a>
        </div>
        <div className="profile-card__actions">
          <button type="button" className="btn btn--primary" onClick={onCreatePost}>
            + Create post
          </button>
          <button type="button" className="btn btn--secondary" onClick={onEdit}>
            Edit User
          </button>
          <button type="button" className="btn btn--danger" onClick={onDelete}>
            Delete User
          </button>
        </div>
      </div>

      <dl className="profile-card__details">
        <div className="profile-card__detail">
          <dt>Company</dt>
          <dd>{user.company_name || "—"}</dd>
        </div>
        <div className="profile-card__detail">
          <dt>City</dt>
          <dd>{user.address_city || "—"}</dd>
        </div>
        <div className="profile-card__detail">
          <dt>Street</dt>
          <dd>{user.address_street || "—"}</dd>
        </div>
      </dl>
    </section>
  );
}
