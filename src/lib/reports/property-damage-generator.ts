import { prisma } from "@/lib/db";
import { formatDate, type DamageReportData } from "./pdf-utils";

/**
 * Generate a property-damage report data structure from a stored
 * PropertyDamageReport record.
 */
export async function generateDamageReportData(
  reportId: string,
): Promise<DamageReportData> {
  const report = await prisma.propertyDamageReport.findUniqueOrThrow({
    where: { id: reportId },
    include: {
      property: true,
      reporter: true,
    },
  });

  // photoUrls is stored as a JSON string (stringified array) or null
  let photoUrls: string[] = [];
  if (report.photoUrls) {
    try {
      const parsed: unknown = JSON.parse(report.photoUrls);
      if (Array.isArray(parsed)) {
        photoUrls = parsed.filter(
          (u): u is string => typeof u === "string",
        );
      }
    } catch {
      // If parsing fails treat it as a single URL
      photoUrls = [report.photoUrls];
    }
  }

  return {
    propertyName: report.property.name,
    title: report.title,
    description: report.description,
    reportedBy: report.reporter.name,
    reportedAt: formatDate(report.createdAt),
    itemsDamaged: report.itemsDamaged ?? "",
    location: report.location ?? "",
    witnessName: report.witnessName ?? "",
    witnessContact: report.witnessContact ?? "",
    emergencyServicesCalled: report.emergencyServicesCalled,
    emergencyServicesDetails: report.emergencyServicesDetails ?? "",
    actionsTaken: report.actionsTaken ?? "",
    photoUrls,
    status: report.status,
  };
}
