// Thin API service layer for the User Dashboard & Post Manager backend.
// Keeps every fetch call, the base URL, and JSON/error handling in one
// place so components stay free of fetch/axios plumbing.

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";

class ApiError extends Error {
  constructor(message, { status, fieldErrors } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors || null;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    // Network failure (server down, no connection, CORS, etc.)
    throw new ApiError(
      "Could not reach the server. Check your connection and try again.",
    );
  }

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const fieldErrors = data && data.errors ? data.errors : null;
    const message =
      (fieldErrors && fieldErrors.detail && fieldErrors.detail[0]) ||
      "Something went wrong. Please try again.";
    throw new ApiError(message, { status: response.status, fieldErrors });
  }

  return data;
}

export const api = {
  /** GET /users -- list all users */
  getUsers() {
    return request("/users");
  },

  /** GET /users/:id -- a single user's profile */
  getUser(userId) {
    return request(`/users/${userId}`);
  },

  /** POST /users -- create a new user */
  createUser({ name, email, company_name, address_city, address_street }) {
    return request("/users", {
      method: "POST",
      body: JSON.stringify({ name, email, company_name, address_city, address_street }),
    });
  },

  /** PATCH /users/:id -- update an existing user */
  updateUser(userId, { name, email, company_name, address_city, address_street }) {
    return request(`/users/${userId}`, {
      method: "PATCH",
      body: JSON.stringify({ name, email, company_name, address_city, address_street }),
    });
  },

  /** DELETE /users/:id -- delete a user (and their posts) */
  deleteUser(userId) {
    return request(`/users/${userId}`, { method: "DELETE" });
  },

  /** GET /users/:id/posts?page=n -- paginated posts for a user, newest first */
  getUserPosts(userId, page = 1) {
    return request(`/users/${userId}/posts?page=${page}`);
  },

  /** POST /users/:id/posts -- create a new post for a user */
  createPost(userId, { title, body }) {
    return request(`/users/${userId}/posts`, {
      method: "POST",
      body: JSON.stringify({ title, body }),
    });
  },

  /** GET /posts/:id -- a single post */
  getPost(postId) {
    return request(`/posts/${postId}`);
  },

  /** PATCH /posts/:id -- update an existing post */
  updatePost(postId, { title, body }) {
    return request(`/posts/${postId}`, {
      method: "PATCH",
      body: JSON.stringify({ title, body }),
    });
  },

  /** DELETE /posts/:id -- delete a post */
  deletePost(postId) {
    return request(`/posts/${postId}`, { method: "DELETE" });
  },
};

export { ApiError };
