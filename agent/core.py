"""Core agent loop — drives Claude through tool_use to test Guard-Pro APIs.

Workflow:
  1. Authenticate against NextAuth to obtain a session cookie.
  2. Build a system prompt describing the Guard-Pro app.
  3. Send the user task to Claude (e.g. "test all API endpoints").
  4. Loop: if Claude responds with tool_use, execute the tool and feed results back.
  5. Return an AgentResult with a success flag, summary, logs, and errors.
"""

from __future__ import annotations

import json
import time
from dataclasses import dataclass, field
from typing import Any

import anthropic

from agent.auth import AuthError, authenticate
from agent.slack_reporter import SlackReporter
from agent.tools import TOOL_DEFINITIONS, ToolExecutor

MAX_ITERATIONS = 50


@dataclass
class AgentResult:
    success: bool
    summary: str
    logs: list[str] = field(default_factory=list)
    errors: list[str] = field(default_factory=list)
    test_count: int = 0


# ---------------------------------------------------------------------------
# System prompt — gives Claude full context about the Guard-Pro app
# ---------------------------------------------------------------------------

SYSTEM_PROMPT = """\
You are an autonomous QA agent for **Guard-Pro**, a Next.js security-guard management app
built as the web backend for the Silver-Guard-Clone mobile platform (hotel security operations).

## Application Overview
Guard-Pro manages security guards, locations (properties), checkpoints (NFC/QR tags),
tours (patrols), incidents, tasks, scan logs, and vehicles for hotel / building security.
It runs on Next.js 16 with Prisma + SQLite.

The system is designed to support:
- **Accountability Engine**: Tours & checkpoints with QR/NFC scanning, geofenced verification,
  and optional sequential enforcement of checkpoint order.
- **Incident Reporting & DAR**: Multimedia incident capture with priority-based Slack escalation
  (HIGH/CRITICAL → Slack #all-security-guard-repo), daily activity reports.
- **Parking Enforcement & LPR**: Vehicle plate tracking with violation history and escalation
  (Warning → Violation/Tow).

## Authentication
- NextAuth v5 (credentials provider): email + password.
- Seed users:
  - admin@guardpro.com / admin123 (ADMIN)
  - supervisor@guardpro.com / super123 (SUPERVISOR)
  - guard@guardpro.com / guard123 (GUARD)
- Your HTTP requests already include a valid session cookie.

## Database Schema (Prisma/SQLite)
| Model          | Key Fields                                                                 |
|----------------|----------------------------------------------------------------------------|
| User           | id, email (unique), name, password (bcrypt), role, phone?, active          |
| Location       | id, name, address, latitude?, longitude?, description?, active             |
| Checkpoint     | id, name, qrCode (unique/auto), locationId, instructions?, lat?, lon?      |
| Tour           | id, name, locationId, description?, durationMin (default 60), active       |
| TourCheckpoint | id, tourId, checkpointId, sortOrder, required (default true)               |
| ScanLog        | id, userId, checkpointId, tourId?, scannedAt, latitude?, longitude?, notes?|
| Incident       | id, title, description, severity, status, locationId, reportedBy, photoUrl?, lat?, lon? |
| Task           | id, title, description?, status, priority, assignedTo, dueAt?, completedAt?|

## API Endpoints (all under /api)
| Route                         | Methods          | Key Fields / Notes                                      |
|-------------------------------|------------------|---------------------------------------------------------|
| /api/locations                | GET, POST        | name, address, latitude?, longitude?, description?       |
| /api/locations/[id]           | GET, PUT, DELETE | GET includes checkpoint & tour counts                    |
| /api/checkpoints              | GET, POST        | name, locationId, instructions?, latitude?, longitude?   |
| /api/checkpoints/[id]         | GET, PUT, DELETE | GET includes location & tour assignments                 |
| /api/checkpoints/[id]/qr      | GET              | returns 300x300 PNG QR code image (1h cache)             |
| /api/tours                    | GET, POST        | name, locationId, description?, durationMin?, checkpointIds[] |
| /api/tours/[id]               | GET, PUT, DELETE | PUT uses DB transaction for checkpoint reassignment      |
| /api/incidents                | GET, POST        | title, description, severity, locationId, reportedBy, photoUrl?, lat?, lon? |
| /api/incidents/[id]           | GET, PUT, DELETE | PUT can change status (OPEN→IN_PROGRESS→RESOLVED→CLOSED)|
| /api/tasks                    | GET, POST        | title, priority, assignedTo, description?, dueAt?        |
| /api/tasks/[id]               | GET, PUT, DELETE | PUT auto-sets completedAt when status→COMPLETED          |
| /api/scan                     | GET, POST        | userId, checkpointId, tourId?, lat?, lon?, notes?        |
|                               |                  | GET returns last 50 logs; POST validates user/checkpoint/tour exist |
| /api/users                    | GET, POST        | email, name, password, role?, phone?  (POST hashes pwd)  |
| /api/users/[id]               | GET, PUT, DELETE | PUT hashes password if changed; email uniqueness checked  |
| /api/upload                   | POST             | multipart "file" field, images only, max 5 MB            |

## Enums
- Role: ADMIN, SUPERVISOR, GUARD
- Severity: LOW, MEDIUM, HIGH, CRITICAL
- IncidentStatus: OPEN, IN_PROGRESS, RESOLVED, CLOSED
- TaskStatus: PENDING, IN_PROGRESS, COMPLETED, CANCELLED
- Priority: LOW, MEDIUM, HIGH, URGENT

## Silver-Guard-Clone PRD — Acceptance Criteria to Validate
These are the key business scenarios the agent should verify end-to-end:

### AC-1: Checkpoint QR Scan + Geofence Verification
- Create a Location with GPS coordinates (latitude, longitude).
- Create a Checkpoint bound to that Location with its own coordinates.
- POST /api/scan with the checkpoint's ID and GPS coords that are **within 50m** → expect success.
- POST /api/scan with GPS coords **far away** (e.g. 500m+) → scan should still record but
  the notes or response should be inspectable for location mismatch.
- Verify the QR code endpoint (/api/checkpoints/[id]/qr) returns a valid PNG image.

### AC-2: HIGH Priority Incident → Slack Escalation
- POST /api/incidents with severity=HIGH or CRITICAL.
- Verify the incident is created (201/200).
- Use slack_notify to simulate the escalation alert:
  "🚨 HIGH PRIORITY incident reported: {title} at {location}".
- Verify the incident can be moved through status transitions:
  OPEN → IN_PROGRESS → RESOLVED → CLOSED via PUT.

### AC-3: Full Tour Lifecycle with Ordered Checkpoints
- Create a Location, then 3+ Checkpoints at that Location.
- Create a Tour with those checkpoints (checkpointIds in order).
- GET the tour and verify checkpoints come back in sortOrder.
- Simulate a patrol: POST /api/scan for each checkpoint in the tour (with tourId).
- GET /api/scan and verify all scan logs are recorded with correct timestamps and GPS.

### AC-4: User Role-Based Access & Guard Management
- Create users with each role (ADMIN, SUPERVISOR, GUARD).
- Verify email uniqueness (POST duplicate email → 400).
- Verify password is hashed (GET user should not return plaintext password).
- Update a user, then deactivate by setting active=false (if supported).

### AC-5: Task Assignment & Completion Workflow
- POST /api/tasks assigning to a guard user.
- PUT to transition: PENDING → IN_PROGRESS → COMPLETED.
- Verify completedAt is auto-set when status becomes COMPLETED.
- Test URGENT priority task creation.

## Your Task
Use the provided tools (http_request, read_file, write_file, run_command, slack_notify) to carry
out the task the user gives you. For API testing:
1. Test each endpoint for a successful response (2xx).
2. Test validation — send requests with missing required fields and confirm 400-level errors.
3. Test CRUD lifecycle — create, read, update, delete.
4. Validate the Silver-Guard-Clone acceptance criteria (AC-1 through AC-5) as end-to-end scenarios.
5. Record results as you go. At the end, provide a clear summary of what passed and what failed.

Be methodical and thorough. Test one endpoint group at a time, then run the acceptance criteria.
"""

# ---------------------------------------------------------------------------
# Default task
# ---------------------------------------------------------------------------

DEFAULT_TASK = """\
Run a comprehensive test suite for Guard-Pro covering both CRUD operations and Silver-Guard-Clone
acceptance criteria.

## Phase 1 — CRUD Tests
For each endpoint group (locations, checkpoints, tours, incidents, tasks, scan, users):
1. GET the list (should return 200).
2. POST a new record with valid data (should return 200/201).
3. GET the newly created record by ID.
4. PUT to update it.
5. Test a POST with missing required fields (expect 400).
6. DELETE the record (should return 200).
7. Confirm GET on the deleted ID returns 404 or empty.

## Phase 2 — Acceptance Criteria (end-to-end scenarios)

### AC-1: Checkpoint QR Scan + Geofence
- Create a Location with lat=32.0853, lon=34.7818.
- Create a Checkpoint at that location with nearby coords (lat=32.0854, lon=34.7819).
- POST /api/scan with matching coords → verify success.
- POST /api/scan with distant coords (lat=33.0, lon=35.0) → verify it records but note the
  distance discrepancy.
- GET /api/checkpoints/[id]/qr → verify 200 and content-type is image/png.

### AC-2: HIGH Priority Incident → Slack Alert
- Create a Location, then POST /api/incidents with severity=HIGH.
- Send a slack_notify message: "🚨 HIGH PRIORITY: {incident title} at {location name}".
- PUT the incident through OPEN → IN_PROGRESS → RESOLVED → CLOSED, verifying each transition.

### AC-3: Full Tour Patrol Simulation
- Create a Location and 3 Checkpoints.
- Create a Tour linking all 3 checkpoints in order.
- GET the tour, verify checkpoints are in sortOrder.
- POST /api/scan for each checkpoint (with tourId), simulating a patrol.
- GET /api/scan, verify all 3 scans are recorded.

### AC-4: User Roles & Validation
- POST /api/users to create a GUARD user.
- POST the same email again → expect 400 (duplicate).
- GET the user → verify password is NOT in the response.
- PUT to update the user's name.

### AC-5: Task Completion Workflow
- POST /api/tasks with priority=URGENT, assigned to a user.
- PUT status to IN_PROGRESS.
- PUT status to COMPLETED → verify completedAt is auto-set.

## Reporting
After all phases, provide:
- Total tests run and pass/fail counts.
- Which acceptance criteria passed / failed.
- Any unexpected errors or status codes.
- Send a final slack_notify summary message.
"""


# ---------------------------------------------------------------------------
# Agent loop
# ---------------------------------------------------------------------------


class Agent:
    """Drives Claude through an agentic tool-use loop."""

    def __init__(
        self,
        *,
        api_key: str,
        base_url: str = "http://localhost:3000",
        project_dir: str,
        slack_reporter: SlackReporter,
        skip_permissions: bool = False,
        auth_email: str = "admin@guardpro.com",
        auth_password: str = "admin123",
    ) -> None:
        self.client = anthropic.Anthropic(api_key=api_key)
        self.base_url = base_url.rstrip("/")
        self.project_dir = project_dir
        self.slack = slack_reporter
        self.skip_permissions = skip_permissions
        self.auth_email = auth_email
        self.auth_password = auth_password
        self.session_cookie: str | None = None

    def _authenticate(self) -> None:
        """Obtain a NextAuth session cookie."""
        print(f"[agent] Authenticating as {self.auth_email} ...")
        self.session_cookie = authenticate(
            self.base_url, self.auth_email, self.auth_password
        )
        print("[agent] Authentication successful.")

    def run(self, task: str | None = None) -> AgentResult:
        """Run the agent loop to completion."""
        task = task or DEFAULT_TASK
        logs: list[str] = []
        errors: list[str] = []

        # Authenticate
        try:
            self._authenticate()
        except AuthError as exc:
            msg = f"Authentication failed: {exc}"
            print(f"[agent] {msg}")
            return AgentResult(success=False, summary=msg, errors=[msg])

        # Prepare tool executor
        executor = ToolExecutor(
            base_url=self.base_url,
            project_dir=self.project_dir,
            session_cookie=self.session_cookie,
            slack_reporter=self.slack,
            skip_permissions=self.skip_permissions,
        )

        # Initial messages
        messages: list[dict[str, Any]] = [
            {"role": "user", "content": task},
        ]

        print(f"[agent] Starting task (max {MAX_ITERATIONS} iterations) ...")
        print(f"[agent] Task: {task[:120]}{'...' if len(task) > 120 else ''}\n")

        iteration = 0
        final_text = ""

        while iteration < MAX_ITERATIONS:
            iteration += 1
            print(f"--- Iteration {iteration}/{MAX_ITERATIONS} ---")
            logs.append(f"--- Iteration {iteration} ---")

            try:
                response = self.client.messages.create(
                    model="claude-sonnet-4-5-20250929",
                    max_tokens=4096,
                    system=SYSTEM_PROMPT,
                    tools=TOOL_DEFINITIONS,
                    messages=messages,
                )
            except anthropic.APIError as exc:
                msg = f"Anthropic API error: {exc}"
                errors.append(msg)
                logs.append(msg)
                print(f"[agent] {msg}")
                break

            # Process response content blocks
            tool_results = []
            for block in response.content:
                if block.type == "text":
                    print(f"[claude] {block.text[:500]}")
                    logs.append(f"[claude] {block.text}")
                    final_text = block.text
                elif block.type == "tool_use":
                    tool_name = block.name
                    tool_input = block.input
                    tool_id = block.id
                    print(f"[tool] {tool_name}({json.dumps(tool_input)[:200]})")
                    logs.append(f"[tool] {tool_name}({json.dumps(tool_input)})")

                    result = executor.execute(tool_name, tool_input)
                    logs.append(f"[result] {result[:500]}")

                    # Check for errors in result
                    try:
                        parsed = json.loads(result)
                        if "error" in parsed:
                            errors.append(f"{tool_name}: {parsed['error']}")
                    except (json.JSONDecodeError, TypeError):
                        pass

                    tool_results.append({
                        "type": "tool_result",
                        "tool_use_id": tool_id,
                        "content": result,
                    })

            # If Claude didn't use any tools, we're done
            if response.stop_reason == "end_turn" and not tool_results:
                print("\n[agent] Claude finished (end_turn, no tools).")
                break

            # Feed tool results back
            if tool_results:
                messages.append({"role": "assistant", "content": response.content})
                messages.append({"role": "user", "content": tool_results})
            else:
                # stop_reason might be end_turn with text only
                print("\n[agent] Claude finished.")
                break

        else:
            msg = f"Reached max iterations ({MAX_ITERATIONS})"
            errors.append(msg)
            print(f"\n[agent] {msg}")

        # Build summary
        success = len(errors) == 0
        summary = final_text or "Agent completed without a final summary."

        # Rough test count heuristic: count http_request tool calls
        test_count = sum(1 for log in logs if log.startswith("[tool] http_request"))

        print(f"\n{'='*60}")
        print(f"[agent] Done — {'SUCCESS' if success else 'FAILURE'}")
        print(f"[agent] API calls: {test_count}")
        print(f"[agent] Errors: {len(errors)}")
        print(f"{'='*60}\n")

        return AgentResult(
            success=success,
            summary=summary,
            logs=logs,
            errors=errors,
            test_count=test_count,
        )
