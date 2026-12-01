"""Tests for the REST API, using FastAPI's TestClient (no real server needed)."""

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client(tmp_path, monkeypatch):
    # Each test gets its own empty database file.
    monkeypatch.setenv("TASKS_DB", str(tmp_path / "api-test.db"))
    with TestClient(app) as test_client:  # "with" runs the startup code
        yield test_client


def test_health(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_create_and_list(client):
    response = client.post("/api/tasks", json={"title": "  Write README  "})

    assert response.status_code == 201
    task = response.json()
    assert task["title"] == "Write README"  # spaces trimmed
    assert task["done"] is False

    assert client.get("/api/tasks").json() == [task]


@pytest.mark.parametrize("title", ["", "   "])
def test_rejects_empty_title(client, title):
    response = client.post("/api/tasks", json={"title": title})
    assert response.status_code == 422
    assert client.get("/api/tasks").json() == []


def test_mark_done(client):
    task = client.post("/api/tasks", json={"title": "Buy milk"}).json()

    response = client.patch(f"/api/tasks/{task['id']}", json={"done": True})

    assert response.status_code == 200
    assert response.json()["done"] is True


def test_delete(client):
    task = client.post("/api/tasks", json={"title": "Old task"}).json()

    assert client.delete(f"/api/tasks/{task['id']}").status_code == 204
    assert client.get("/api/tasks").json() == []


def test_unknown_task_returns_404(client):
    assert client.patch("/api/tasks/nope", json={"done": True}).status_code == 404
    assert client.delete("/api/tasks/nope").status_code == 404


def test_clear_completed(client):
    a = client.post("/api/tasks", json={"title": "A"}).json()
    client.post("/api/tasks", json={"title": "B"})
    client.patch(f"/api/tasks/{a['id']}", json={"done": True})

    response = client.post("/api/tasks/clear-completed")

    assert response.json() == {"deleted": 1}
    assert [t["title"] for t in client.get("/api/tasks").json()] == ["B"]
