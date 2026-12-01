"""Database layer: all SQL for tasks lives here.

Uses SQLite, which comes with Python, so there is nothing extra to install.
Each function opens its own short connection, which keeps things simple and
safe when FastAPI handles several requests at once.
"""

import os
import sqlite3
import time
import uuid
from contextlib import contextmanager
from pathlib import Path
from typing import Optional

# By default the database file sits in the backend folder.
# Set the TASKS_DB environment variable to use another file (tests do this).
DEFAULT_DB = Path(__file__).resolve().parent.parent / "tasks.db"


def get_db_path() -> str:
    return os.environ.get("TASKS_DB", str(DEFAULT_DB))


@contextmanager
def connect(db_path: Optional[str] = None):
    conn = sqlite3.connect(db_path or get_db_path())
    conn.row_factory = sqlite3.Row  # rows behave like dictionaries
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db(db_path: Optional[str] = None) -> None:
    """Create the tasks table if it does not exist yet."""
    with connect(db_path) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS tasks (
                id         TEXT PRIMARY KEY,
                title      TEXT NOT NULL,
                done       INTEGER NOT NULL DEFAULT 0,
                created_at INTEGER NOT NULL
            )
            """
        )


def _to_dict(row: sqlite3.Row) -> dict:
    # The front end expects camelCase field names, so convert here.
    return {
        "id": row["id"],
        "title": row["title"],
        "done": bool(row["done"]),
        "createdAt": row["created_at"],
    }


def list_tasks(db_path: Optional[str] = None) -> list[dict]:
    """Return all tasks, newest first."""
    with connect(db_path) as conn:
        rows = conn.execute(
            "SELECT * FROM tasks ORDER BY created_at DESC, rowid DESC"
        ).fetchall()
    return [_to_dict(row) for row in rows]


def get_task(task_id: str, db_path: Optional[str] = None) -> Optional[dict]:
    with connect(db_path) as conn:
        row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    return _to_dict(row) if row else None


def create_task(title: str, db_path: Optional[str] = None) -> dict:
    task_id = str(uuid.uuid4())
    created_at = int(time.time() * 1000)  # milliseconds, like Date.now() in JS
    with connect(db_path) as conn:
        conn.execute(
            "INSERT INTO tasks (id, title, done, created_at) VALUES (?, ?, 0, ?)",
            (task_id, title, created_at),
        )
    return {"id": task_id, "title": title, "done": False, "createdAt": created_at}


def update_task(
    task_id: str,
    title: Optional[str] = None,
    done: Optional[bool] = None,
    db_path: Optional[str] = None,
) -> Optional[dict]:
    """Change the title and/or done flag. Returns None if the task does not exist."""
    with connect(db_path) as conn:
        if title is not None:
            conn.execute("UPDATE tasks SET title = ? WHERE id = ?", (title, task_id))
        if done is not None:
            conn.execute("UPDATE tasks SET done = ? WHERE id = ?", (int(done), task_id))
    return get_task(task_id, db_path)


def delete_task(task_id: str, db_path: Optional[str] = None) -> bool:
    """Delete one task. Returns False if it did not exist."""
    with connect(db_path) as conn:
        cursor = conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    return cursor.rowcount > 0


def clear_completed(db_path: Optional[str] = None) -> int:
    """Delete all completed tasks and return how many were removed."""
    with connect(db_path) as conn:
        cursor = conn.execute("DELETE FROM tasks WHERE done = 1")
    return cursor.rowcount
