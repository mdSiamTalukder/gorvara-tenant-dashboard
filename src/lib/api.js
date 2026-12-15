// Centralized API client for the Gorvara Tenant Dashboard.
//
// Base URL
//   Comes exclusively from the VITE_API_BASE_URL environment variable
//   (.env for local dev, Vercel project settings for deployment).
//   No production API URL is hardcoded anywhere in this project.
//
// Token storage strategy (documented, consistent)
//   - POST /api/auth/login returns { user, token }.
//   - The bearer token is stored in sessionStorage under `gorvara_auth_token`
//     together with the safe user object under `gorvara_auth_user`.
//   - sessionStorage (not localStorage) is used for this initial independent
//     SPA: the session ends when the browser tab closes and is not shared
//     across tabs, which limits token exposure on shared machines.
//   - Passwords are never stored, logged, or persisted in any form.
//   - Every protected request sends `Authorization: Bearer <token>`.
//   - Logout (POST /api/auth/logout) revokes the bearer token server-side
//     and the local session is cleared immediately afterwards.
//
// Error handling
//   - Non-2xx responses throw ApiError with `status`, `message` and optional
//     `details` (the backend's validation error list).
//   - 401 on an authenticated request clears the session and notifies the
//     auth layer (which redirects to /login). Login failures (401 without a
//     stored token) never trigger that redirect.
//   - 403 is surfaced as a normal error so pages can render an access-denied
//     state without destroying the session.

const rawBase = import.meta.env.VITE_API_BASE_URL;

export const API_BASE_URL =
  typeof rawBase === "string" ? rawBase.trim().replace(/\/+$/, "") : "";

if (!API_BASE_URL && import.meta.env.DEV) {
  console.warn(
    "[api] VITE_API_BASE_URL is not set. Copy .env.example to .env and set it."
  );
}

export const TOKEN_STORAGE_KEY = "gorvara_auth_token";
export const USER_STORAGE_KEY = "gorvara_auth_user";
export const UNAUTHORIZED_EVENT = "gorvara:unauthorized";

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

async function readErrorBody(response) {
  let message = `Request failed (${response.status})`;
  let details;
  try {
    const data = await response.json();
    if (data && typeof data === "object") {
      if (typeof data.error === "string" && data.error) message = data.error;
      if (data.details !== undefined) details = data.details;
    }
  } catch {
    /* body was not JSON */
  }
  return { message, details };
}

export function getToken() {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser() {
  try {
    const raw = sessionStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setSession(token, user) {
  try {
    if (token) sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    if (user) sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    /* ignore storage errors */
  }
}

export function clearSession() {
  try {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    /* ignore storage errors */
  }
}

/**
 * Perform an API request against the Gorvara Backend.
 *
 * @param {string} path - Path starting with `/`, e.g. `/api/tenant/invoices`.
 * @param {object} [options]
 * @param {string} [options.method] - HTTP method (default GET).
 * @param {unknown} [options.body] - JSON-serializable request body.
 * @param {boolean} [options.auth] - Attach the stored bearer token (default true).
 * @param {string} [options.token] - Explicit token (used by login/logout flows).
 * @returns {Promise<any>} Parsed JSON response (null for 204 / non-JSON).
 * @throws {ApiError}
 */
export async function apiRequest(path, options = {}) {
  const { method = "GET", body, auth = true, token } = options;

  if (!API_BASE_URL) {
    throw new ApiError(
      0,
      "API base URL is not configured (VITE_API_BASE_URL is missing)."
    );
  }

  const authToken = token !== undefined ? token : auth ? getToken() : null;

  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      // Bearer-token auth only: the session cookie is never required, so the
      // SPA does not depend on cross-origin cookie behavior.
      credentials: "omit",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      0,
      "Unable to reach the Gorvara API. Check your connection and VITE_API_BASE_URL."
    );
  }

  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");

  if (!response.ok) {
    const { message, details } = isJson
      ? await readErrorBody(response)
      : { message: `Request failed (${response.status})`, details: undefined };

    // 401 only when we actually sent a credential: the session is gone.
    if (response.status === 401 && auth && authToken) {
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
    }

    throw new ApiError(response.status, message, details);
  }

  if (!isJson) return null;
  return response.json();
}
