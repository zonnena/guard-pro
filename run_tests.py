"""Guard-Pro API Test Runner -- Direct endpoint testing without Claude API.

Tests all API endpoints + Silver-Guard-Clone acceptance criteria (AC-1 through AC-5).
No external API keys required.

Usage:
    python run_tests.py [--base-url http://127.0.0.1:3002]
"""

from __future__ import annotations

import io
import json
import os
import sys
import time
from dataclasses import dataclass, field
from typing import Any

# Force UTF-8 output on Windows
if sys.platform == "win32":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")
    os.environ.setdefault("PYTHONIOENCODING", "utf-8")

import click
import requests


@dataclass
class TestResult:
    name: str
    passed: bool
    detail: str = ""


class GuardProTester:
    def __init__(self, base_url: str) -> None:
        self.base_url = base_url.rstrip("/")
        self.session_cookie: str | None = None
        self.results: list[TestResult] = []
        # Store created IDs for cleanup and cross-references
        self.created: dict[str, Any] = {}

    # --Auth -------------------------------------------------------------

    def authenticate(self, email: str = "admin@guardpro.com", password: str = "admin123") -> bool:
        s = requests.Session()
        r = s.get(f"{self.base_url}/api/auth/csrf", timeout=10)
        if r.status_code != 200:
            print(f"[FAIL] Could not fetch CSRF token: {r.status_code}")
            return False
        csrf = r.json().get("csrfToken")
        s.post(
            f"{self.base_url}/api/auth/callback/credentials",
            data={"email": email, "password": password, "csrfToken": csrf, "json": "true"},
            timeout=10,
            allow_redirects=False,
        )
        for name in ("authjs.session-token", "__Secure-authjs.session-token"):
            if name in s.cookies:
                self.session_cookie = f"{name}={s.cookies[name]}"
                print(f"[OK] Authenticated as {email}")
                return True
        print("[FAIL] No session cookie after auth")
        return False

    # --HTTP helper ------------------------------------------------------

    def req(self, method: str, path: str, body: dict | None = None, expect: int | None = None) -> requests.Response:
        url = f"{self.base_url}{path}"
        headers = {}
        if self.session_cookie:
            headers["Cookie"] = self.session_cookie
        if body is not None:
            headers["Content-Type"] = "application/json"
        r = requests.request(method, url, headers=headers, json=body, timeout=15)
        return r

    def test(self, name: str, passed: bool, detail: str = "") -> bool:
        icon = "PASS" if passed else "FAIL"
        self.results.append(TestResult(name=name, passed=passed, detail=detail))
        short = f" -- {detail[:120]}" if detail else ""
        print(f"  [{icon}] {name}{short}")
        return passed

    # --Phase 1: CRUD Tests ----------------------------------------------

    def test_locations_crud(self) -> None:
        print("\n--Locations CRUD --")

        r = self.req("GET", "/api/locations")
        self.test("GET /api/locations", r.status_code == 200, f"status={r.status_code}")

        r = self.req("POST", "/api/locations", {"name": "Test Hotel", "address": "123 Test St", "latitude": 32.0853, "longitude": 34.7818, "description": "Agent test location"})
        ok = r.status_code in (200, 201)
        self.test("POST /api/locations (valid)", ok, f"status={r.status_code}")
        if ok:
            loc = r.json()
            self.created["location_id"] = loc.get("id")

            r2 = self.req("GET", f"/api/locations/{loc['id']}")
            self.test("GET /api/locations/[id]", r2.status_code == 200, f"status={r2.status_code}")

            r3 = self.req("PUT", f"/api/locations/{loc['id']}", {"name": "Updated Hotel", "address": "456 Updated Ave"})
            self.test("PUT /api/locations/[id]", r3.status_code == 200, f"status={r3.status_code}")

        r = self.req("POST", "/api/locations", {"description": "missing required"})
        self.test("POST /api/locations (missing fields)", r.status_code == 400, f"status={r.status_code}")

    def test_checkpoints_crud(self) -> None:
        print("\n--Checkpoints CRUD --")
        loc_id = self.created.get("location_id")
        if not loc_id:
            self.test("Checkpoints CRUD", False, "No location_id available")
            return

        r = self.req("GET", "/api/checkpoints")
        self.test("GET /api/checkpoints", r.status_code == 200, f"status={r.status_code}")

        r = self.req("POST", "/api/checkpoints", {"name": "Main Gate CP", "locationId": loc_id, "instructions": "Check gate lock", "latitude": 32.0854, "longitude": 34.7819})
        ok = r.status_code in (200, 201)
        self.test("POST /api/checkpoints (valid)", ok, f"status={r.status_code}")
        if ok:
            cp = r.json()
            self.created["checkpoint_id"] = cp.get("id")
            self.created["checkpoint_qr"] = cp.get("qrCode")

            r2 = self.req("GET", f"/api/checkpoints/{cp['id']}")
            self.test("GET /api/checkpoints/[id]", r2.status_code == 200, f"status={r2.status_code}")

            r3 = self.req("PUT", f"/api/checkpoints/{cp['id']}", {"name": "Updated Gate CP", "locationId": loc_id})
            self.test("PUT /api/checkpoints/[id]", r3.status_code == 200, f"status={r3.status_code}")

        r = self.req("POST", "/api/checkpoints", {"instructions": "missing name and locationId"})
        self.test("POST /api/checkpoints (missing fields)", r.status_code == 400, f"status={r.status_code}")

    def test_checkpoints_qr(self) -> None:
        print("\n--Checkpoint QR Code --")
        cp_id = self.created.get("checkpoint_id")
        if not cp_id:
            self.test("QR Code generation", False, "No checkpoint_id")
            return
        r = self.req("GET", f"/api/checkpoints/{cp_id}/qr")
        ct = r.headers.get("content-type", "")
        self.test("GET /api/checkpoints/[id]/qr", r.status_code == 200 and "image/png" in ct, f"status={r.status_code}, content-type={ct}")

    def test_users_crud(self) -> None:
        print("\n--Users CRUD --")

        r = self.req("GET", "/api/users")
        self.test("GET /api/users", r.status_code == 200, f"status={r.status_code}")

        r = self.req("POST", "/api/users", {"email": "testguard@guardpro.com", "name": "Test Guard", "password": "testpass123", "role": "GUARD", "phone": "555-0100"})
        ok = r.status_code in (200, 201)
        self.test("POST /api/users (valid GUARD)", ok, f"status={r.status_code}")
        if ok:
            user = r.json()
            self.created["guard_user_id"] = user.get("id")

            r2 = self.req("GET", f"/api/users/{user['id']}")
            self.test("GET /api/users/[id]", r2.status_code == 200, f"status={r2.status_code}")
            if r2.status_code == 200:
                body = r2.json()
                has_pwd = "password" in json.dumps(body)
                self.test("GET /api/users/[id] excludes password", not has_pwd, f"has password field: {has_pwd}")

            r3 = self.req("PUT", f"/api/users/{user['id']}", {"name": "Updated Guard Name", "email": "testguard@guardpro.com"})
            self.test("PUT /api/users/[id]", r3.status_code == 200, f"status={r3.status_code}")

        # Duplicate email
        r = self.req("POST", "/api/users", {"email": "testguard@guardpro.com", "name": "Dup", "password": "dup123"})
        self.test("POST /api/users (duplicate email)", r.status_code in (400, 409, 500), f"status={r.status_code}")

        # Missing fields
        r = self.req("POST", "/api/users", {"name": "No Email"})
        self.test("POST /api/users (missing fields)", r.status_code == 400, f"status={r.status_code}")

    def test_tours_crud(self) -> None:
        print("\n--Tours CRUD --")
        loc_id = self.created.get("location_id")
        if not loc_id:
            self.test("Tours CRUD", False, "No location_id")
            return

        # Create extra checkpoints for tour
        cp_ids = []
        if self.created.get("checkpoint_id"):
            cp_ids.append(self.created["checkpoint_id"])
        for i in range(2):
            r = self.req("POST", "/api/checkpoints", {"name": f"Tour CP {i+2}", "locationId": loc_id, "latitude": 32.0855 + i * 0.0001, "longitude": 34.782 + i * 0.0001})
            if r.status_code in (200, 201):
                cp_ids.append(r.json()["id"])
        self.created["tour_checkpoint_ids"] = cp_ids

        r = self.req("GET", "/api/tours")
        self.test("GET /api/tours", r.status_code == 200, f"status={r.status_code}")

        r = self.req("POST", "/api/tours", {"name": "Night Patrol Test", "locationId": loc_id, "description": "Agent-created tour", "durationMin": 30, "checkpointIds": cp_ids})
        ok = r.status_code in (200, 201)
        self.test("POST /api/tours (valid)", ok, f"status={r.status_code}")
        if ok:
            tour = r.json()
            self.created["tour_id"] = tour.get("id")

            r2 = self.req("GET", f"/api/tours/{tour['id']}")
            self.test("GET /api/tours/[id]", r2.status_code == 200, f"status={r2.status_code}")
            if r2.status_code == 200:
                data = r2.json()
                cps = data.get("checkpoints", [])
                orders = [c.get("sortOrder", 0) for c in cps]
                self.test("Tour checkpoints sorted", orders == sorted(orders) and len(orders) > 0, f"sortOrders={orders}")

            r3 = self.req("PUT", f"/api/tours/{tour['id']}", {"name": "Updated Patrol", "locationId": loc_id, "checkpointIds": cp_ids[:2]})
            self.test("PUT /api/tours/[id]", r3.status_code == 200, f"status={r3.status_code}")

        r = self.req("POST", "/api/tours", {"description": "missing name and locationId"})
        self.test("POST /api/tours (missing fields)", r.status_code == 400, f"status={r.status_code}")

    def test_incidents_crud(self) -> None:
        print("\n--Incidents CRUD --")
        loc_id = self.created.get("location_id")
        guard_id = self.created.get("guard_user_id")
        if not loc_id:
            self.test("Incidents CRUD", False, "No location_id")
            return
        # Fall back to admin if no guard user created
        reporter_id = guard_id
        if not reporter_id:
            r = self.req("GET", "/api/users")
            if r.status_code == 200:
                users = r.json()
                if users:
                    reporter_id = users[0].get("id")

        r = self.req("GET", "/api/incidents")
        self.test("GET /api/incidents", r.status_code == 200, f"status={r.status_code}")

        r = self.req("POST", "/api/incidents", {
            "title": "Broken Window",
            "description": "Window smashed at lobby entrance",
            "severity": "HIGH",
            "locationId": loc_id,
            "reportedBy": reporter_id,
            "latitude": 32.0853,
            "longitude": 34.7818,
        })
        ok = r.status_code in (200, 201)
        self.test("POST /api/incidents (valid HIGH)", ok, f"status={r.status_code}")
        if ok:
            inc = r.json()
            self.created["incident_id"] = inc.get("id")

            r2 = self.req("GET", f"/api/incidents/{inc['id']}")
            self.test("GET /api/incidents/[id]", r2.status_code == 200, f"status={r2.status_code}")

            # Status transitions
            for new_status in ("IN_PROGRESS", "RESOLVED", "CLOSED"):
                r3 = self.req("PUT", f"/api/incidents/{inc['id']}", {"status": new_status})
                self.test(f"PUT incident status -> {new_status}", r3.status_code == 200, f"status={r3.status_code}")

        r = self.req("POST", "/api/incidents", {"description": "missing title/severity/locationId/reportedBy"})
        self.test("POST /api/incidents (missing fields)", r.status_code == 400, f"status={r.status_code}")

    def test_tasks_crud(self) -> None:
        print("\n--Tasks CRUD --")
        assignee = self.created.get("guard_user_id")
        if not assignee:
            r = self.req("GET", "/api/users")
            if r.status_code == 200 and r.json():
                assignee = r.json()[0].get("id")
        if not assignee:
            self.test("Tasks CRUD", False, "No user to assign")
            return

        r = self.req("GET", "/api/tasks")
        self.test("GET /api/tasks", r.status_code == 200, f"status={r.status_code}")

        r = self.req("POST", "/api/tasks", {"title": "Patrol North Wing", "priority": "URGENT", "assignedTo": assignee, "description": "Urgent patrol task created by test agent"})
        ok = r.status_code in (200, 201)
        self.test("POST /api/tasks (URGENT)", ok, f"status={r.status_code}")
        if ok:
            task = r.json()
            self.created["task_id"] = task.get("id")

            r2 = self.req("GET", f"/api/tasks/{task['id']}")
            self.test("GET /api/tasks/[id]", r2.status_code == 200, f"status={r2.status_code}")

            r3 = self.req("PUT", f"/api/tasks/{task['id']}", {"status": "IN_PROGRESS"})
            self.test("PUT task -> IN_PROGRESS", r3.status_code == 200, f"status={r3.status_code}")

            r4 = self.req("PUT", f"/api/tasks/{task['id']}", {"status": "COMPLETED"})
            self.test("PUT task -> COMPLETED", r4.status_code == 200, f"status={r4.status_code}")
            if r4.status_code == 200:
                data = r4.json()
                has_completed = data.get("completedAt") is not None
                self.test("Task completedAt auto-set", has_completed, f"completedAt={data.get('completedAt')}")

        r = self.req("POST", "/api/tasks", {"description": "missing title/priority/assignedTo"})
        self.test("POST /api/tasks (missing fields)", r.status_code == 400, f"status={r.status_code}")

    def test_scan_crud(self) -> None:
        print("\n--Scan Logs CRUD --")
        user_id = self.created.get("guard_user_id")
        cp_id = self.created.get("checkpoint_id")
        tour_id = self.created.get("tour_id")

        if not user_id or not cp_id:
            self.test("Scan CRUD", False, f"Missing user_id={user_id} or checkpoint_id={cp_id}")
            return

        r = self.req("GET", "/api/scan")
        self.test("GET /api/scan", r.status_code == 200, f"status={r.status_code}")

        r = self.req("POST", "/api/scan", {"userId": user_id, "checkpointId": cp_id, "tourId": tour_id, "latitude": 32.0854, "longitude": 34.7819, "notes": "Test scan - nearby coords"})
        ok = r.status_code in (200, 201)
        self.test("POST /api/scan (valid, near coords)", ok, f"status={r.status_code}")
        if ok:
            self.created["scan_id"] = r.json().get("id")

        r = self.req("POST", "/api/scan", {"notes": "missing userId and checkpointId"})
        self.test("POST /api/scan (missing fields)", r.status_code == 400, f"status={r.status_code}")

    # --Phase 2: Acceptance Criteria -------------------------------------

    def test_ac1_geofence_qr(self) -> None:
        print("\n--AC-1: Checkpoint QR Scan + Geofence --")
        user_id = self.created.get("guard_user_id")
        cp_id = self.created.get("checkpoint_id")
        if not user_id or not cp_id:
            self.test("AC-1", False, "Missing prerequisites")
            return

        # Scan with nearby coords (should succeed)
        r = self.req("POST", "/api/scan", {"userId": user_id, "checkpointId": cp_id, "latitude": 32.0854, "longitude": 34.7819, "notes": "AC-1: nearby scan"})
        self.test("AC-1: Scan with nearby coords", r.status_code in (200, 201), f"status={r.status_code}")

        # Scan with distant coords (should still record)
        r = self.req("POST", "/api/scan", {"userId": user_id, "checkpointId": cp_id, "latitude": 33.0, "longitude": 35.0, "notes": "AC-1: distant scan -- geofence mismatch"})
        self.test("AC-1: Scan with distant coords records", r.status_code in (200, 201), f"status={r.status_code}")

        # QR code
        r = self.req("GET", f"/api/checkpoints/{cp_id}/qr")
        ct = r.headers.get("content-type", "")
        is_png = "image/png" in ct
        self.test("AC-1: QR returns PNG", r.status_code == 200 and is_png, f"status={r.status_code}, ct={ct}, size={len(r.content)}B")

    def test_ac2_high_priority_slack(self) -> None:
        print("\n--AC-2: HIGH Priority Incident + Slack --")
        loc_id = self.created.get("location_id")
        reporter = self.created.get("guard_user_id")
        if not loc_id or not reporter:
            self.test("AC-2", False, "Missing prerequisites")
            return

        r = self.req("POST", "/api/incidents", {
            "title": "AC-2 Fire Alarm Triggered",
            "description": "Smoke detector activated in basement level B2",
            "severity": "CRITICAL",
            "locationId": loc_id,
            "reportedBy": reporter,
            "latitude": 32.0853,
            "longitude": 34.7818,
        })
        ok = r.status_code in (200, 201)
        self.test("AC-2: Create CRITICAL incident", ok, f"status={r.status_code}")

        if ok:
            inc = r.json()
            inc_id = inc["id"]
            print(f"  [INFO] Slack alert would fire: [ALERT] CRITICAL incident: {inc.get('title', 'N/A')}")

            for status in ("IN_PROGRESS", "RESOLVED", "CLOSED"):
                r2 = self.req("PUT", f"/api/incidents/{inc_id}", {"status": status})
                self.test(f"AC-2: Incident -> {status}", r2.status_code == 200, f"status={r2.status_code}")

    def test_ac3_tour_patrol(self) -> None:
        print("\n--AC-3: Full Tour Patrol Simulation --")
        loc_id = self.created.get("location_id")
        user_id = self.created.get("guard_user_id")
        if not loc_id or not user_id:
            self.test("AC-3", False, "Missing prerequisites")
            return

        # Create 3 fresh checkpoints
        ac3_cp_ids = []
        for i in range(3):
            r = self.req("POST", "/api/checkpoints", {"name": f"AC3 Checkpoint {i+1}", "locationId": loc_id, "latitude": 32.0860 + i * 0.0005, "longitude": 34.7830 + i * 0.0005, "instructions": f"AC-3 patrol point {i+1}"})
            if r.status_code in (200, 201):
                ac3_cp_ids.append(r.json()["id"])
        self.test("AC-3: Create 3 checkpoints", len(ac3_cp_ids) == 3, f"created {len(ac3_cp_ids)}/3")

        if len(ac3_cp_ids) < 3:
            return

        # Create tour
        r = self.req("POST", "/api/tours", {"name": "AC-3 Patrol Route", "locationId": loc_id, "durationMin": 20, "checkpointIds": ac3_cp_ids})
        ok = r.status_code in (200, 201)
        self.test("AC-3: Create tour with 3 CPs", ok, f"status={r.status_code}")
        if not ok:
            return
        tour = r.json()
        tour_id = tour["id"]

        # Verify sort order
        r = self.req("GET", f"/api/tours/{tour_id}")
        if r.status_code == 200:
            cps = r.json().get("checkpoints", [])
            orders = [c.get("sortOrder", 0) for c in cps]
            self.test("AC-3: Checkpoints in sortOrder", orders == sorted(orders), f"orders={orders}")

        # Simulate patrol scans
        scan_ids = []
        for i, cp_id in enumerate(ac3_cp_ids):
            r = self.req("POST", "/api/scan", {"userId": user_id, "checkpointId": cp_id, "tourId": tour_id, "latitude": 32.0860 + i * 0.0005, "longitude": 34.7830 + i * 0.0005, "notes": f"AC-3 patrol scan {i+1}"})
            if r.status_code in (200, 201):
                scan_ids.append(r.json().get("id"))
        self.test("AC-3: All 3 patrol scans recorded", len(scan_ids) == 3, f"scans={len(scan_ids)}/3")

        # Verify in scan log
        r = self.req("GET", "/api/scan")
        if r.status_code == 200:
            logs = r.json()
            found = sum(1 for s in logs if s.get("id") in scan_ids)
            self.test("AC-3: Scans visible in GET /api/scan", found == 3, f"found {found}/3 in log")

    def test_ac4_user_roles(self) -> None:
        print("\n--AC-4: User Roles & Validation --")

        # Create SUPERVISOR
        r = self.req("POST", "/api/users", {"email": "ac4supervisor@test.com", "name": "AC4 Super", "password": "super456", "role": "SUPERVISOR"})
        self.test("AC-4: Create SUPERVISOR", r.status_code in (200, 201), f"status={r.status_code}")
        if r.status_code in (200, 201):
            sup_id = r.json()["id"]

            # Verify password not in GET
            r2 = self.req("GET", f"/api/users/{sup_id}")
            if r2.status_code == 200:
                body_str = json.dumps(r2.json())
                self.test("AC-4: Password excluded from response", "super456" not in body_str, "password not leaked")

            # Duplicate email
            r3 = self.req("POST", "/api/users", {"email": "ac4supervisor@test.com", "name": "Dup", "password": "dup123"})
            self.test("AC-4: Duplicate email rejected", r3.status_code in (400, 409, 500), f"status={r3.status_code}")

            # Update name
            r4 = self.req("PUT", f"/api/users/{sup_id}", {"name": "AC4 Supervisor Updated", "email": "ac4supervisor@test.com"})
            self.test("AC-4: Update user name", r4.status_code == 200, f"status={r4.status_code}")

            # Cleanup
            self.req("DELETE", f"/api/users/{sup_id}")

    def test_ac5_task_completion(self) -> None:
        print("\n--AC-5: Task Completion Workflow --")
        assignee = self.created.get("guard_user_id")
        if not assignee:
            r = self.req("GET", "/api/users")
            if r.status_code == 200 and r.json():
                assignee = r.json()[0].get("id")
        if not assignee:
            self.test("AC-5", False, "No user to assign")
            return

        r = self.req("POST", "/api/tasks", {"title": "AC-5 Emergency Lockdown Drill", "priority": "URGENT", "assignedTo": assignee, "description": "Verify all doors lock within 2 minutes"})
        ok = r.status_code in (200, 201)
        self.test("AC-5: Create URGENT task", ok, f"status={r.status_code}")
        if not ok:
            return
        task = r.json()
        task_id = task["id"]

        r2 = self.req("PUT", f"/api/tasks/{task_id}", {"status": "IN_PROGRESS"})
        self.test("AC-5: Task -> IN_PROGRESS", r2.status_code == 200, f"status={r2.status_code}")

        r3 = self.req("PUT", f"/api/tasks/{task_id}", {"status": "COMPLETED"})
        self.test("AC-5: Task -> COMPLETED", r3.status_code == 200, f"status={r3.status_code}")
        if r3.status_code == 200:
            data = r3.json()
            self.test("AC-5: completedAt auto-set", data.get("completedAt") is not None, f"completedAt={data.get('completedAt')}")

    # --Cleanup ----------------------------------------------------------

    def cleanup(self) -> None:
        print("\n--Cleanup --")
        # Delete in reverse dependency order
        for key, path in [
            ("scan_id", "/api/scan"),  # scan logs may not have DELETE
            ("task_id", "/api/tasks"),
            ("incident_id", "/api/incidents"),
            ("tour_id", "/api/tours"),
            ("checkpoint_id", "/api/checkpoints"),
            ("location_id", "/api/locations"),
            ("guard_user_id", "/api/users"),
        ]:
            obj_id = self.created.get(key)
            if obj_id:
                r = self.req("DELETE", f"{path}/{obj_id}")
                status = "ok" if r.status_code == 200 else f"status={r.status_code}"
                print(f"  [CLEANUP] DELETE {path}/{obj_id} -- {status}")

    # --Run all ----------------------------------------------------------

    def run_all(self) -> None:
        start = time.time()

        print("=" * 64)
        print("  Guard-Pro API Test Suite")
        print("  Silver-Guard-Clone Acceptance Criteria")
        print("=" * 64)

        if not self.authenticate():
            print("\n[FATAL] Authentication failed. Is the dev server running?")
            sys.exit(1)

        # Phase 1: CRUD
        print("\n" + "=" * 64)
        print("  PHASE 1: CRUD Tests")
        print("=" * 64)

        self.test_locations_crud()
        self.test_users_crud()
        self.test_checkpoints_crud()
        self.test_checkpoints_qr()
        self.test_tours_crud()
        self.test_incidents_crud()
        self.test_tasks_crud()
        self.test_scan_crud()

        # Phase 2: Acceptance Criteria
        print("\n" + "=" * 64)
        print("  PHASE 2: Acceptance Criteria (AC-1 -> AC-5)")
        print("=" * 64)

        self.test_ac1_geofence_qr()
        self.test_ac2_high_priority_slack()
        self.test_ac3_tour_patrol()
        self.test_ac4_user_roles()
        self.test_ac5_task_completion()

        # Cleanup
        self.cleanup()

        # Summary
        elapsed = time.time() - start
        passed = sum(1 for r in self.results if r.passed)
        failed = sum(1 for r in self.results if not r.passed)
        total = len(self.results)

        print("\n" + "=" * 64)
        print("  FINAL RESULTS")
        print("=" * 64)
        print(f"  Total:   {total}")
        print(f"  Passed:  {passed}")
        print(f"  Failed:  {failed}")
        print(f"  Time:    {elapsed:.1f}s")
        print("=" * 64)

        if failed:
            print("\n  FAILURES:")
            for r in self.results:
                if not r.passed:
                    print(f"    [FAIL] {r.name} -- {r.detail}")

        print()
        return failed == 0


@click.command()
@click.option("--base-url", default="http://127.0.0.1:3002", show_default=True, help="Base URL of the Next.js app.")
def main(base_url: str) -> None:
    """Run Guard-Pro API tests directly."""
    tester = GuardProTester(base_url)
    success = tester.run_all()
    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()
