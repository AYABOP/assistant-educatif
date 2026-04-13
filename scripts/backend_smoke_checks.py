"""Basic backend smoke checks for demo readiness.

Run with backend running locally:
  python scripts/backend_smoke_checks.py
"""

from __future__ import annotations

import os
import sys
from dataclasses import dataclass

import requests

BASE_URL = os.getenv("BASE_URL", "http://127.0.0.1:8000/api/v1")
EMAIL = os.getenv("SMOKE_EMAIL", "smoke_user@example.com")
PASSWORD = os.getenv("SMOKE_PASSWORD", "Password123")


@dataclass
class SmokeResult:
    name: str
    ok: bool
    detail: str


def check(name: str, condition: bool, detail: str) -> SmokeResult:
    return SmokeResult(name=name, ok=condition, detail=detail)


def main() -> int:
    results: list[SmokeResult] = []

    register_payload = {
        "full_name": "Smoke User",
        "email": EMAIL,
        "password": PASSWORD,
        "preferred_language": "en",
    }
    register_res = requests.post(f"{BASE_URL}/auth/register", json=register_payload, timeout=20)

    if register_res.status_code not in (201, 400):
        results.append(check("register", False, f"Unexpected status: {register_res.status_code}"))
    else:
        results.append(check("register", True, f"status={register_res.status_code}"))

    login_res = requests.post(
        f"{BASE_URL}/auth/login",
        json={"email": EMAIL, "password": PASSWORD},
        timeout=20,
    )
    if login_res.status_code != 200:
        results.append(check("login", False, f"status={login_res.status_code}"))
        _print(results)
        return 1

    token = login_res.json().get("access_token")
    headers = {"Authorization": f"Bearer {token}"}
    results.append(check("login", bool(token), "token received" if token else "missing token"))

    me_res = requests.get(f"{BASE_URL}/auth/me", headers=headers, timeout=20)
    results.append(check("auth/me", me_res.status_code == 200, f"status={me_res.status_code}"))

    sessions_res = requests.get(f"{BASE_URL}/sessions", headers=headers, timeout=20)
    results.append(check("sessions list", sessions_res.status_code == 200, f"status={sessions_res.status_code}"))

    _print(results)
    return 0 if all(item.ok for item in results) else 1


def _print(results: list[SmokeResult]) -> None:
    for result in results:
        status = "OK" if result.ok else "FAIL"
        print(f"[{status}] {result.name}: {result.detail}")


if __name__ == "__main__":
    raise SystemExit(main())
