"""SQLite persistence for investigations."""

import json
from datetime import datetime, timezone
from typing import Any, Optional

import aiosqlite

from db_conn import open_db
from users_db import ensure_users_table, migrate_investigations_user_id


SCHEMA = """
CREATE TABLE IF NOT EXISTS investigations (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    input_json TEXT NOT NULL,
    modules_json TEXT,
    aggregated_json TEXT,
    status TEXT NOT NULL DEFAULT 'pending'
);
"""


async def init_db() -> None:
    async with open_db() as db:
        await db.execute("PRAGMA journal_mode=WAL")
        await db.execute(SCHEMA)
        await ensure_users_table(db)
        await migrate_investigations_user_id(db)
        await db.commit()


async def check_database() -> None:
    """Raises if the SQLite file cannot be read/written."""
    async with open_db() as db:
        cur = await db.execute("SELECT 1")
        row = await cur.fetchone()
        if row is None:
            raise RuntimeError("SQLite returned no row for health check")


async def save_investigation(
    inv_id: str,
    input_data: dict[str, Any],
    modules: Optional[dict[str, Any]] = None,
    aggregated: Optional[dict[str, Any]] = None,
    status: str = "complete",
    user_id: Optional[int] = None,
) -> None:
    now = datetime.now(timezone.utc).isoformat()
    async with open_db() as db:
        await db.execute(
            """
            INSERT INTO investigations (id, created_at, input_json, modules_json, aggregated_json, status, user_id)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                modules_json = COALESCE(excluded.modules_json, investigations.modules_json),
                aggregated_json = COALESCE(excluded.aggregated_json, investigations.aggregated_json),
                status = excluded.status,
                user_id = COALESCE(excluded.user_id, investigations.user_id)
            """,
            (
                inv_id,
                now,
                json.dumps(input_data),
                json.dumps(modules) if modules is not None else None,
                json.dumps(aggregated) if aggregated is not None else None,
                status,
                user_id,
            ),
        )
        await db.commit()


async def get_investigation(inv_id: str, user_id: Optional[int] = None) -> Optional[dict[str, Any]]:
    async with open_db() as db:
        db.row_factory = aiosqlite.Row
        cur = await db.execute(
            "SELECT id, created_at, input_json, modules_json, aggregated_json, status, user_id FROM investigations WHERE id = ?",
            (inv_id,),
        )
        row = await cur.fetchone()
        if not row:
            return None
        if user_id is not None and row["user_id"] is not None and int(row["user_id"]) != user_id:
            return None
        if user_id is not None and row["user_id"] is None:
            return None
        return {
            "id": row["id"],
            "created_at": row["created_at"],
            "input": json.loads(row["input_json"]),
            "modules": json.loads(row["modules_json"]) if row["modules_json"] else None,
            "aggregated": json.loads(row["aggregated_json"]) if row["aggregated_json"] else None,
            "status": row["status"],
        }


async def list_investigations(limit: int = 50, user_id: Optional[int] = None) -> list[dict[str, Any]]:
    async with open_db() as db:
        db.row_factory = aiosqlite.Row
        if user_id is not None:
            cur = await db.execute(
                """
                SELECT id, created_at, input_json, status FROM investigations
                WHERE user_id = ?
                ORDER BY created_at DESC LIMIT ?
                """,
                (user_id, limit),
            )
        else:
            cur = await db.execute(
                "SELECT id, created_at, input_json, status FROM investigations ORDER BY created_at DESC LIMIT ?",
                (limit,),
            )
        rows = await cur.fetchall()
        return [
            {
                "id": r["id"],
                "created_at": r["created_at"],
                "input": json.loads(r["input_json"]),
                "status": r["status"],
            }
            for r in rows
        ]
