import Constants from "expo-constants";

// API base URL - set via Expo env or fallback to localhost
const devUrl = "http://192.168.8.93:3000"; // Local network (phone must be on same WiFi)
const prodUrl = "https://guard-pro-web-production.up.railway.app";

export const API_BASE_URL =
  Constants.expoConfig?.extra?.apiUrl ?? __DEV__ ? devUrl : prodUrl;

export const GPS_LOG_INTERVAL_MS = 60_000; // 60 seconds
export const TASK_POLL_INTERVAL_MS = 60_000;
export const SYNC_RETRY_DELAY_MS = 5_000;
export const MAX_SYNC_RETRIES = 3;
export const DEFAULT_GPS_RADIUS = 50; // meters
