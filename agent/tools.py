"""Tool registry for the autonomous agent.

Exposes five tools to Claude via the tool_use API:
  - http_request:  Make HTTP requests to the Guard-Pro app (auth auto-injected).
  - read_file:     Read a project file (sandboxed to project dir).
  - write_file:    Write/overwrite a project file (sandboxed, confirmable).
  - run_command:   Run a shell command with timeout (confirmable).
  - slack_notify:  Send a message to Slack.
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path
from typing import Any

import requests

from agent.slack_reporter import SlackReporter

# ---------------------------------------------------------------------------
# Tool definitions (sent to Claude as tools=[...])
# ---------------------------------------------------------------------------

TOOL_DEFINITIONS: list[dict[str, Any]] = [
    {
        "name": "http_request",
        "description": (
            "Make an HTTP request to the Guard-Pro Next.js application. "
            "The auth session cookie is injected automatically. "
            "Use this to test API endpoints."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "method": {
                    "type": "string",
                    "enum": ["GET", "POST", "PUT", "PATCH", "DELETE"],
                    "description": "HTTP method.",
                },
                "path": {
                    "type": "string",
                    "description": "URL path relative to the base URL, e.g. /api/locations.",
                },
                "body": {
                    "type": "object",
                    "description": "JSON body for POST/PUT/PATCH requests.",
                },
                "headers": {
                    "type": "object",
                    "description": "Additional HTTP headers.",
                },
            },
            "required": ["method", "path"],
        },
    },
    {
        "name": "read_file",
        "description": (
            "Read the contents of a file inside the Guard-Pro project directory. "
            "Path must be relative to the project root."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "path": {
                    "type": "string",
                    "description": "Relative path from project root, e.g. src/app/api/locations/route.ts.",
                },
            },
            "required": ["path"],
        },
    },
    {
        "name": "write_file",
        "description": (
            "Write (create or overwrite) a file inside the Guard-Pro project directory. "
            "Path must be relative to the project root. Requires user confirmation."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "path": {
                    "type": "string",
                    "description": "Relative path from project root.",
                },
                "content": {
                    "type": "string",
                    "description": "File content to write.",
                },
            },
            "required": ["path", "content"],
        },
    },
    {
        "name": "run_command",
        "description": (
            "Run a shell command in the project directory. "
            "Returns stdout, stderr, and exit code. "
            "Requires user confirmation. 60-second timeout."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "command": {
                    "type": "string",
                    "description": "The shell command to execute.",
                },
            },
            "required": ["command"],
        },
    },
    {
        "name": "slack_notify",
        "description": (
            "Send a plain-text message to the configured Slack channel. "
            "No-ops gracefully if Slack is not configured."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "message": {
                    "type": "string",
                    "description": "The message text to send.",
                },
            },
            "required": ["message"],
        },
    },
]

# ---------------------------------------------------------------------------
# Tool executor
# ---------------------------------------------------------------------------


class ToolExecutor:
    """Executes tool calls requested by Claude."""

    def __init__(
        self,
        *,
        base_url: str,
        project_dir: str,
        session_cookie: str | None,
        slack_reporter: SlackReporter,
        skip_permissions: bool = False,
    ) -> None:
        self.base_url = base_url.rstrip("/")
        self.project_dir = Path(project_dir).resolve()
        self.session_cookie = session_cookie
        self.slack = slack_reporter
        self.skip_permissions = skip_permissions

    # -- dispatch --------------------------------------------------------

    def execute(self, tool_name: str, tool_input: dict[str, Any]) -> str:
        """Execute a tool by name and return a string result."""
        dispatch = {
            "http_request": self._http_request,
            "read_file": self._read_file,
            "write_file": self._write_file,
            "run_command": self._run_command,
            "slack_notify": self._slack_notify,
        }
        handler = dispatch.get(tool_name)
        if handler is None:
            return json.dumps({"error": f"Unknown tool: {tool_name}"})
        try:
            return handler(tool_input)
        except Exception as exc:
            return json.dumps({"error": str(exc)})

    # -- individual tools ------------------------------------------------

    def _http_request(self, inp: dict[str, Any]) -> str:
        method = inp["method"].upper()
        path = inp["path"]
        url = f"{self.base_url}{path}" if path.startswith("/") else f"{self.base_url}/{path}"
        headers = dict(inp.get("headers") or {})
        body = inp.get("body")

        if self.session_cookie:
            headers.setdefault("Cookie", self.session_cookie)
        if body is not None:
            headers.setdefault("Content-Type", "application/json")

        resp = requests.request(
            method,
            url,
            headers=headers,
            json=body if body else None,
            timeout=30,
        )

        # Truncate very large responses
        resp_body = resp.text[:8000]
        return json.dumps({
            "status": resp.status_code,
            "headers": dict(resp.headers),
            "body": resp_body,
        })

    def _read_file(self, inp: dict[str, Any]) -> str:
        file_path = self._resolve_safe_path(inp["path"])
        if not file_path.is_file():
            return json.dumps({"error": f"File not found: {inp['path']}"})
        content = file_path.read_text(encoding="utf-8", errors="replace")
        # Truncate very large files
        if len(content) > 50_000:
            content = content[:50_000] + "\n... [truncated]"
        return json.dumps({"path": inp["path"], "content": content})

    def _write_file(self, inp: dict[str, Any]) -> str:
        if not self.skip_permissions:
            if not self._confirm(f"Write file: {inp['path']}"):
                return json.dumps({"error": "User denied write_file"})

        file_path = self._resolve_safe_path(inp["path"])
        file_path.parent.mkdir(parents=True, exist_ok=True)
        file_path.write_text(inp["content"], encoding="utf-8")
        return json.dumps({"ok": True, "path": inp["path"]})

    def _run_command(self, inp: dict[str, Any]) -> str:
        command = inp["command"]
        if not self.skip_permissions:
            if not self._confirm(f"Run command: {command}"):
                return json.dumps({"error": "User denied run_command"})

        try:
            result = subprocess.run(
                command,
                shell=True,
                cwd=str(self.project_dir),
                capture_output=True,
                text=True,
                timeout=60,
            )
            return json.dumps({
                "exit_code": result.returncode,
                "stdout": result.stdout[:8000],
                "stderr": result.stderr[:4000],
            })
        except subprocess.TimeoutExpired:
            return json.dumps({"error": "Command timed out after 60 seconds"})

    def _slack_notify(self, inp: dict[str, Any]) -> str:
        message = inp["message"]
        success = self.slack.send_text(message)
        return json.dumps({"sent": success})

    # -- helpers ---------------------------------------------------------

    def _resolve_safe_path(self, relative: str) -> Path:
        """Resolve a relative path, ensuring it stays within the project dir."""
        resolved = (self.project_dir / relative).resolve()
        if not str(resolved).startswith(str(self.project_dir)):
            raise ValueError(
                f"Path traversal blocked: {relative!r} resolves outside project directory"
            )
        return resolved

    @staticmethod
    def _confirm(prompt: str) -> bool:
        """Ask the user for confirmation on stdout/stdin."""
        try:
            answer = input(f"\n⚠️  CONFIRM: {prompt}\n   [y/N] > ").strip().lower()
            return answer in ("y", "yes")
        except EOFError:
            return False
