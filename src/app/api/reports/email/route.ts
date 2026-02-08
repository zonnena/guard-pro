import { NextRequest, NextResponse } from "next/server";
import { generateDarData } from "@/lib/reports/dar-generator";
import { generateCheckpointTimelineData } from "@/lib/reports/checkpoint-timeline-generator";
import { generateDamageReportData } from "@/lib/reports/property-damage-generator";
import { sendEmail } from "@/lib/email";
import {
  darEmailTemplate,
  checkpointTimelineEmailTemplate,
  damageReportEmailTemplate,
} from "@/lib/email/templates";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { reportType, propertyId, date, reportId, recipientEmail } = body;

    if (!reportType || !recipientEmail) {
      return NextResponse.json(
        { error: "reportType and recipientEmail are required" },
        { status: 400 }
      );
    }

    switch (reportType) {
      case "DAR": {
        if (!propertyId || !date) {
          return NextResponse.json(
            { error: "propertyId and date are required for DAR reports" },
            { status: 400 }
          );
        }

        const darData = await generateDarData(propertyId, new Date(date));
        const html = darEmailTemplate({
          propertyName: darData.propertyName,
          date: darData.date,
          totalShifts: darData.totalShifts,
          totalScans: darData.totalScans,
          totalIncidents: darData.totalIncidents,
        });

        await sendEmail({
          to: recipientEmail,
          subject: `Daily Activity Report - ${darData.propertyName} - ${darData.date}`,
          html,
        });

        return NextResponse.json({ success: true, reportType: "DAR" });
      }

      case "CHECKPOINT_TIMELINE": {
        if (!propertyId || !date) {
          return NextResponse.json(
            {
              error:
                "propertyId and date are required for Checkpoint Timeline reports",
            },
            { status: 400 }
          );
        }

        const timelineData = await generateCheckpointTimelineData(
          propertyId,
          new Date(date)
        );
        const html = checkpointTimelineEmailTemplate({
          propertyName: timelineData.propertyName,
          date: timelineData.date,
          totalExpected: timelineData.totalExpected,
          totalActual: timelineData.totalActual,
          gapCount: timelineData.gaps.length,
        });

        await sendEmail({
          to: recipientEmail,
          subject: `Checkpoint Timeline - ${timelineData.propertyName} - ${timelineData.date}`,
          html,
        });

        return NextResponse.json({
          success: true,
          reportType: "CHECKPOINT_TIMELINE",
        });
      }

      case "DAMAGE": {
        if (!reportId) {
          return NextResponse.json(
            { error: "reportId is required for Damage reports" },
            { status: 400 }
          );
        }

        const damageData = await generateDamageReportData(reportId);
        const html = damageReportEmailTemplate({
          propertyName: damageData.propertyName,
          title: damageData.title,
          reportedBy: damageData.reportedBy,
          reportedAt: damageData.reportedAt,
          status: damageData.status,
        });

        await sendEmail({
          to: recipientEmail,
          subject: `Property Damage Report - ${damageData.propertyName} - ${damageData.title}`,
          html,
        });

        return NextResponse.json({ success: true, reportType: "DAMAGE" });
      }

      default:
        return NextResponse.json(
          {
            error:
              "Invalid reportType. Must be DAR, CHECKPOINT_TIMELINE, or DAMAGE",
          },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("Failed to send report email:", error);
    return NextResponse.json(
      { error: "Failed to send report email" },
      { status: 500 }
    );
  }
}
