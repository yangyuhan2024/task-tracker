# Task Tracker – project instructions for Claude Code

Read this before every task. It describes the project, how to run and test it,
and the rules every change must follow.

## What this project is

A small full-stack task manager.

- **Frontend**: React + TypeScript (`src/`, project root)
- **Backend**: FastAPI + SQLite REST API (`backend/`)
- **Storage**: the UI talks to a `TaskStore` interface (`src/taskApi.ts`) with two implementations,
  one that calls the API and one that uses browser storage. Both must keep working.
- **Tests**: pytest integration tests for the database and API, Playwright
  end-to-end tests that run against both storage modes.
- **CI**: GitHub Actions runs every test on each push (`.github/workflows/`).

## Commands

> Check these match the repo before relying on them; update this file if a command changes.

| Task | Command |
|------|---------|
| Install backend deps | `cd backend && pip install -r requirements.txt` |
| Run the API | `cd backend && python3 -m uvicorn app.main:app --reload` |
| Backend tests | `cd backend && python -m pytest -q` |
| Install frontend deps | `npm install` |
| Run the UI | `npm run dev` |
| Type check | `npm run typecheck` |
| End-to-end tests | `npm run test:e2e` (browser storage) and `npm run test:e2e:api` (full stack) |
| API in Docker | `docker build -t task-tracker-api backend && docker run -p 8000:8080 task-tracker-api` |

## Rules for every change

1. **Small steps.** One feature or fix per change. If a request is large, propose a
   plan with stages and acceptance criteria first, and wait for approval.
2. **Tests first-class.** Every behaviour change needs a test. Run the backend tests,
   the type check and, for UI changes, the Playwright tests before saying a task is done.
3. **Never weaken a test to make it pass.** If a test fails, fix the code or explain
   why the test is wrong and ask before changing it.
4. **SQL is always parameterised.** Never build SQL with string formatting or f-strings.
5. **Validation stays strict.** Missing or blank titles return `422`; unknown IDs return
   `404`. Keep these responses consistent across endpoints.
6. **Both storage modes.** Any UI feature must work with the API store and the
   browser store. Add or update the shared `TaskStore` interface rather than special-casing.
7. **No secrets.** Never read, print or commit `.env` files, keys or tokens.
8. **No new dependencies** without asking first and saying why.
9. **Don't push.** Work on a feature branch. The human reviews the diff, pushes and
   opens the pull request.

## Edge cases to think about

Before finishing, check what happens with:
- empty, whitespace-only and very long titles
- IDs that don't exist, were just deleted, or are not valid UUIDs
- the same request sent twice (double-click, retry)
- an empty task list and a long task list
- switching between the API store and the browser store

## When you finish a task

Reply with:
1. **What changed** – files and a one-line summary each.
2. **How it was verified** – which tests ran and their result.
3. **Risks or open questions** – anything the reviewer should look at closely.

## Useful project commands

- `/plan <feature>` – turn a request into a spec with acceptance criteria (no code).
- `/test` – run all checks and summarise failures.
- `/review` – review the current diff against the rules above.
- The `code-reviewer` subagent gives an independent, read-only review of a change.
