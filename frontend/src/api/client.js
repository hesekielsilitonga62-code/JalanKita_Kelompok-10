const RAW_API_BASE = (import.meta.env.VITE_API_URL || "/api").trim().replace(/\/+$/, "");

function buildApiUrl(path = "") {
  const cleanPath = String(path || "").startsWith("/") ? String(path) : `/${String(path || "")}`;

  // Jika memakai proxy relatif "/api", pastikan tidak menjadi "/api/api/..."
  if (RAW_API_BASE === "/api") {
    return cleanPath === "/api" || cleanPath.startsWith("/api/")
      ? cleanPath
      : `/api${cleanPath}`;
  }

  // Jika VITE_API_URL adalah domain penuh (mis. https://jalan-kita-kelompok-10-p3wf.vercel.app),
  // pastikan /api disertakan jika belum ada di base maupun path
  const baseHasApi = /\/api$/i.test(RAW_API_BASE);
  const pathHasApi = cleanPath === "/api" || cleanPath.startsWith("/api/");

  if (baseHasApi || pathHasApi) {
    return `${RAW_API_BASE}${cleanPath}`;
  }

  return `${RAW_API_BASE}/api${cleanPath}`;
}

export async function apiFetch(path, options = {}, token = "") {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const url = buildApiUrl(path);
  const res = await fetch(url, { ...options, headers });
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
