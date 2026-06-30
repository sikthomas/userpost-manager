import Skeleton from "./Skeleton";
import EmptyState from "./EmptyState";
import ErrorState from "./ErrorState";

export default function Sidebar({
  users,
  status,
  selectedUserId,
  onSelectUser,
  onRetry,
  onNewUser,
}) {
  return (
    <nav className="sidebar" aria-label="Users">
      <div className="sidebar__title-row">
        <h2 className="sidebar__title">Users</h2>
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={onNewUser}
        >
          + New User
        </button>
      </div>

      {status === "loading" && (
        <ul className="sidebar__list" aria-hidden="true">
          {Array.from({ length: 5 }).map((_, i) => (
            <li key={i} className="sidebar__item sidebar__item--skeleton">
              <Skeleton width="60%" height="0.9rem" />
              <Skeleton width="80%" height="0.75rem" />
            </li>
          ))}
        </ul>
      )}

      {status === "error" && (
        <ErrorState message="Couldn't load users." onRetry={onRetry} />
      )}

      {status === "success" && users.length === 0 && (
        <EmptyState message="No users found." />
      )}

      {status === "success" && users.length > 0 && (
        <ul className="sidebar__list">
          {users.map((user) => {
            const isSelected = user.id === selectedUserId;
            return (
              <li key={user.id}>
                <button
                  type="button"
                  className={
                    "sidebar__item" + (isSelected ? " sidebar__item--active" : "")
                  }
                  aria-current={isSelected ? "true" : undefined}
                  onClick={() => onSelectUser(user.id)}
                >
                  <span className="sidebar__avatar" aria-hidden="true">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="sidebar__item-text">
                    <span className="sidebar__name">{user.name}</span>
                    <span className="sidebar__email">{user.email}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </nav>
  );
}
