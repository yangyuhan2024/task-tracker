## How this project is built with Claude Code

This project is developed with [Claude Code](https://code.claude.com/docs/en/overview).
I decide what gets built and review everything; Claude Code writes and tests the code.

### Workflow

1. **Plan** – `/plan <feature>` turns a request into stages with acceptance criteria.
   I review the plan and settle open questions before any code is written.
2. **Build in small steps** – one stage at a time on a feature branch, so each change
   is easy to review and roll back.
3. **Verify** – `/test` runs the backend tests, the TypeScript check and the Playwright
   end-to-end tests. A hook checks every edited Python file compiles.
4. **Review** – `/review` checks the diff against the project rules, the read-only
   `code-reviewer` subagent looks for logic errors the tests could miss, and I read
   every diff line by line.
5. **Merge** – I push the branch and open a pull request; GitHub Actions runs every
   test again before merge.

### Agent configuration

| File | Purpose |
|------|---------|
| `CLAUDE.md` | Project overview, commands, rules and edge cases Claude reads every session |
| `.claude/commands/plan.md` | `/plan` – feature request to spec with acceptance criteria |
| `.claude/commands/test.md` | `/test` – run every check and summarise failures |
| `.claude/commands/review.md` | `/review` – review the diff against the project rules |
| `.claude/agents/code-reviewer.md` | Independent read-only reviewer subagent |
| `.claude/settings.json` | Allowed test commands; blocks reading `.env`, `rm -rf` and `git push` |
| `.claude/hooks/check_python_syntax.py` | Hook that catches Python syntax errors right after an edit |
