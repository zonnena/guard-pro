import { useEffect, useRef } from "react";
import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { useAuthStore } from "@/stores/auth-store";
import { useShiftStore } from "@/stores/shift-store";
import { useSyncStore } from "@/stores/sync-store";
import * as gpsLogApi from "@/api/gps-log";
import * as offlineDb from "@/services/offline-db";
import { GPS_LOG_INTERVAL_MS } from "@/constants/config";

const BACKGROUND_GPS_TASK = "background-gps-tracking";

// Define the background task
TaskManager.defineTask(BACKGROUND_GPS_TASK, async ({ data, error }) => {
  if (error) {
    console.error("Background GPS error:", error);
    return;
  }

  const locations = (data as any)?.locations as Location.LocationObject[];
  if (!locations || locations.length === 0) return;

  const { user } = useAuthStore.getState();
  const { activeShift } = useShiftStore.getState();
  const { isOnline } = useSyncStore.getState();

  if (!user) return;

  for (const loc of locations) {
    const logData = {
      userId: user.id,
      shiftId: activeShift?.id,
      lat: loc.coords.latitude,
      lng: loc.coords.longitude,
      accuracy: loc.coords.accuracy ?? undefined,
    };

    if (isOnline) {
      try {
        await gpsLogApi.logGpsPosition(logData);
      } catch {
        await offlineDb.addPendingGpsLog(logData);
      }
    } else {
      await offlineDb.addPendingGpsLog(logData);
    }
  }
});

export function useBackgroundGps() {
  const isTracking = useRef(false);

  const startTracking = async (): Promise<boolean> => {
    if (isTracking.current) return true;

    const { status: fgStatus } = await Location.requestForegroundPermissionsAsync();
    if (fgStatus !== "granted") return false;

    const { status: bgStatus } = await Location.requestBackgroundPermissionsAsync();
    if (bgStatus !== "granted") return false;

    await Location.startLocationUpdatesAsync(BACKGROUND_GPS_TASK, {
      accuracy: Location.Accuracy.High,
      timeInterval: GPS_LOG_INTERVAL_MS,
      distanceInterval: 10, // or 10 meters
      deferredUpdatesInterval: GPS_LOG_INTERVAL_MS,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: "GuardPro",
        notificationBody: "Tracking patrol location",
        notificationColor: "#1a365d",
      },
    });

    isTracking.current = true;
    return true;
  };

  const stopTracking = async () => {
    if (!isTracking.current) return;
    const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_GPS_TASK);
    if (isRegistered) {
      await Location.stopLocationUpdatesAsync(BACKGROUND_GPS_TASK);
    }
    isTracking.current = false;
  };

  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, []);

  return { startTracking, stopTracking, isTracking: isTracking.current };
}
