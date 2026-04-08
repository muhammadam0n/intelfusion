/**
 * Writes dist/_redirects after vite build:
 * 1) Proxy /api/* → backend (fixes 404 when the SPA is served without VITE_API_URL)
 * 2) SPA fallback for client-side routing
 *
 * Set BACKEND_URL (or VITE_API_URL) in Netlify to your FastAPI origin, e.g.
 * https://your-api.onrender.com — no trailing slash.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(__dirname, "..", "dist");

const raw =
  process.env.BACKEND_URL ||
  process.env.VITE_API_URL ||
  process.env.BACKEND_PROXY_URL ||
  "";
const backend = raw.replace(/\/$/, "");

let lines = [];
if (backend) {
  // 200! = rewrite/proxy even if a static path would match
  lines.push(`/api/* ${backend}/api/:splat 200!`);
}
lines.push("/* /index.html 200");

const out = path.join(dist, "_redirects");
fs.writeFileSync(out, lines.join("\n") + "\n", "utf8");
console.log(`Wrote ${out}` + (backend ? ` (API proxy → ${backend})` : " (SPA only — set BACKEND_URL to proxy /api to your backend)"));

if (process.env.NETLIFY === "true" && !backend) {
  console.warn(
    "\n⚠️  Netlify build: BACKEND_URL / VITE_API_URL missing — login/register will NOT work until you set one and redeploy.\n"
  );
}
