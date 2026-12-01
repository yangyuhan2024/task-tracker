# Task Tracker

[![CI](https://github.com/yangyuhan2024/task-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/yangyuhan2024/task-tracker/actions/workflows/ci.yml)

A full-stack task management app: a React and TypeScript front end, a Python FastAPI back end with a SQLite database, back-end tests in pytest, end-to-end tests in Playwright, and a GitHub Actions pipeline that runs all the tests on every push.

## Features

- Add, complete and delete tasks; filter by all, active or completed; clear completed tasks
- Tasks are stored in a SQLite database through a REST API, so they stay after a reload and in any browser
- Input validation on both sides: the form shows an error for an empty task, and the API rejects it with 422
- Ticking a task updates the screen at once and rolls back if the server call fails
- A clear message when the server cannot be reached

## Architecture

```
React + TypeScript  ──HTTP/JSON──▶  FastAPI (Python)  ──SQL──▶  SQLite
   (port 5173)                         (port 8000)            backend/tasks.db
```

The front end talks to storage through one `TaskStore` interface (`src/taskApi.ts`) with two implementations: the REST API when `VITE_API_URL` is set, and the browser's localStorage otherwise. The GitHub Pages demo uses localStorage, because Pages can only host static files.

## REST API

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/health` | Health check |
| GET | `/api/tasks` | List all tasks, newest first |
| POST | `/api/tasks` | Create a task: `{"title": "..."}` → 201 |
| PATCH | `/api/tasks/{id}` | Update `title` and/or `done` → 200, or 404 |
| DELETE | `/api/tasks/{id}` | Delete a task → 204, or 404 |
| POST | `/api/tasks/clear-completed` | Delete all completed tasks |

Interactive documentation is at http://localhost:8000/docs while the back end is running.

## Run it locally

You need Node.js 22 or later and Python 3.9 or later (3.12 recommended).

**1. Back end** (in one terminal):

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python3 -m uvicorn app.main:app --reload
```

**2. Front end** (in a second terminal, from the project root):

```bash
npm install
npm run dev
```

Then open http://localhost:5173. The file `.env.development` points the front end at `http://localhost:8000`.

## Run the tests

```bash
# Back-end unit and API tests
cd backend && python3 -m pytest -v && cd ..

# End-to-end tests (first time: npx playwright install chromium)
npm run test:e2e        # front end with browser storage
npm run test:e2e:api    # full stack: starts FastAPI and the front end
npx playwright show-report
```

## Continuous integration

- `ci.yml` runs the pytest suite, then the Playwright tests in both modes, on every push and pull request to `main`, and uploads the HTML report.
- `deploy.yml` builds the front end and publishes it to GitHub Pages when started by hand from the Actions tab.

## Deployment

The project is ready to deploy, but it is mainly meant to be run locally.

```
GitHub Pages (React build)  ──HTTPS──▶  container host such as Google Cloud Run (FastAPI in Docker)
```

- **Front end:** `deploy.yml` builds the site and publishes it to GitHub Pages when you run it from the Actions tab (first enable Pages with "GitHub Actions" as the source in the repository settings). Without an `API_URL` repository variable, the published demo keeps tasks in the browser.
- **Back end:** `backend/Dockerfile` builds the API image, which listens on `$PORT` (8080 by default). Set `CORS_ORIGINS` to the front-end address when the two are hosted separately.
- **Database:** SQLite is fine for a demo; a managed PostgreSQL database would be the next step for persistent hosted data.

## How this project was built

I built this project with Claude Code as a coding assistant: I set the requirements and acceptance criteria for each step, and I reviewed every diff before it was merged. The agent setup (project rules, `/plan`, `/test` and `/review` commands, a read-only reviewer subagent and a syntax-check hook) is in `CLAUDE.md` and `.claude/`, and the workflow is described in [docs/how-this-was-built.md](docs/how-this-was-built.md).

## What went wrong and what I would change

- **A race condition that only the full-stack tests caught.** When I added two tasks quickly, the second one sometimes disappeared. With the API, saving takes a moment; when the first save finished, the app cleared the input box and wiped the text I had already typed for the second task. The localStorage tests never saw it, because saving there is instant. The Playwright tests against the real FastAPI back end failed on it. I fixed it by clearing the box as soon as the form is submitted and putting the text back if the save fails, and I made the test wait for each task to appear.
- **Configuration that only broke on a clean machine.** The first version was missing `package.json` and the TypeScript configs, and the Playwright config had a type error that only showed up under `tsc -b`. Running every check from a fresh clone, the same way CI does, is now my first step before sharing a project.
- **What I would change:** move from SQLite to Postgres, add editing of task titles, and split the front-end tests into smaller files as the app grows.

## Project structure

```
backend/
  Dockerfile       container image for Cloud Run
  app/main.py      FastAPI routes and CORS
  app/models.py    request and response models (Pydantic)
  app/db.py        SQLite queries
  tests/           pytest tests for the database and the API
src/
  App.tsx          main component: form, filters, task list
  taskApi.ts       TaskStore interface: REST API or localStorage
  storage.ts       localStorage helpers
  types.ts         Task and Filter types
tests/
  tasks.spec.ts    Playwright end-to-end tests
.github/workflows/
  ci.yml           back-end tests and end-to-end tests
  deploy.yml       deploy the front end to GitHub Pages
.claude/           Claude Code commands, reviewer subagent, settings and hook
CLAUDE.md          project rules that Claude Code reads every session
docs/              notes on how the project was built
```

## What I would change next

- Move from SQLite to a managed PostgreSQL database so demo data persists
- Deploy the back end automatically from GitHub Actions
- Add editing of task titles in the UI (the API already supports it)


