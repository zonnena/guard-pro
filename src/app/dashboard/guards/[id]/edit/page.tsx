import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth-check";
import UserForm from "@/components/forms/UserForm";

export const metadata = {
  title: "Edit Guard | GuardPro",
};

export default async function EditGuardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("ADMIN");

  const { id } = await params;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      companyId: true,
      propertyId: true,
    },
  });

  if (!user) {
    notFound();
  }

  return <UserForm user={user} />;
}
