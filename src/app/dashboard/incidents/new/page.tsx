import { prisma } from "@/lib/db";
import IncidentForm from "@/components/forms/IncidentForm";

export const metadata = {
  title: "Report Incident | GuardPro",
};

export default async function NewIncidentPage() {
  const [locations, users] = await Promise.all([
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

  return <IncidentForm locations={locations} users={users} />;
}
