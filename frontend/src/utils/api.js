export const apiBase = import.meta.env.VITE_API_URL || "http://localhost:3001";

export async function fetchJson(path, options = {}) {
  const response = await fetch(`${apiBase}${path}`, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

export function authHeaders(token, extra = {}) {
  return token
    ? { ...extra, Authorization: `Bearer ${token}` }
    : extra;
}
