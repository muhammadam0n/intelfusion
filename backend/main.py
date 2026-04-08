"""IntelFusion FastAPI application — OSINT aggregation API."""

from __future__ import annotations

import asyncio
import uuid
from pathlib import Path
from typing import Annotated, Any, Optional

from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel, Field

import database as db
from config import UPLOAD_DIR
from deps import get_current_user_id
from modules.domain import run_domain_intel
from modules.email import run_email_intel
from modules.image import analyze_image_file
from modules.ip import run_ip_intel
from modules.social import run_social_intel
from routers import auth_routes
from services.aggregator import aggregate
from services.pdf_report import build_pdf

app = FastAPI(title="IntelFusion OSINT API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router)


@app.on_event("startup")
async def startup() -> None:
    await db.init_db()


class InvestigateBody(BaseModel):
    username: Optional[str] = None
    email: Optional[str] = None
    ip: Optional[str] = None
    domain: Optional[str] = None
    image_path: Optional[str] = Field(None, description="Server path from prior upload")


@app.post("/api/investigate")
async def investigate_multipart(
    user_id: Annotated[int, Depends(get_current_user_id)],
    username: Optional[str] = Form(None),
    email: Optional[str] = Form(None),
    ip: Optional[str] = Form(None),
    domain: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
) -> JSONResponse:
    """Run all OSINT modules; optional image upload in same request."""
    inv_id = str(uuid.uuid4())
    image_path: Optional[str] = None

    if image and image.filename:
        ext = Path(image.filename).suffix.lower() or ".bin"
        safe_name = f"{inv_id}{ext}"
        dest = UPLOAD_DIR / safe_name
        try:
            content = await image.read()
            dest.write_bytes(content)
            image_path = str(dest)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Image save failed: {e}") from e

    has_text = any(
        [
            (username or "").strip(),
            (email or "").strip(),
            (ip or "").strip(),
            (domain or "").strip(),
        ]
    )
    if not has_text and not image_path:
        raise HTTPException(status_code=400, detail="Provide at least one of: username, email, ip, domain, or image.")

    input_data: dict[str, Any] = {
        "username": (username or "").strip() or None,
        "email": (email or "").strip() or None,
        "ip": (ip or "").strip() or None,
        "domain": (domain or "").strip() or None,
        "image_path": image_path,
    }

    await db.save_investigation(inv_id, input_data, status="running", user_id=user_id)

    try:
        social, email_m, ip_m, domain_m, image_m = await asyncio.gather(
            run_social_intel(input_data.get("username")),
            run_email_intel(input_data.get("email")),
            run_ip_intel(input_data.get("ip")),
            run_domain_intel(input_data.get("domain"), input_data.get("email")),
            analyze_image_file(image_path),
            return_exceptions=True,
        )

        modules: dict[str, Any] = {}
        for name, result in (
            ("social", social),
            ("email", email_m),
            ("ip", ip_m),
            ("domain", domain_m),
            ("image", image_m),
        ):
            if isinstance(result, Exception):
                modules[name] = {"module": name, "items": [], "error": str(result)}
            else:
                modules[name] = result

        agg = aggregate(input_data, modules)
        await db.save_investigation(inv_id, input_data, modules=modules, aggregated=agg, status="complete", user_id=user_id)

        return JSONResponse(
            {
                "id": inv_id,
                "input": input_data,
                "modules": modules,
                "aggregated": agg,
                "status": "complete",
            }
        )
    except Exception as e:
        await db.save_investigation(inv_id, input_data, status=f"error: {e}", user_id=user_id)
        raise HTTPException(status_code=500, detail=str(e)) from e


@app.post("/api/investigate/json")
async def investigate_json(
    user_id: Annotated[int, Depends(get_current_user_id)],
    body: InvestigateBody,
) -> JSONResponse:
    """JSON-only investigation (no file upload)."""
    inv_id = str(uuid.uuid4())
    input_data = {
        "username": body.username,
        "email": body.email,
        "ip": body.ip,
        "domain": body.domain,
        "image_path": body.image_path,
    }
    has_any = any(
        filter(
            None,
            [
                (body.username or "").strip(),
                (body.email or "").strip(),
                (body.ip or "").strip(),
                (body.domain or "").strip(),
                body.image_path,
            ],
        )
    )
    if not has_any:
        raise HTTPException(
            status_code=400,
            detail="Provide at least one of: username, email, ip, domain, or image_path.",
        )
    await db.save_investigation(inv_id, input_data, status="running", user_id=user_id)
    try:
        social, email_m, ip_m, domain_m, image_m = await asyncio.gather(
            run_social_intel(input_data.get("username")),
            run_email_intel(input_data.get("email")),
            run_ip_intel(input_data.get("ip")),
            run_domain_intel(input_data.get("domain"), input_data.get("email")),
            analyze_image_file(input_data.get("image_path")),
            return_exceptions=True,
        )
        modules: dict[str, Any] = {}
        for name, result in (
            ("social", social),
            ("email", email_m),
            ("ip", ip_m),
            ("domain", domain_m),
            ("image", image_m),
        ):
            if isinstance(result, Exception):
                modules[name] = {"module": name, "items": [], "error": str(result)}
            else:
                modules[name] = result
        agg = aggregate(input_data, modules)
        await db.save_investigation(inv_id, input_data, modules=modules, aggregated=agg, status="complete", user_id=user_id)
        return JSONResponse(
            {"id": inv_id, "input": input_data, "modules": modules, "aggregated": agg, "status": "complete"}
        )
    except Exception as e:
        await db.save_investigation(inv_id, input_data, status=f"error: {e}", user_id=user_id)
        raise HTTPException(status_code=500, detail=str(e)) from e


@app.get("/api/investigations/{inv_id}")
async def get_investigation(
    inv_id: str,
    user_id: Annotated[int, Depends(get_current_user_id)],
) -> JSONResponse:
    row = await db.get_investigation(inv_id, user_id=user_id)
    if not row:
        raise HTTPException(status_code=404, detail="Not found")
    return JSONResponse(row)


@app.get("/api/investigations")
async def list_investigations(
    user_id: Annotated[int, Depends(get_current_user_id)],
    limit: int = 50,
) -> JSONResponse:
    rows = await db.list_investigations(limit=limit, user_id=user_id)
    return JSONResponse({"items": rows})


@app.get("/api/report/{inv_id}/pdf")
async def download_pdf(
    inv_id: str,
    user_id: Annotated[int, Depends(get_current_user_id)],
) -> StreamingResponse:
    row = await db.get_investigation(inv_id, user_id=user_id)
    if not row or not row.get("aggregated"):
        raise HTTPException(status_code=404, detail="Investigation or aggregated data not found")
    pdf_bytes = build_pdf(inv_id, row["input"], row["aggregated"])
    return StreamingResponse(
        iter([pdf_bytes]),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="intelfusion-{inv_id}.pdf"'},
    )


@app.post("/api/upload/image")
async def upload_image_only(
    user_id: Annotated[int, Depends(get_current_user_id)],
    image: UploadFile = File(...),
) -> JSONResponse:
    """Standalone image upload; returns path for use with POST /api/investigate/json."""
    _ = user_id
    inv_id = str(uuid.uuid4())
    if not image.filename:
        raise HTTPException(status_code=400, detail="No filename")
    ext = Path(image.filename).suffix.lower() or ".bin"
    dest = UPLOAD_DIR / f"{inv_id}{ext}"
    try:
        dest.write_bytes(await image.read())
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    return JSONResponse({"id": inv_id, "image_path": str(dest)})


@app.get("/health")
async def health() -> JSONResponse:
    try:
        await db.check_database()
    except Exception as e:
        return JSONResponse(
            {"status": "error", "service": "intelfusion", "database": f"unavailable: {e}"},
            status_code=503,
        )
    return JSONResponse({"status": "ok", "service": "intelfusion", "database": "ok"})


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
