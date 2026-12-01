---
description: Turn a feature request into a spec with stages and acceptance criteria (no code)
---

Turn this feature request into a clear spec before any code is written:

$ARGUMENTS

Do not edit any files. Read the relevant parts of the codebase first, then reply with:

1. **Goal** – one or two sentences in plain language.
2. **Rules and edge cases** – the business rules, plus the edge cases listed in CLAUDE.md
   that apply here (empty input, unknown IDs, duplicate requests, both storage modes).
3. **Stages** – split the work into small stages that can each be reviewed and rolled back.
   For every stage give:
   - the files likely to change
   - the acceptance criteria, written so they can be checked by a test
   - the tests to add or update
4. **Open questions** – anything unclear that I should decide before we start.

Stop after the plan and wait for my approval.
