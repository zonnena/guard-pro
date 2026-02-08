import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const propertyId = req.nextUrl.searchParams.get("propertyId");
    const reportType = req.nextUrl.searchParams.get("reportType");

    const where: Record<string, unknown> = { active: true };
    if (propertyId) where.propertyId = propertyId;
    if (reportType) where.reportType = reportType;

    const distributions = await prisma.reportDistribution.findMany({
      where,
      include: {
        property: { select: { id: true, name: true } },
      },
      orderBy: { recipientEmail: "asc" },
    });

    return NextResponse.json(distributions);
  } catch (error) {
    console.error("Failed to fetch report distributions:", error);
    return NextResponse.json(
      { error: "Failed to fetch report distributions" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { reportType, propertyId, recipientEmail, frequency, scheduledHour } = body;

    if (!reportType || !propertyId || !recipientEmail) {
      return NextResponse.json(
        { error: "reportType, propertyId, and recipientEmail are required" },
        { status: 400 }
      );
    }

    const distribution = await prisma.reportDistribution.create({
      data: {
        reportType,
        property: { connect: { id: propertyId } },
        recipientEmail,
        frequency: frequency || "DAILY",
        scheduledHour: scheduledHour != null ? parseInt(String(scheduledHour)) : 4,
      },
      include: {
        property: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json(distribution, { status: 201 });
  } catch (error) {
    console.error("Failed to create report distribution:", error);
    return NextResponse.json(
      { error: "Failed to create report distribution" },
      { status: 500 }
    );
  }
}
