"""PDF investigation reports via ReportLab."""

from __future__ import annotations

import io
from typing import Any

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


def build_pdf(inv_id: str, input_data: dict[str, Any], aggregated: dict[str, Any]) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=72,
        leftMargin=72,
        topMargin=72,
        bottomMargin=72,
    )
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "CustomTitle",
        parent=styles["Heading1"],
        fontSize=18,
        spaceAfter=12,
        textColor=colors.HexColor("#1e3a5f"),
    )
    h2 = ParagraphStyle("H2", parent=styles["Heading2"], fontSize=13, spaceBefore=10, spaceAfter=6)
    body = styles["Normal"]

    story: list[Any] = []
    story.append(Paragraph("IntelFusion Investigation Report", title_style))
    story.append(Paragraph(f"<b>Investigation ID:</b> {inv_id}", body))
    story.append(Spacer(1, 0.15 * inch))

    story.append(Paragraph("<b>Target inputs</b>", h2))
    for k in ("username", "email", "ip", "domain"):
        v = input_data.get(k)
        if v:
            story.append(Paragraph(f"{k}: {v}", body))
    if input_data.get("image_path"):
        story.append(Paragraph("Image: uploaded file analyzed", body))
    story.append(Spacer(1, 0.1 * inch))

    summ = aggregated.get("summary") or {}
    story.append(Paragraph("<b>Summary</b>", h2))
    story.append(Paragraph(f"Total normalized items: {summ.get('total_items', 0)}", body))
    mc = summ.get("module_counts") or {}
    if mc:
        data = [["Module", "Items"]] + [[k, str(v)] for k, v in mc.items()]
        t = Table(data, colWidths=[2.5 * inch, 1 * inch])
        t.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#e8eef5")),
                    ("GRID", (0, 0), (-1, -1), 0.25, colors.grey),
                    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ]
            )
        )
        story.append(t)
    story.append(Spacer(1, 0.15 * inch))

    modules = aggregated.get("modules") or {}
    for mod_name in ("social", "email", "ip", "domain", "image"):
        block = modules.get(mod_name) or {}
        items = block.get("items") or []
        story.append(Paragraph(f"<b>Module: {mod_name.upper()}</b>", h2))
        if not items:
            story.append(Paragraph("No data.", body))
            continue
        for idx, it in enumerate(items[:40], 1):
            src = it.get("source", "?")
            status = it.get("status", "")
            line = f"{idx}. [{src}] status={status}"
            story.append(Paragraph(line, body))
            detail = _short_detail(it)
            if detail:
                story.append(Paragraph(f"&nbsp;&nbsp;&nbsp;{detail}", body))
        if len(items) > 40:
            story.append(Paragraph(f"... ({len(items) - 40} more rows omitted)", body))
        story.append(Spacer(1, 0.08 * inch))

    story.append(Paragraph(
        "<i>IntelFusion aggregates publicly available or user-authorized data only. "
        "Verify findings independently before operational use.</i>",
        body,
    ))

    doc.build(story)
    pdf = buffer.getvalue()
    buffer.close()
    return pdf


def _short_detail(it: dict[str, Any]) -> str:
    parts: list[str] = []
    for key in ("error", "disclaimer", "reason", "note", "hint"):
        v = it.get(key)
        if v and isinstance(v, str) and len(v) < 400:
            parts.append(f"{key}: {v}")
    if not parts and it.get("data"):
        parts.append(str(it.get("data"))[:300])
    return " | ".join(parts[:2])
