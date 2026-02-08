import { prisma } from "@/lib/db";
import TourForm from "@/components/forms/TourForm";

export const metadata = {
  title: "New Tour | GuardPro",
};

export default async function NewTourPage() {
  const [locations, checkpoints] = await Promise.all([
    prisma.location.findMany({
      where: { active: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.checkpoint.findMany({
      where: { active: true },
      select: { id: true, name: true, locationId: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return <TourForm locations={locations} checkpoints={checkpoints} />;
}
