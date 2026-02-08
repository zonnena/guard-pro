import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateDamageReportData } from "@/lib/reports/property-damage-generator";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const propertyId = searchParams.get("propertyId");

    // Single report by ID
    if (id) {
      const data = await generateDamageReportData(id);
      return NextResponse.json(data);
    }

    // List reports, optionally filtered by propertyId
    const reports = await prisma.propertyDamageReport.findMany({
      where: propertyId ? { propertyId } : undefined,
      include: {
        property: { select: { name: true } },
        reporter: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json(reports);
  } catch (error) {
    console.error("Failed to fetch damage reports:", error);
    return NextResponse.json(
      { error: "Failed to fetch damage reports" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      propertyId,
      reportedBy,
      title,
      description,
      itemsDamaged,
      location,
      witnessName,
      witnessContact,
      emergencyServicesCalled,
      emergencyServicesDetails,
      actionsTaken,
      photoUrls,
    } = body;

    if (!propertyId || !reportedBy || !title || !description) {
      return NextResponse.json(
        { error: "propertyId, reportedBy, title, and description are required" },
        { status: 400 }
      );
    }

    const report = await prisma.propertyDamageReport.create({
      data: {
        property: { connect: { id: propertyId } },
        reporter: { connect: { id: reportedBy } },
        title,
        description,
        itemsDamaged: itemsDamaged || null,
        location: location || null,
        witnessName: witnessName || null,
        witnessContact: witnessContact || null,
        emergencyServicesCalled: emergencyServicesCalled ?? false,
        emergencyServicesDetails: emergencyServicesDetails || null,
        actionsTaken: actionsTaken || null,
        photoUrls: photoUrls ? JSON.stringify(photoUrls) : null,
      },
      include: {
        property: { select: { id: true, name: true } },
        reporter: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json(report, { status: 201 });
  } catch (error) {
    console.error("Failed to create property damage report:", error);
    return NextResponse.json(
      { error: "Failed to create property damage report" },
      { status: 500 }
    );
  }
}
