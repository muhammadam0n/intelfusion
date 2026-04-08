"""Social media OSINT: Sherlock (optional), GitHub, Reddit; mocks for restricted APIs."""

from __future__ import annotations

import asyncio
import json
import shutil
import subprocess
from typing import Any

import httpx

from config import USER_AGENT


async def _github_profile(username: str, client: httpx.AsyncClient) -> dict[str, Any]:
    if not username or not username.strip():
        return {"source": "github", "status": "skipped", "reason": "no username"}
    u = username.strip()
    url = f"https://api.github.com/users/{u}"
    try:
        r = await client.get(url, timeout=30.0)
        if r.status_code != 200:
            return {
                "source": "github",
                "status": "not_found" if r.status_code == 404 else "error",
                "http_status": r.status_code,
            }
        data = r.json()
        return {
            "source": "github",
            "status": "found",
            "username": data.get("login"),
            "name": data.get("name"),
            "bio": data.get("bio"),
            "company": data.get("company"),
            "blog": data.get("blog"),
            "location": data.get("location"),
            "public_repos": data.get("public_repos"),
            "followers": data.get("followers"),
            "following": data.get("following"),
            "created_at": data.get("created_at"),
            "avatar_url": data.get("avatar_url"),
            "html_url": data.get("html_url"),
        }
    except Exception as e:
        return {"source": "github", "status": "error", "error": str(e)}


async def _reddit_about(username: str, client: httpx.AsyncClient) -> dict[str, Any]:
    if not username or not username.strip():
        return {"source": "reddit", "status": "skipped", "reason": "no username"}
    u = username.strip()
    url = f"https://www.reddit.com/user/{u}/about.json"
    headers = {"User-Agent": USER_AGENT}
    try:
        r = await client.get(url, headers=headers, timeout=30.0)
        if r.status_code != 200:
            return {
                "source": "reddit",
                "status": "not_found" if r.status_code == 404 else "error",
                "http_status": r.status_code,
            }
        payload = r.json()
        data = payload.get("data", {})
        return {
            "source": "reddit",
            "status": "found",
            "username": data.get("name"),
            "created_utc": data.get("created_utc"),
            "link_karma": data.get("link_karma"),
            "comment_karma": data.get("comment_karma"),
            "is_gold": data.get("is_gold"),
            "icon_img": data.get("icon_img"),
        }
    except Exception as e:
        return {"source": "reddit", "status": "error", "error": str(e)}


def _run_sherlock(username: str) -> dict[str, Any]:
    """Run Sherlock CLI if installed; returns parsed JSON or error info."""
    exe = shutil.which("sherlock") or shutil.which("sherlock.exe")
    if not exe:
        return {
            "source": "sherlock",
            "status": "unavailable",
            "reason": "Sherlock CLI not found in PATH. Install: pip install sherlock-project",
        }
    try:
        proc = subprocess.run(
            [exe, username.strip(), "--json", "--timeout", "15", "--print-found"],
            capture_output=True,
            text=True,
            timeout=120,
            cwd=None,
        )
        out = proc.stdout.strip() or proc.stderr.strip()
        sites: list[dict[str, Any]] = []
        # Sherlock may print one JSON object per line or a single array
        for line in out.splitlines():
            line = line.strip()
            if not line.startswith("{"):
                continue
            try:
                obj = json.loads(line)
                if isinstance(obj, dict):
                    sites.append(obj)
            except json.JSONDecodeError:
                continue
        return {
            "source": "sherlock",
            "status": "ok" if sites or proc.returncode == 0 else "partial",
            "raw_returncode": proc.returncode,
            "sites": sites[:200],
            "hint": "Presence on listed sites is indicative; verify manually.",
        }
    except subprocess.TimeoutExpired:
        return {"source": "sherlock", "status": "error", "error": "timeout"}
    except Exception as e:
        return {"source": "sherlock", "status": "error", "error": str(e)}


async def _mock_restricted_platforms(username: str) -> dict[str, Any]:
    """Placeholder rows when official APIs are restricted — clearly labeled as mock."""
    if not username or not username.strip():
        return {"source": "restricted_platforms_mock", "status": "skipped"}
    u = username.strip()
    return {
        "source": "restricted_platforms_mock",
        "status": "mock",
        "disclaimer": "LinkedIn, Instagram, X/Twitter require official APIs or user consent; not queried live.",
        "suggested_manual_checks": [
            f"https://www.linkedin.com/search/results/people/?keywords={u}",
            f"https://www.instagram.com/{u}/",
            f"https://twitter.com/{u}",
        ],
    }


async def run_social_intel(username: str | None) -> dict[str, Any]:
    """Aggregate social intelligence for a username."""
    uname = (username or "").strip()
    result: dict[str, Any] = {
        "module": "social",
        "username": uname or None,
        "items": [],
    }

    async with httpx.AsyncClient() as client:
        gh, rd, mock = await asyncio.gather(
            _github_profile(uname, client),
            _reddit_about(uname, client),
            _mock_restricted_platforms(uname),
        )
    result["items"].extend([gh, rd, mock])

    loop = asyncio.get_event_loop()
    sherlock_result = await loop.run_in_executor(None, _run_sherlock, uname) if uname else {
        "source": "sherlock",
        "status": "skipped",
    }
    result["items"].append(sherlock_result)

    return result
