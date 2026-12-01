#!/usr/bin/env python3
"""
Claude Code PostToolUse hook: after Claude edits or writes a Python file,
check that it still compiles. If it does not, exit with code 2 so the error
is fed straight back to Claude, which then fixes it before moving on.

Claude Code passes details of the tool call as JSON on stdin, including
tool_input.file_path for Edit and Write. Only the Python standard library is used,
so no extra install is needed.
"""
import json
import py_compile
import sys


def main() -> int:
    try:
        payload = json.load(sys.stdin)
    except json.JSONDecodeError:
        return 0  # Nothing we can check; never block on a parsing problem.

    file_path = (payload.get("tool_input") or {}).get("file_path", "")
    if not file_path.endswith(".py"):
        return 0

    try:
        py_compile.compile(file_path, doraise=True)
    except py_compile.PyCompileError as error:
        # Exit code 2 sends stderr back to Claude as feedback.
        print(f"Python syntax error in {file_path}:\n{error.msg}", file=sys.stderr)
        return 2
    except FileNotFoundError:
        return 0

    return 0


if __name__ == "__main__":
    sys.exit(main())
