"""NextAuth session cookie manager.

Authenticates against the Guard-Pro NextAuth credentials provider
and returns a session cookie string for use in subsequent API requests.
"""

import requests


class AuthError(Exception):
    """Raised when authentication fails."""


def authenticate(base_url: str, email: str, password: str) -> str:
    """Obtain a NextAuth session cookie via the credentials provider.

    1. GET /api/auth/csrf to obtain the CSRF token.
    2. POST /api/auth/callback/credentials with email, password, and csrfToken.
    3. Extract the session-token cookie from the response.

    Returns:
        The session cookie string (e.g. "authjs.session-token=...").

    Raises:
        AuthError: If any step of the authentication flow fails.
    """
    session = requests.Session()

    # Step 1 — fetch CSRF token
    csrf_url = f"{base_url}/api/auth/csrf"
    try:
        csrf_resp = session.get(csrf_url, timeout=10)
        csrf_resp.raise_for_status()
    except requests.RequestException as exc:
        raise AuthError(f"Failed to fetch CSRF token from {csrf_url}: {exc}") from exc

    csrf_data = csrf_resp.json()
    csrf_token = csrf_data.get("csrfToken")
    if not csrf_token:
        raise AuthError(f"No csrfToken in response from {csrf_url}: {csrf_data}")

    # Step 2 — POST credentials
    callback_url = f"{base_url}/api/auth/callback/credentials"
    payload = {
        "email": email,
        "password": password,
        "csrfToken": csrf_token,
        "json": "true",
    }
    try:
        auth_resp = session.post(
            callback_url,
            data=payload,
            timeout=10,
            allow_redirects=False,
        )
    except requests.RequestException as exc:
        raise AuthError(f"Credentials POST failed: {exc}") from exc

    # Step 3 — extract session cookie
    # NextAuth v5 uses "authjs.session-token" in dev,
    # "__Secure-authjs.session-token" in production.
    cookie_name = None
    for name in ("authjs.session-token", "__Secure-authjs.session-token"):
        if name in session.cookies:
            cookie_name = name
            break

    if cookie_name is None:
        raise AuthError(
            "No session cookie found after authentication. "
            f"Status {auth_resp.status_code}. "
            "Check that the email/password are valid and the app is running."
        )

    cookie_value = session.cookies[cookie_name]
    return f"{cookie_name}={cookie_value}"
