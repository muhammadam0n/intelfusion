"""Email OSINT: HIBP (optional key), DNS/MX validation, Holehe optional, mocks."""

from __future__ import annotations

import asyncio
import shutil
import subprocess
from typing import Any

import httpx
from email_validator import EmailNotValidError, validate_email

from config import HIBP_API_KEY, HUNTER_API_KEY, USER_AGENT


async def _hibp_breaches(email: str, client: httpx.AsyncClient) -> dict[str, Any]:
    if not HIBP_API_KEY:
        return {
            "source": "haveibeenpwned",
            "status": "mock",
            "disclaimer": "Set HIBP_API_KEY for live breach lookup (https://haveibeenpwned.com/API/Key).",
            "mock_breach_summary": "No live query performed without API key.",
        }
    url = f"https://haveibeenpwned.com/api/v3/breachedaccount/{email}"
    headers = {"hibp-api-key": HIBP_API_KEY, "User-Agent": USER_AGENT}
    try:
        r = await client.get(url, headers=headers, timeout=30.0)
        if r.status_code == 404:
            return {"source": "haveibeenpwned", "status": "clean", "breaches": []}
        if r.status_code != 200:
            return {
                "source": "haveibeenpwned",
                "status": "error",
                "http_status": r.status_code,
                "detail": r.text[:500],
            }
        breaches = r.json()
        normalized = [
            {
                "name": b.get("Name"),
                "title": b.get("Title"),
                "domain": b.get("Domain"),
                "breach_date": b.get("BreachDate"),
                "data_classes": b.get("DataClasses"),
            }
            for b in breaches
        ]
        return {"source": "haveibeenpwned", "status": "breached", "breaches": normalized}
    except Exception as e:
        return {"source": "haveibeenpwned", "status": "error", "error": str(e)}


async def _dns_mx(domain: str, client: httpx.AsyncClient) -> dict[str, Any]:
    """MX records via Cloudflare DNS-over-HTTPS (no dnspython)."""
    url = "https://cloudflare-dns.com/dns-query"
    try:
        r = await client.get(
            url,
            params={"name": domain, "type": "MX"},
            headers={"accept": "application/dns-json"},
            timeout=20.0,
        )
        if r.status_code != 200:
            return {"source": "dns_mx", "status": "error", "http_status": r.status_code}
        data = r.json()
        answers = data.get("Answer") or []
        records: list[tuple[int, str]] = []
        for a in answers:
            if a.get("type") == 15:
                parts = (a.get("data") or "").split()
                if len(parts) >= 2:
                    try:
                        pref = int(parts[0])
                        host = parts[1].rstrip(".").strip('"')
                        records.append((pref, host))
                    except ValueError:
                        continue
        records.sort(key=lambda x: x[0])
        return {"source": "dns_mx", "status": "ok", "mx_records": records[:10]}
    except Exception as e:
        return {"source": "dns_mx", "status": "error", "error": str(e)}


async def _hunter_domain(email: str, client: httpx.AsyncClient) -> dict[str, Any]:
    if not HUNTER_API_KEY:
        return {
            "source": "hunter_io",
            "status": "mock",
            "disclaimer": "Set HUNTER_API_KEY for Hunter.io verification.",
        }
    domain = email.split("@")[-1]
    url = f"https://api.hunter.io/v2/domain-search?domain={domain}&api_key={HUNTER_API_KEY}"
    try:
        r = await client.get(url, timeout=30.0)
        data = r.json()
        return {"source": "hunter_io", "status": "ok", "data": data.get("data", {})}
    except Exception as e:
        return {"source": "hunter_io", "status": "error", "error": str(e)}


def _run_holehe(email: str) -> dict[str, Any]:
    exe = shutil.which("holehe") or shutil.which("holehe.exe")
    if not exe:
        return {
            "source": "holehe",
            "status": "unavailable",
            "reason": "Holehe CLI not in PATH. pip install holehe",
        }
    try:
        proc = subprocess.run(
            [exe, email],
            capture_output=True,
            text=True,
            timeout=180,
        )
        return {
            "source": "holehe",
            "status": "ok",
            "stdout_tail": proc.stdout[-8000:] if proc.stdout else "",
            "stderr_tail": proc.stderr[-2000:] if proc.stderr else "",
        }
    except Exception as e:
        return {"source": "holehe", "status": "error", "error": str(e)}


def _zerobounce_mock(email: str) -> dict[str, Any]:
    """Lightweight validation without external paid API."""
    try:
        info = validate_email(email.strip(), check_deliverability=False)
        return {
            "source": "email_validation",
            "status": "ok",
            "normalized": info.normalized,
            "domain": info.domain,
            "local_part": info.local_part,
            "note": "Deliverability not verified (use ZeroBounce API in production with key).",
        }
    except EmailNotValidError as e:
        return {"source": "email_validation", "status": "invalid", "error": str(e)}


async def run_email_intel(email: str | None) -> dict[str, Any]:
    em = (email or "").strip()
    result: dict[str, Any] = {"module": "email", "email": em or None, "items": []}
    if not em:
        result["items"].append({"source": "summary", "status": "skipped", "reason": "no email"})
        return result

    result["items"].append(_zerobounce_mock(em))

    async with httpx.AsyncClient() as client:
        domain = em.split("@")[-1] if "@" in em else ""
        tasks = [_hibp_breaches(em, client), _hunter_domain(em, client)]
        if domain:
            tasks.append(_dns_mx(domain, client))
        gathered = await asyncio.gather(*tasks)
    result["items"].extend(gathered)

    loop = asyncio.get_event_loop()
    holehe = await loop.run_in_executor(None, _run_holehe, em)
    result["items"].append(holehe)

    return result
