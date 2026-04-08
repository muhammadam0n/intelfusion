"""IP & network OSINT: ip-api / ipinfo, Shodan, IPQS with mocks when keys missing."""

from __future__ import annotations

import asyncio
from typing import Any

import httpx

from config import IPINFO_TOKEN, IPQS_API_KEY, SHODAN_API_KEY, USER_AGENT


async def _ip_api_free(ip: str, client: httpx.AsyncClient) -> dict[str, Any]:
    """Public ip-api.com (no key, HTTP)."""
    url = f"http://ip-api.com/json/{ip}?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,asname,reverse,mobile,proxy,hosting,query"
    try:
        r = await client.get(url, timeout=20.0)
        data = r.json()
        if data.get("status") != "success":
            return {"source": "ip_api", "status": "error", "detail": data}
        return {
            "source": "ip_api",
            "status": "ok",
            "country": data.get("country"),
            "region": data.get("regionName"),
            "city": data.get("city"),
            "lat": data.get("lat"),
            "lon": data.get("lon"),
            "isp": data.get("isp"),
            "org": data.get("org"),
            "as": data.get("as"),
            "reverse_dns": data.get("reverse"),
            "mobile": data.get("mobile"),
            "proxy": data.get("proxy"),
            "hosting": data.get("hosting"),
        }
    except Exception as e:
        return {"source": "ip_api", "status": "error", "error": str(e)}


async def _ipinfo(ip: str, client: httpx.AsyncClient) -> dict[str, Any]:
    if not IPINFO_TOKEN:
        return {
            "source": "ipinfo",
            "status": "mock",
            "disclaimer": "Set IPINFO_TOKEN for ipinfo.io enriched data.",
        }
    url = f"https://ipinfo.io/{ip}?token={IPINFO_TOKEN}"
    try:
        r = await client.get(url, headers={"User-Agent": USER_AGENT}, timeout=20.0)
        if r.status_code != 200:
            return {"source": "ipinfo", "status": "error", "http_status": r.status_code}
        return {"source": "ipinfo", "status": "ok", "data": r.json()}
    except Exception as e:
        return {"source": "ipinfo", "status": "error", "error": str(e)}


async def _shodan_host(ip: str, client: httpx.AsyncClient) -> dict[str, Any]:
    if not SHODAN_API_KEY:
        return {
            "source": "shodan",
            "status": "mock",
            "disclaimer": "Set SHODAN_API_KEY for open port and service intelligence.",
            "mock_open_ports_hint": "Example: 80, 443 when live data available.",
        }
    url = f"https://api.shodan.io/shodan/host/{ip}?key={SHODAN_API_KEY}"
    try:
        r = await client.get(url, timeout=30.0)
        if r.status_code != 200:
            return {"source": "shodan", "status": "error", "http_status": r.status_code, "body": r.text[:300]}
        data = r.json()
        ports = data.get("ports") or []
        return {
            "source": "shodan",
            "status": "ok",
            "ports": ports,
            "hostnames": data.get("hostnames"),
            "tags": data.get("tags"),
            "org": data.get("org"),
            "isp": data.get("isp"),
        }
    except Exception as e:
        return {"source": "shodan", "status": "error", "error": str(e)}


async def _ipqs(ip: str, client: httpx.AsyncClient) -> dict[str, Any]:
    if not IPQS_API_KEY:
        return {
            "source": "ipqualityscore",
            "status": "mock",
            "disclaimer": "Set IPQS_API_KEY for fraud/VPN/proxy scoring.",
            "proxy_vpn_detection": "Use ip_api proxy/hosting flags as coarse signals without IPQS.",
        }
    url = f"https://www.ipqualityscore.com/api/json/ip/{IPQS_API_KEY}/{ip}"
    try:
        r = await client.get(url, timeout=25.0)
        return {"source": "ipqualityscore", "status": "ok", "data": r.json()}
    except Exception as e:
        return {"source": "ipqualityscore", "status": "error", "error": str(e)}


async def run_ip_intel(ip: str | None) -> dict[str, Any]:
    addr = (ip or "").strip()
    out: dict[str, Any] = {"module": "ip", "ip": addr or None, "items": []}
    if not addr:
        out["items"].append({"source": "summary", "status": "skipped", "reason": "no ip"})
        return out

    async with httpx.AsyncClient() as client:
        ip_api, info, shodan, iqs = await asyncio.gather(
            _ip_api_free(addr, client),
            _ipinfo(addr, client),
            _shodan_host(addr, client),
            _ipqs(addr, client),
        )
    out["items"].extend([ip_api, info, shodan, iqs])
    return out
