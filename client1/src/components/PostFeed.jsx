import PostItem from "./PostItem";
import Skeleton from "./Skeleton";
import EmptyState from "./EmptyState";
import ErrorState from "./ErrorState";

export default function PostFeed({
  posts,
  status,
  hasMore,
  loadingMore,
  onLoadMore,
  onRetry,
  onPostUpdated,
  onPostDeleted,
}) {
  if (status === "loading") {
    return (
      <div className="post-feed" aria-hidden="true">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="post-card post-card--skeleton">
            <Skeleton width="50%" height="1.1rem" />
            <Skeleton width="30%" height="0.75rem" />
            <Skeleton width="100%" height="0.9rem" />
            <Skeleton width="90%" height="0.9rem" />
          </div>
        ))}
      </div>
    );
  }

  if (status === "error") {
    return <ErrorState message="Couldn't load posts." onRetry={onRetry} />;
  }

  if (status === "success" && posts.length === 0) {
    return <EmptyState icon="📭" message="No posts yet. Be the first to write one!" />;
  }

  return (
    <div className="post-feed">
      {posts.map((post) => (
        <PostItem
          key={post.id}
          post={post}
          onPostUpdated={onPostUpdated}
          onPostDeleted={onPostDeleted}
        />
      ))}

      {hasMore && (
        <button
          type="button"
          className="btn btn--secondary post-feed__load-more"
          onClick={onLoadMore}
          disabled={loadingMore}
        >
          {loadingMore ? "Loading…" : "Load more posts"}
        </button>
      )}
    </div>
  );
}
