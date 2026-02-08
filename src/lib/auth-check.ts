import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Role } from "@/lib/roles";

export async function requireRole(...allowedRoles: Role[]) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  const role = (session.user as { role: string }).role as Role;
  if (!allowedRoles.includes(role)) {
    redirect("/dashboard");
  }
  return session;
}
