/**
 * User-facing message for failed API calls (local dev, Netlify, CORS, proxy errors, etc.)
 */
function detailFromData(data) {
  if (!data || typeof data !== "object") return null;
  const msg = data.message ?? data.error;
  if (typeof msg === "string" && msg.trim()) return msg;
  const d = data.detail;
  if (typeof d === "string" && d.trim()) return d;
  if (Array.isArray(d)) return d.map((x) => (typeof x === "object" && x !== null ? x.msg || JSON.stringify(x) : String(x))).join(" ");
  if (d && typeof d === "object") {
    const parts = Object.entries(d).map(([k, v]) => `${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`);
    if (parts.length) return parts.join("; ");
  }
  return null;
}

export function apiErrorMessage(err, fallback) {
  if (!err.response) {
    const code = err.code || "";
    const net =
      code === "ECONNABORTED"
        ? "Request timed out."
        : "Cannot reach the server.";
    return (
      `${net} For local development, run the IntelFusion API on http://127.0.0.1:8000 ` +
      "(see the repo `backend` folder). For production, set BACKEND_URL or VITE_API_URL on your host."
    );
  }
  const status = err.response.status;
  const data = err.response.data;
  if (status === 404) {
    return (
      "API not found (404). Check that BACKEND_URL / VITE_API_URL points to your running API, then redeploy."
    );
  }
  if (status === 502 || status === 503 || status === 504) {
    return (
      "The API did not respond (bad gateway / timeout). If you are developing locally, start the backend on port 8000 so the Vite proxy can reach it."
    );
  }
  const parsed = detailFromData(data);
  if (parsed) return parsed;
  return fallback || err.message || "Request failed";
}
