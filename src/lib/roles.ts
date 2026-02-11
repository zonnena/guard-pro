export type Role = "ADMIN" | "SUPERVISOR" | "PROPERTY_ADMIN" | "GUARD";

export const NAV_PERMISSIONS: Record<string, Role[]> = {
  "/dashboard": ["ADMIN", "SUPERVISOR", "PROPERTY_ADMIN", "GUARD"],
  "/dashboard/companies": ["ADMIN"],
  "/dashboard/properties": ["ADMIN", "SUPERVISOR", "PROPERTY_ADMIN"],
  "/dashboard/locations": ["ADMIN", "SUPERVISOR"],
  "/dashboard/checkpoints": ["ADMIN", "SUPERVISOR", "PROPERTY_ADMIN"],
  "/dashboard/tours": ["ADMIN", "SUPERVISOR", "PROPERTY_ADMIN"],
  "/dashboard/incidents": ["ADMIN", "SUPERVISOR", "PROPERTY_ADMIN"],
  "/dashboard/tasks": ["ADMIN", "SUPERVISOR", "PROPERTY_ADMIN"],
  "/dashboard/scan-history": ["ADMIN", "SUPERVISOR", "PROPERTY_ADMIN", "GUARD"],
  "/dashboard/monitor": ["ADMIN", "SUPERVISOR", "PROPERTY_ADMIN"],
  "/dashboard/reports": ["ADMIN", "SUPERVISOR", "PROPERTY_ADMIN"],
  "/dashboard/parking": ["ADMIN", "SUPERVISOR", "PROPERTY_ADMIN"],
  "/dashboard/guards": ["ADMIN", "SUPERVISOR"],
  "/dashboard/agent": ["ADMIN", "SUPERVISOR"],
};

export function canAccess(role: Role, path: string): boolean {
  for (const [route, roles] of Object.entries(NAV_PERMISSIONS)) {
    if (path.startsWith(route) && route !== "/dashboard") {
      return roles.includes(role);
    }
  }
  return true;
}
