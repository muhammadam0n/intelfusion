import axios from "axios";

export const TOKEN_KEY = "intelfusion_token";

/**
 * Dev: empty → Vite proxy to localhost:8000.
 * Netlify: keep empty and set BACKEND_URL in Netlify so build writes _redirects to proxy /api → backend.
 * Or set VITE_API_URL at build time to call the API directly (CORS must allow your site).
 */
const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

const api = axios.create({
  baseURL: API_BASE,
  headers: { Accept: "application/json" },
});

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
  api.defaults.headers.common.Authorization = `Bearer ${token}`;
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  delete api.defaults.headers.common.Authorization;
}

const initial = getToken();
if (initial) {
  api.defaults.headers.common.Authorization = `Bearer ${initial}`;
}

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const url = err.config?.url || "";
    if (err.response?.status === 401 && !url.includes("/api/login") && !url.includes("/api/register")) {
      clearToken();
      if (!window.location.pathname.startsWith("/login") && !window.location.pathname.startsWith("/register")) {
        window.location.href = `/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
      }
    }
    return Promise.reject(err);
  }
);

export async function investigate(formData) {
  const { data } = await api.post("/api/investigate", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function fetchInvestigation(id) {
  const { data } = await api.get(`/api/investigations/${id}`);
  return data;
}

export async function fetchInvestigations(limit = 50) {
  const { data } = await api.get("/api/investigations", { params: { limit } });
  return data.items || [];
}

export async function downloadPdfReport(id) {
  const token = getToken();
  const pdfUrl = `${API_BASE}/api/report/${id}/pdf`;
  const res = await fetch(pdfUrl, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || "Download failed");
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `intelfusion-${id}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}

export default api;
