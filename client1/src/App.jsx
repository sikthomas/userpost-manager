import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import Sidebar from "./components/Sidebar";
import ProfileCard from "./components/ProfileCard";
import PostFeed from "./components/PostFeed";
import PostForm from "./components/PostForm";
import Modal from "./components/Modal";
import UserForm from "./components/UserForm";
import ConfirmDialog from "./components/ConfirmDialog";

export default function App() {
  // --- Users (sidebar) ---
  const [users, setUsers] = useState([]);
  const [usersStatus, setUsersStatus] = useState("loading"); // loading | success | error
  const [selectedUserId, setSelectedUserId] = useState(null);

  // --- Selected user's profile ---
  const [profile, setProfile] = useState(null);
  const [profileStatus, setProfileStatus] = useState("idle");

  // --- Selected user's posts ---
  const [posts, setPosts] = useState([]);
  const [postsStatus, setPostsStatus] = useState("idle");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  // --- User create/edit modal ---
  const [userModal, setUserModal] = useState(null); // null | "create" | "edit"
  const [deletingUser, setDeletingUser] = useState(false);
  const [deleteUserError, setDeleteUserError] = useState(null);
  const [confirmingDeleteUser, setConfirmingDeleteUser] = useState(false);

  // --- New post modal ---
  const [postModalOpen, setPostModalOpen] = useState(false);

  const loadUsers = useCallback(async (preferredUserId) => {
    setUsersStatus("loading");
    try {
      const data = await api.getUsers();
      const list = data.results ?? data;
      setUsers(list);
      setUsersStatus("success");
      if (list.length === 0) {
        setSelectedUserId(null);
      } else if (preferredUserId != null && list.some((u) => u.id === preferredUserId)) {
        setSelectedUserId(preferredUserId);
      } else {
        setSelectedUserId((current) =>
          current != null && list.some((u) => u.id === current) ? current : list[0].id,
        );
      }
    } catch {
      setUsersStatus("error");
    }
  }, []);

  const loadProfile = useCallback(async (userId) => {
    setProfileStatus("loading");
    try {
      const data = await api.getUser(userId);
      setProfile(data);
      setProfileStatus("success");
    } catch {
      setProfileStatus("error");
    }
  }, []);

  const loadPosts = useCallback(async (userId, pageNumber = 1) => {
    if (pageNumber === 1) {
      setPostsStatus("loading");
    } else {
      setLoadingMore(true);
    }
    try {
      const data = await api.getUserPosts(userId, pageNumber);
      setPosts((current) =>
        pageNumber === 1 ? data.results : [...current, ...data.results],
      );
      setHasMore(Boolean(data.next));
      setPage(pageNumber);
      setPostsStatus("success");
    } catch {
      setPostsStatus("error");
    } finally {
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (selectedUserId == null) return;
    loadProfile(selectedUserId);
    loadPosts(selectedUserId, 1);
  }, [selectedUserId, loadProfile, loadPosts]);

  function handleSelectUser(userId) {
    setSelectedUserId(userId);
  }

  function handlePostCreated(newPost) {
    setPosts((current) => [newPost, ...current]);
    setPostModalOpen(false);
  }

  function handlePostUpdated(updatedPost) {
    setPosts((current) =>
      current.map((p) => (p.id === updatedPost.id ? updatedPost : p)),
    );
  }

  function handlePostDeleted(postId) {
    setPosts((current) => current.filter((p) => p.id !== postId));
  }

  function handleLoadMorePosts() {
    if (selectedUserId == null) return;
    loadPosts(selectedUserId, page + 1);
  }

  // --- User CRUD handlers ---
  function handleUserSaved(savedUser) {
    setUserModal(null);
    const isNew = !users.some((u) => u.id === savedUser.id);
    loadUsers(savedUser.id);
    if (!isNew && savedUser.id === selectedUserId) {
      setProfile(savedUser);
    }
  }

  async function handleConfirmDeleteUser() {
    if (selectedUserId == null) return;
    setDeletingUser(true);
    setDeleteUserError(null);
    try {
      await api.deleteUser(selectedUserId);
      setConfirmingDeleteUser(false);
      setPosts([]);
      setProfile(null);
      await loadUsers();
    } catch (err) {
      setDeleteUserError(err.message || "Couldn't delete this user.");
    } finally {
      setDeletingUser(false);
    }
  }

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__header-inner">
          <span className="app__header-icon" aria-hidden="true">
            📋
          </span>
          <div>
            <h1>User Dashboard &amp; Post Manager</h1>
            <p>Browse users, review activity, and publish new posts</p>
          </div>
        </div>
      </header>

      <div className="app__layout">
        <Sidebar
          users={users}
          status={usersStatus}
          selectedUserId={selectedUserId}
          onSelectUser={handleSelectUser}
          onRetry={loadUsers}
          onNewUser={() => setUserModal("create")}
        />

        <main className="app__main">
          {usersStatus === "success" && users.length === 0 && (
            <div className="app__empty-db">
              <span className="app__empty-db-icon" aria-hidden="true">
                🗄️
              </span>
              <h2>No users yet</h2>
              <p>
                Your database doesn&apos;t have any users in it. Add one with
                the button below, or run the sample seed command from a
                terminal in <code>server/</code>:
              </p>
              <pre>python manage.py seed_data</pre>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => setUserModal("create")}
              >
                + New user
              </button>
            </div>
          )}

          {usersStatus === "success" && users.length > 0 && selectedUserId == null && (
            <p className="app__hint">Select a user to view their profile and posts.</p>
          )}

          {selectedUserId != null && (
            <>
              <ProfileCard
                user={profile}
                status={profileStatus}
                onRetry={() => loadProfile(selectedUserId)}
                onCreatePost={() => setPostModalOpen(true)}
                onEdit={() => setUserModal("edit")}
                onDelete={() => {
                  setDeleteUserError(null);
                  setConfirmingDeleteUser(true);
                }}
              />

              <section aria-label="Posts">
                <h2 className="section-title">Posts</h2>
                <PostFeed
                  posts={posts}
                  status={postsStatus}
                  hasMore={hasMore}
                  loadingMore={loadingMore}
                  onLoadMore={handleLoadMorePosts}
                  onRetry={() => loadPosts(selectedUserId, 1)}
                  onPostUpdated={handlePostUpdated}
                  onPostDeleted={handlePostDeleted}
                />
              </section>
            </>
          )}
        </main>
      </div>

      {postModalOpen && (
        <Modal title="New post" onClose={() => setPostModalOpen(false)}>
          <PostForm
            userId={selectedUserId}
            onSaved={handlePostCreated}
            onCancel={() => setPostModalOpen(false)}
          />
        </Modal>
      )}

      {userModal && (
        <Modal
          title={userModal === "edit" ? "Edit user" : "New user"}
          onClose={() => setUserModal(null)}
        >
          <UserForm
            user={userModal === "edit" ? profile : null}
            onSaved={handleUserSaved}
            onCancel={() => setUserModal(null)}
          />
        </Modal>
      )}

      {confirmingDeleteUser && (
        <Modal title="Delete user" onClose={() => setConfirmingDeleteUser(false)}>
          {deleteUserError && (
            <p className="field__error" role="alert">
              {deleteUserError}
            </p>
          )}
          <ConfirmDialog
            message={`Delete ${profile?.name ?? "this user"}? Their posts will be deleted too. This can't be undone.`}
            onConfirm={handleConfirmDeleteUser}
            onCancel={() => setConfirmingDeleteUser(false)}
            submitting={deletingUser}
          />
        </Modal>
      )}
    </div>
  );
}
