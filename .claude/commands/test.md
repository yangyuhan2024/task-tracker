---
description: Run every check (backend tests, type check, end-to-end tests) and summarise the results
---

Run all project checks in this order and report the results. Do not change any code.

1. Backend tests: `cd backend && python -m pytest -q`
2. Frontend type check: `npm run typecheck`
3. End-to-end tests: `npm run test:e2e`, then `npm run test:e2e:api`

Then reply with a short table: check, pass/fail, number of tests.

For each failure, show:
- the test name and the key lines of the error
- your best guess at the cause, with the file and line

If everything passes, say so in one line.
