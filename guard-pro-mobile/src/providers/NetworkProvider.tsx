import React from "react";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";

export function NetworkProvider({ children }: { children: React.ReactNode }) {
  useNetworkStatus();
  return <>{children}</>;
}
