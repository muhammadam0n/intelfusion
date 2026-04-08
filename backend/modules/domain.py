"""Corporate / domain OSINT: WHOIS, crt.sh, mock SECP Pakistan lookup."""

from __future__ import annotations

import asyncio
import json
from concurrent.futures import ThreadPoolExecutor
from typing import Any

import httpx
import whois

_executor = ThreadPoolExecutor(max_workers=4)


def _whois_lookup(domain: str) -> dict[str, Any]:
    try:
        w = whois.whois(domain)
        if isinstance(w, list):
            w = w[0]
        def _g(attr: str) -> Any:
            val = getattr(w, attr, None)
            if isinstance(val, list):
                return val[0] if val else None
            return val
        return {
            "source": "whois",
            "status": "ok",
            "domain_name": _g("domain_name"),
            "registrar": _g("registrar"),
            "creation_date": str(_g("creation_date")) if _g("creation_date") else None,
            "expiration_date": str(_g("expiration_date")) if _g("expiration_date") else None,
            "name_servers": _g("name_servers"),
            "emails": _g("emails"),
            "org": _g("org"),
            "country": _g("country"),
        }
    except Exception as e:
        return {"source": "whois", "status": "error", "error": str(e)}


async def _crt_subdomains(domain: str, client: httpx.AsyncClient) -> dict[str, Any]:
    url = f"https://crt.sh/?q=%25.{domain}&output=json"
    try:
        r = await client.get(url, timeout=60.0)
        if r.status_code != 200:
            return {"source": "crt_sh", "status": "error", "http_status": r.status_code}
        rows = r.json()
        names: set[str] = set()
        for row in rows[:500]:
            n = row.get("name_value") or ""
            for part in n.split("\n"):
                part = part.strip().lower()
                if part:
                    names.add(part)
        return {
            "source": "crt_sh",
            "status": "ok",
            "unique_names_sample": sorted(names)[:100],
            "total_rows_seen": len(rows),
        }
    except json.JSONDecodeError:
        return {"source": "crt_sh", "status": "error", "error": "invalid json from crt.sh"}
    except Exception as e:
        return {"source": "crt_sh", "status": "error", "error": str(e)}


def _mock_secp_pakistan(query_name: str, email: str | None) -> dict[str, Any]:
    """Mock SECP-style company hint — no live scraping; clearly labeled."""
    return {
        "source": "secp_pakistan_mock",
        "status": "mock",
        "disclaimer": "Live SECP eServices requires manual search (https://eservices.secp.gov.pk/).",
        "search_hints": {
            "company_name_keywords": query_name[:80] if query_name else None,
            "email_domain_affiliation": (email or "").split("@")[-1] if email and "@" in email else None,
        },
        "note": "Automated SECP registry scraping is not implemented; use official portal for authoritative records.",
    }


async def run_domain_intel(domain: str | None, context_email: str | None = None) -> dict[str, Any]:
    d = (domain or "").strip().lower()
    result: dict[str, Any] = {
        "module": "domain",
        "domain": d or None,
        "items": [],
    }
    if not d:
        result["items"].append({"source": "summary", "status": "skipped", "reason": "no domain"})
        return result

    loop = asyncio.get_event_loop()
    whois_data = await loop.run_in_executor(_executor, _whois_lookup, d)
    result["items"].append(whois_data)

    async with httpx.AsyncClient() as client:
        crt = await _crt_subdomains(d, client)
    result["items"].append(crt)
    result["items"].append(_mock_secp_pakistan(d, context_email))

    return result
