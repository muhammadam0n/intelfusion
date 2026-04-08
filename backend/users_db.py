"""User persistence (SQLite)."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Optional

import aiosqlite

from config import DB_PATH

USERS_SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
);
"""


async def ensure_users_table(conn: aiosqlite.Connection) -> None:
    await conn.execute(USERS_SCHEMA)


async def migrate_investigations_user_id(conn: aiosqlite.Connection) -> None:
    cur = await conn.execute("PRAGMA table_info(investigations)")
    rows = await cur.fetchall()
    cols = {r[1] for r in rows}
    if "user_id" not in cols:
        await conn.execute("ALTER TABLE investigations ADD COLUMN user_id INTEGER")


async def create_user(name: str, email: str, password_hash: str) -> int:
    now = datetime.now(timezone.utc).isoformat()
    email_norm = email.strip().lower()
    async with aiosqlite.connect(DB_PATH) as db:
        await ensure_users_table(db)
        try:
            cur = await db.execute(
                "INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)",
                (name.strip(), email_norm, password_hash, now),
            )
            await db.commit()
            return int(cur.lastrowid)
        except aiosqlite.IntegrityError:
            raise ValueError("email_taken") from None


async def get_user_by_email(email: str) -> Optional[dict[str, Any]]:
    email_norm = email.strip().lower()
    async with aiosqlite.connect(DB_PATH) as db:
        await ensure_users_table(db)
        db.row_factory = aiosqlite.Row
        cur = await db.execute(
            "SELECT id, name, email, password_hash, created_at FROM users WHERE email = ?",
            (email_norm,),
        )
        row = await cur.fetchone()
        if not row:
            return None
        return dict(row)


async def get_user_by_id(user_id: int) -> Optional[dict[str, Any]]:
    async with aiosqlite.connect(DB_PATH) as db:
        await ensure_users_table(db)
        db.row_factory = aiosqlite.Row
        cur = await db.execute(
            "SELECT id, name, email, password_hash, created_at FROM users WHERE id = ?",
            (user_id,),
        )
        row = await cur.fetchone()
        if not row:
            return None
        return dict(row)


async def update_user_profile(user_id: int, name: Optional[str] = None, email: Optional[str] = None) -> None:
    async with aiosqlite.connect(DB_PATH) as db:
        await ensure_users_table(db)
        if name is not None:
            await db.execute("UPDATE users SET name = ? WHERE id = ?", (name.strip(), user_id))
        if email is not None:
            email_norm = email.strip().lower()
            try:
                await db.execute("UPDATE users SET email = ? WHERE id = ?", (email_norm, user_id))
            except aiosqlite.IntegrityError:
                raise ValueError("email_taken") from None
        await db.commit()


async def update_user_password(user_id: int, password_hash: str) -> None:
    async with aiosqlite.connect(DB_PATH) as db:
        await ensure_users_table(db)
        await db.execute("UPDATE users SET password_hash = ? WHERE id = ?", (password_hash, user_id))
        await db.commit()
