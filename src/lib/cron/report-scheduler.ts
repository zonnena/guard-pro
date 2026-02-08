import { prisma } from "@/lib/db";
import { generateDarData } from "@/lib/reports/dar-generator";
import { darEmailTemplate } from "@/lib/email/templates";
import { sendEmail } from "@/lib/email";

export async function runDailyReportDistribution() {
  const now = new Date();
  const currentHour = now.getUTCHours();

  // Find all active DAR distributions scheduled for this hour
  const distributions = await prisma.reportDistribution.findMany({
    where: {
      active: true,
      reportType: "DAR",
      scheduledHour: currentHour,
    },
    include: {
      property: true,
    },
  });

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  for (const dist of distributions) {
    try {
      const darData = await generateDarData(dist.propertyId, yesterday);

      const html = darEmailTemplate({
        propertyName: darData.propertyName,
        date: darData.date,
        totalShifts: darData.totalShifts,
        totalScans: darData.totalScans,
        totalIncidents: darData.totalIncidents,
      });

      await sendEmail({
        to: dist.recipientEmail,
        subject: `Daily Activity Report - ${darData.propertyName} - ${darData.date}`,
        html,
      });

      await prisma.reportDistribution.update({
        where: { id: dist.id },
        data: { lastSentAt: new Date() },
      });
    } catch (error) {
      console.error(`Failed to send DAR for property ${dist.propertyId}:`, error);
    }
  }

  return { processed: distributions.length };
}
