"""Normalize and merge module outputs; light deduplication by source key."""

from __future__ import annotations

import hashlib
import json
from typing import Any


def _fingerprint(obj: Any) -> str:
    try:
        return hashlib.sha256(json.dumps(obj, sort_keys=True, default=str).encode()).hexdigest()[:16]
    except Exception:
        return hashlib.sha256(str(obj).encode()).hexdigest()[:16]


def _collect_sources(items: list[dict[str, Any]]) -> list[str]:
    sources: list[str] = []
    for it in items:
        s = it.get("source")
        if isinstance(s, str):
            sources.append(s)
    return sources


def aggregate(
    input_payload: dict[str, Any],
    modules: dict[str, Any],
) -> dict[str, Any]:
    """
    modules keys: social, email, ip, domain, image
    Each value has shape { module, items: [...], ... }
    """
    normalized_modules: dict[str, Any] = {}
    all_items: list[dict[str, Any]] = []
    source_tags: set[str] = set()
    fingerprints: set[str] = set()

    for key in ("social", "email", "ip", "domain", "image"):
        block = modules.get(key) or {}
        items = list(block.get("items") or [])
        tagged: list[dict[str, Any]] = []
        for it in items:
            if not isinstance(it, dict):
                continue
            enriched = {**it, "module_tag": key}
            fp = _fingerprint(enriched)
            if fp in fingerprints:
                continue
            fingerprints.add(fp)
            tagged.append(enriched)
            src = it.get("source")
            if isinstance(src, str):
                source_tags.add(f"{key}:{src}")
        normalized_modules[key] = {**block, "items": tagged}
        all_items.extend(tagged)

    summary = {
        "inputs": {
            "username": input_payload.get("username"),
            "email": input_payload.get("email"),
            "ip": input_payload.get("ip"),
            "domain": input_payload.get("domain"),
            "image_saved": bool(input_payload.get("image_path")),
        },
        "module_counts": {k: len((normalized_modules.get(k) or {}).get("items") or []) for k in normalized_modules},
        "sources": sorted(source_tags),
        "total_items": len(all_items),
    }

    chart_hints = {
        "by_module": summary["module_counts"],
        "status_mix": _status_mix(all_items),
    }

    return {
        "version": 1,
        "summary": summary,
        "modules": normalized_modules,
        "flat_items": all_items,
        "charts": chart_hints,
    }


def _status_mix(items: list[dict[str, Any]]) -> dict[str, int]:
    mix: dict[str, int] = {}
    for it in items:
        st = it.get("status")
        key = str(st) if st is not None else "unknown"
        mix[key] = mix.get(key, 0) + 1
    return mix
