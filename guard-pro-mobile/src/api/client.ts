import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { API_BASE_URL } from "@/constants/config";

const SESSION_TOKEN_KEY = "authjs.session-token";
const COOKIE_NAME_SECURE = "__Secure-authjs.session-token";
const COOKIE_NAME_PLAIN = "authjs.session-token";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
  // Allow cookies
  withCredentials: true,
});

// Request interceptor: inject session cookie (both secure and plain names)
apiClient.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync(SESSION_TOKEN_KEY);
  if (token) {
    config.headers.Cookie = `${COOKIE_NAME_SECURE}=${token}; ${COOKIE_NAME_PLAIN}=${token}`;
  }
  return config;
});

// Response interceptor: extract and store session cookie
apiClient.interceptors.response.use(
  (response) => {
    const setCookie = response.headers["set-cookie"];
    if (setCookie) {
      const cookies = Array.isArray(setCookie) ? setCookie : [setCookie];
      for (const cookie of cookies) {
        const match = cookie.match(/(?:__Secure-)?authjs\.session-token=([^;]+)/);
        if (match) {
          SecureStore.setItemAsync(SESSION_TOKEN_KEY, match[1]);
        }
      }
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired — clear stored token
      SecureStore.deleteItemAsync(SESSION_TOKEN_KEY);
    }
    return Promise.reject(error);
  }
);

export async function getStoredToken(): Promise<string | null> {
  return SecureStore.getItemAsync(SESSION_TOKEN_KEY);
}

export async function setStoredToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(SESSION_TOKEN_KEY, token);
}

export async function clearStoredToken(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_TOKEN_KEY);
}
