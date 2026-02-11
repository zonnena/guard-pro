import { useState, useEffect, useCallback } from "react";
import * as Location from "expo-location";

interface LocationState {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  isLoading: boolean;
  error: string | null;
}

export function useLocation() {
  const [location, setLocation] = useState<LocationState>({
    latitude: null,
    longitude: null,
    accuracy: null,
    isLoading: false,
    error: null,
  });

  const requestPermission = useCallback(async (): Promise<boolean> => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === "granted";
  }, []);

  const getCurrentLocation = useCallback(async () => {
    setLocation((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const hasPermission = await requestPermission();
      if (!hasPermission) {
        setLocation((prev) => ({
          ...prev,
          isLoading: false,
          error: "Location permission denied",
        }));
        return null;
      }

      const result = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const loc = {
        latitude: result.coords.latitude,
        longitude: result.coords.longitude,
        accuracy: result.coords.accuracy,
        isLoading: false,
        error: null,
      };
      setLocation(loc);
      return loc;
    } catch (err: any) {
      setLocation((prev) => ({
        ...prev,
        isLoading: false,
        error: err.message || "Failed to get location",
      }));
      return null;
    }
  }, [requestPermission]);

  return { ...location, getCurrentLocation, requestPermission };
}
