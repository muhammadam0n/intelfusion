"""Shared aiosqlite connections (timeouts + pragmas)."""

from contextlib import asynccontextmanager

import aiosqlite

from config import DB_PATH, SQLITE_CONNECT_KWARGS


async def _apply_connection_pragmas(db: aiosqlite.Connection) -> None:
    await db.execute("PRAGMA busy_timeout=30000")
    await db.execute("PRAGMA foreign_keys=ON")


@asynccontextmanager
async def open_db():
    async with aiosqlite.connect(DB_PATH, **SQLITE_CONNECT_KWARGS) as db:
        await _apply_connection_pragmas(db)
        yield db
