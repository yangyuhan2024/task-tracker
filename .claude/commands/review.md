---
description: Review the current uncommitted changes against the project rules
---

Review the changes in the working tree. Do not edit any files.

Start with `git status` and `git diff` (and `git diff --staged` if anything is staged).

Check every change against this list and report each item as OK, Problem or Not applicable:

1. **Correctness** – does the code do what the request asked? Look for logic errors
   that the tests would not catch.
2. **Tests** – is every behaviour change covered? Were any tests weakened or deleted?
3. **Edge cases** – empty or blank input, very long input, unknown or deleted IDs,
   duplicate requests, empty lists.
4. **SQL** – every query parameterised; no string-built SQL.
5. **API responses** – 422 for invalid input and 404 for unknown IDs, consistent with
   the rest of the API.
6. **Both storage modes** – the UI change works with the API store and the browser store.
7. **Secrets and dependencies** – no secrets, no `.env` contents, no unexplained new packages.
8. **Size** – is the change small enough to review and roll back? Suggest a split if not.

Finish with a verdict: **Ready to commit**, **Needs changes** (list them), or **Needs discussion**.

$ARGUMENTS
