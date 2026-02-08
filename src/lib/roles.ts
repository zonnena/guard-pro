export type Role = "ADMIN" | "SUPERVISOR" | "GUARD";

export const NAV_PERMISSIONS: Record<string, Role[]> = {
  "/dashboard": ["ADMIN", "SUPERVISOR", "GUARD"],
  "/dashboard/locations": ["ADMIN", "SUPERVISOR"],
  "/dashboard/checkpoints": ["ADMIN", "SUPERVISOR"],
  "/dashboard/tours": ["ADMIN", "SUPERVISOR"],
  "/dashboard/incidents": ["ADMIN", "SUPERVISOR"],
  "/dashboard/tasks": ["ADMIN", "SUPERVISOR"],
  "/dashboard/scan-history": ["ADMIN", "SUPERVISOR", "GUARD"],
  "/dashboard/guards": ["ADMIN"],
};

export function canAccess(role: Role, path: string): boolean {
  // Check exact match first, then check parent paths
  for (const [route, roles] of Object.entries(NAV_PERMISSIONS)) {
    if (path.startsWith(route) && route !== "/dashboard") {
      return roles.includes(role);
    }
  }
  return true; // /dashboard itself is accessible to all
}
