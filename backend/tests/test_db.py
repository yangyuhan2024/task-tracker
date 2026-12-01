"""Tests for the database layer. These need only Python and pytest."""

import pytest

from app import db


@pytest.fixture
def db_path(tmp_path):
    path = str(tmp_path / "test.db")
    db.init_db(path)
    return path


def test_starts_empty(db_path):
    assert db.list_tasks(db_path) == []


def test_create_and_list_newest_first(db_path):
    first = db.create_task("First", db_path)
    second = db.create_task("Second", db_path)

    tasks = db.list_tasks(db_path)

    assert [t["id"] for t in tasks] == [second["id"], first["id"]]
    assert tasks[0] == {**second, "done": False}


def test_update_done_and_title(db_path):
    task = db.create_task("Buy milk", db_path)

    updated = db.update_task(task["id"], done=True, db_path=db_path)
    assert updated["done"] is True

    renamed = db.update_task(task["id"], title="Buy oat milk", db_path=db_path)
    assert renamed["title"] == "Buy oat milk"
    assert renamed["done"] is True  # unchanged


def test_update_missing_task_returns_none(db_path):
    assert db.update_task("no-such-id", done=True, db_path=db_path) is None


def test_delete(db_path):
    task = db.create_task("Old task", db_path)

    assert db.delete_task(task["id"], db_path) is True
    assert db.delete_task(task["id"], db_path) is False
    assert db.list_tasks(db_path) == []


def test_clear_completed(db_path):
    a = db.create_task("A", db_path)
    db.create_task("B", db_path)
    db.update_task(a["id"], done=True, db_path=db_path)

    assert db.clear_completed(db_path) == 1
    assert [t["title"] for t in db.list_tasks(db_path)] == ["B"]
