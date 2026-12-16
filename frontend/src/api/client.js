const API_BASE = import.meta.env.VITE_API_URL || "/api";

export async function apiFetch(path, options = {}, token = "") {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  if (!res.ok) {
    const err = new Error(data.error || "Terjadi kesalahan pada server.");
    err.data = data;
    err.status = res.status;
    throw err;
  }
  return data;
}
