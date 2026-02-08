import { requireRole } from "@/lib/auth-check";
import UserForm from "@/components/forms/UserForm";

export const metadata = {
  title: "Add Guard | GuardPro",
};

export default async function NewGuardPage() {
  await requireRole("ADMIN");

  return <UserForm />;
}
