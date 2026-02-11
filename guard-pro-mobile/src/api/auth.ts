import axios from "axios";
import { API_BASE_URL } from "@/constants/config";
import { apiClient, setStoredToken, clearStoredToken } from "./client";
import type { Session } from "@/types/models";

/**
 * Full NextAuth credentials login flow:
 * 1. GET /api/auth/csrf → get CSRF token + cookie
 * 2. POST /api/auth/callback/credentials → email+password+csrfToken
 * 3. Extract authjs.session-token from Set-Cookie
 * 4. Store token in SecureStore
 */
export async function login(email: string, password: string): Promise<Session> {
  // Step 1: Get CSRF token
  const csrfRes = await axios.get(`${API_BASE_URL}/api/auth/csrf`, {
    withCredentials: true,
  });
  const csrfToken = csrfRes.data.csrfToken;

  // Step 2: POST credentials
  const loginRes = await axios.post(
    `${API_BASE_URL}/api/auth/callback/credentials`,
    new URLSearchParams({
      email,
      password,
      csrfToken,
      json: "true",
    }).toString(),
    {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      withCredentials: true,
      maxRedirects: 0,
      validateStatus: (status) => status < 400 || status === 302,
    }
  );

  // Step 3: Extract session token from Set-Cookie
  const setCookie = loginRes.headers["set-cookie"];
  if (setCookie) {
    const cookies = Array.isArray(setCookie) ? setCookie : [setCookie];
    for (const cookie of cookies) {
      const match = cookie.match(/(?:__Secure-)?authjs\.session-token=([^;]+)/);
      if (match) {
        await setStoredToken(match[1]);
        break;
      }
    }
  }

  // Step 4: Validate session
  const session = await getSession();
  if (!session) {
    throw new Error("Login failed: unable to establish session");
  }
  return session;
}

export async function getSession(): Promise<Session | null> {
  try {
    const res = await apiClient.get("/api/auth/session");
    if (res.data?.user?.id) {
      return res.data as Session;
    }
    return null;
  } catch {
    return null;
  }
}

export async function logout(): Promise<void> {
  try {
    // Get CSRF token for sign out
    const csrfRes = await apiClient.get("/api/auth/csrf");
    const csrfToken = csrfRes.data.csrfToken;

    await apiClient.post(
      "/api/auth/signout",
      new URLSearchParams({ csrfToken }).toString(),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );
  } catch {
    // Ignore errors on logout
  } finally {
    await clearStoredToken();
  }
}
