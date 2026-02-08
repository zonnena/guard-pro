import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

/* eslint-disable @typescript-eslint/no-explicit-any */

export async function requireAuth() {
  const session = await auth();
  if (!session?.user) {
    return { session: null, response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return { session, response: null };
}

/**
 * Returns a Prisma `where` filter based on the user's role and tenant scope.
 * - ADMIN: no filter (HQ view)
 * - SUPERVISOR: company-level filter
 * - PROPERTY_ADMIN / GUARD: property-level filter
 */
export function getTenantFilter(session: any) {
  const user = session?.user ?? session;
  const role = user?.role as string | undefined;
  const companyId = user?.companyId as string | null | undefined;
  const propertyId = user?.propertyId as string | null | undefined;

  switch (role) {
    case "ADMIN":
      return {};
    case "SUPERVISOR":
      return companyId ? { companyId } : {};
    case "PROPERTY_ADMIN":
    case "GUARD":
      return propertyId ? { propertyId } : {};
    default:
      return {};
  }
}

/**
 * Returns a user-scoped filter for the Users API.
 */
export function getUserTenantFilter(session: any) {
  const user = session?.user ?? session;
  const role = user?.role as string | undefined;
  const companyId = user?.companyId as string | null | undefined;
  const propertyId = user?.propertyId as string | null | undefined;

  switch (role) {
    case "ADMIN":
      return {};
    case "SUPERVISOR":
      return companyId ? { companyId } : {};
    case "PROPERTY_ADMIN":
      return propertyId ? { propertyId } : {};
    default:
      return { id: user?.id };
  }
}

/**
 * Checks if the current user can manage a resource based on tenant ownership.
 */
export function canManageResource(
  session: any,
  resourceCompanyId?: string | null,
  resourcePropertyId?: string | null
): boolean {
  const user = session?.user ?? session;
  const role = user?.role as string | undefined;
  const companyId = user?.companyId as string | null | undefined;
  const propertyId = user?.propertyId as string | null | undefined;

  switch (role) {
    case "ADMIN":
      return true;
    case "SUPERVISOR":
      return !resourceCompanyId || resourceCompanyId === companyId;
    case "PROPERTY_ADMIN":
      return !resourcePropertyId || resourcePropertyId === propertyId;
    default:
      return false;
  }
}
