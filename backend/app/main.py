"""The REST API. Start it with:  python3 -m uvicorn app.main:app --reload"""

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware

from . import db
from .models import Task, TaskCreate, TaskUpdate


@asynccontextmanager
async def lifespan(app: FastAPI):
    db.init_db()  # make sure the table exists before the first request
    yield


app = FastAPI(title="Task Tracker API", version="1.0.0", lifespan=lifespan)

# The React app runs on a different port (5173 in dev, 4173 in preview),
# so the browser needs CORS permission to call this API.
origins = os.environ.get(
    "CORS_ORIGINS", "http://localhost:5173,http://localhost:4173"
).split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/api/tasks", response_model=list[Task])
def list_tasks():
    return db.list_tasks()


@app.post("/api/tasks", response_model=Task, status_code=status.HTTP_201_CREATED)
def create_task(body: TaskCreate):
    return db.create_task(body.title)


# Declared before the /{task_id} routes so "clear-completed" is not read as an id.
@app.post("/api/tasks/clear-completed")
def clear_completed() -> dict:
    return {"deleted": db.clear_completed()}


@app.patch("/api/tasks/{task_id}", response_model=Task)
def update_task(task_id: str, body: TaskUpdate):
    task = db.update_task(task_id, title=body.title, done=body.done)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@app.delete("/api/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: str):
    if not db.delete_task(task_id):
        raise HTTPException(status_code=404, detail="Task not found")
    return Response(status_code=status.HTTP_204_NO_CONTENT)
