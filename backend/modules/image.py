"""Image analysis: EXIF, OpenCV face detection, mock reverse image search."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image
from PIL.ExifTags import TAGS


def _exif_data(path: Path) -> dict[str, Any]:
    out: dict[str, Any] = {}
    try:
        img = Image.open(path)
        exif = img.getexif()
        if not exif:
            return {"source": "exif", "status": "empty", "message": "No EXIF or unsupported format"}
        for k, v in exif.items():
            tag = TAGS.get(k, k)
            try:
                if isinstance(v, bytes):
                    out[str(tag)] = f"<bytes len={len(v)}>"
                else:
                    out[str(tag)] = str(v)[:500]
            except Exception:
                out[str(tag)] = "<unserializable>"
        return {"source": "exif", "status": "ok", "fields": out}
    except Exception as e:
        return {"source": "exif", "status": "error", "error": str(e)}


def _face_detection(path: Path) -> dict[str, Any]:
    try:
        import cv2

        data = np.fromfile(str(path), dtype=np.uint8)
        img = cv2.imdecode(data, cv2.IMREAD_COLOR)
        if img is None:
            return {"source": "face_detection", "status": "error", "error": "Could not decode image"}
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        cascade_path = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
        face_cascade = cv2.CascadeClassifier(cascade_path)
        faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))
        regions = [{"x": int(x), "y": int(y), "w": int(w), "h": int(h)} for (x, y, w, h) in faces]
        return {
            "source": "face_detection",
            "status": "ok",
            "face_count": len(regions),
            "regions": regions[:20],
            "library": "OpenCV Haar cascades",
        }
    except Exception as e:
        return {"source": "face_detection", "status": "error", "error": str(e)}


def _mock_reverse_search(_path: Path) -> dict[str, Any]:
    return {
        "source": "reverse_image_search",
        "status": "mock",
        "disclaimer": "No third-party reverse image API configured; matches are illustrative only.",
        "mock_possible_matches": [
            {"title": "No automated matches", "url": None, "confidence": 0.0},
        ],
    }


def _scene_stub() -> dict[str, Any]:
    return {
        "source": "scene_classification",
        "status": "optional_stub",
        "message": "Optional YOLO/CLIP integration not enabled in this prototype.",
    }


async def analyze_image_file(file_path: str | None) -> dict[str, Any]:
    result: dict[str, Any] = {
        "module": "image",
        "file_path": file_path,
        "items": [],
    }
    if not file_path:
        result["items"].append({"source": "summary", "status": "skipped", "reason": "no image uploaded"})
        return result

    path = Path(file_path)
    if not path.is_file():
        result["items"].append({"source": "summary", "status": "error", "error": "file missing"})
        return result

    result["items"].append(_exif_data(path))
    result["items"].append(_face_detection(path))
    result["items"].append(_mock_reverse_search(path))
    result["items"].append(_scene_stub())

    result["summary"] = {
        "exif_present": any(
            i.get("source") == "exif" and i.get("status") == "ok" for i in result["items"]
        ),
        "faces_detected": next(
            (i.get("face_count") for i in result["items"] if i.get("source") == "face_detection"),
            None,
        ),
    }
    return result
