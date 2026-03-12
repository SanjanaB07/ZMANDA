const API_BASE = "";

function parseErrorDetail(err) {
  if (!err || !err.detail) return null;
  if (typeof err.detail === "string") return err.detail;
  if (Array.isArray(err.detail)) {
    return err.detail.map((e) => `${e.loc?.slice(-1)[0] ?? "field"}: ${e.msg}`).join(", ");
  }
  return JSON.stringify(err.detail);
}

/**
 * Zmanda wraps errors inside a 200 response like:
 * { "Status": 403, "Message": "Invalid authentication" }
 * This checks for that and throws a readable error.
 */
function checkZmandaError(data) {
  if (data && (data.Status === 403 || data.Status === 401)) {
    throw new Error(data.Message || "Authentication failed. Check your username and password.");
  }
  if (data && data.error) {
    throw new Error(data.error);
  }
  return data;
}

export function objectToArray(data) {
  if (!data || typeof data !== "object") return [];
  if (Array.isArray(data)) return data;
  return Object.entries(data).map(([key, value]) => ({
    _key: key,
    ...(typeof value === "object" && value !== null ? value : { value }),
  }));
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────

export async function loginUser(username, password) {
  const response = await fetch(`${API_BASE}/user/session/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      Username: username,
      Password: password,
      AuthType: "Password",
      SelfAddress: "https://interns.pro-qa.zmanda.com/",
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(parseErrorDetail(err) || "Login failed.");
  }

  const data = await response.json();
  console.log("[LOGIN] Raw response:", data);

  // Zmanda returns errors inside a 200 — catch them here
  checkZmandaError(data);

  if (!data.SessionKey) {
    throw new Error("Login succeeded but no session key was returned. Check server logs.");
  }

  return data;
}

export async function logoutUser() {
  const response = await fetch(`${API_BASE}/admin/session-revoke`);
  if (!response.ok) throw new Error("Logout failed.");
  return response.json();
}

// ─── USERS ────────────────────────────────────────────────────────────────────

export async function fetchUsers() {
  const response = await fetch(`${API_BASE}/admin/list-users-full`);
  if (!response.ok) throw new Error("Failed to fetch users.");
  const data = await response.json();
  console.log("[USERS] Raw response:", data);
  checkZmandaError(data);
  return objectToArray(data);
}

// ─── DEVICES ──────────────────────────────────────────────────────────────────

export async function fetchDevices() {
  const response = await fetch(`${API_BASE}/admin/installation/list-active`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  if (!response.ok) throw new Error("Failed to fetch devices.");
  const data = await response.json();
  console.log("[DEVICES] Raw response:", data);
  checkZmandaError(data);
  return objectToArray(data);
}

// ─── USER PROFILE ─────────────────────────────────────────────────────────────

export async function fetchUserProfile(username) {
  const response = await fetch(`${API_BASE}/admin/get-user-profile`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ TargetUser: username }),
  });
  if (!response.ok) throw new Error("Failed to fetch user profile.");
  const data = await response.json();
  console.log("[PROFILE] Raw response:", data);
  checkZmandaError(data);

  // Zmanda returns the profile as a flat object directly — just return it as-is
  return data;
}