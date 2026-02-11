import React, { useEffect } from "react";
import { useRouter } from "expo-router";
import { useAuthStore } from "@/stores/auth-store";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export default function IndexScreen() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated) {
        router.replace("/(tabs)/home");
      } else {
        router.replace("/login");
      }
    }
  }, [isAuthenticated, isLoading, router]);

  return <LoadingSpinner message="Loading..." />;
}
