/**
 * User-facing message for failed API calls (Netlify without backend, 404, CORS, etc.)
 */
export function apiErrorMessage(err, fallback) {
  if (!err.response) {
    return (
      "Server se connection nahi ho raha. Pehle backend deploy karo (Render, Railway, etc.), " +
      "phir Netlify → Site settings → Environment variables mein BACKEND_URL ya VITE_API_URL set karo " +
      "(FastAPI ka URL, jaise https://xxx.onrender.com), phir Clear cache and deploy."
    );
  }
  const status = err.response.status;
  if (status === 404) {
    return (
      "API nahi mili (404). Netlify par BACKEND_URL set hai ya nahi check karo, " +
      "aur backend publicly running hai ya nahi — phir site dubara deploy karo."
    );
  }
  const d = err.response.data?.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => x.msg || JSON.stringify(x)).join(" ");
  return fallback || err.message || "Request failed";
}
