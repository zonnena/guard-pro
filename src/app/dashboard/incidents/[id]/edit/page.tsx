import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import IncidentForm from "@/components/forms/IncidentForm";

export const metadata = {
  title: "Edit Incident | GuardPro",
};

export default async function EditIncidentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [incident, locations, users] = await Promise.all([
    prisma.incident.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        severity: true,
        status: true,
        locationId: true,
        reportedBy: true,
        photoUrl: true,
        category: true,
        urgency: true,
        audioUrl: true,
        unitId: true,
        propertyId: true,
      },
    }),
    prisma.location.findMany({
      where: { active: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.user.findMany({
      where: { active: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!incident) {
    notFound();
  }

  return (
    <IncidentForm locations={locations} users={users} incident={incident} />
  );
}
