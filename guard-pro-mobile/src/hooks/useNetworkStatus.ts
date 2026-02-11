import { useEffect } from "react";
import NetInfo from "@react-native-community/netinfo";
import { useSyncStore } from "@/stores/sync-store";
import { syncAll, updatePendingCounts } from "@/services/sync-engine";

export function useNetworkStatus() {
  const { isOnline, setOnline } = useSyncStore();

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const online = state.isConnected === true && state.isInternetReachable !== false;
      const wasOffline = !useSyncStore.getState().isOnline;
      setOnline(online);

      // Auto-sync when coming back online
      if (online && wasOffline) {
        syncAll();
      }
    });

    // Initial check
    NetInfo.fetch().then((state) => {
      setOnline(state.isConnected === true && state.isInternetReachable !== false);
    });

    updatePendingCounts();

    return () => unsubscribe();
  }, [setOnline]);

  return { isOnline };
}
