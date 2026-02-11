import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { eventBus } from "@/lib/event-emitter";
import { auth } from "@/lib/auth";
import { getTenantFilter } from "@/lib/tenant";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const filter = getTenantFilter(session);

    const incidents = await prisma.incident.findMany({
      where: { ...filter },
      orderBy: { createdAt: "desc" },
      include: {
        location: { select: { id: true, name: true } },
        property: { select: { id: true, name: true } },
        reporter: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json(incidents);
  } catch (error) {
    console.error("Failed to fetch incidents:", error);
    return NextResponse.json(
      { error: "Failed to fetch incidents" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    // Support batch sync
    const items = Array.isArray(body) ? body : [body];
    const results = [];

    for (const item of items) {
      const {
        title,
        description,
        severity,
        locationId,
        propertyId,
        reportedBy,
        photoUrl,
        audioUrl,
        latitude,
        longitude,
        category,
        urgency,
        unitId,
      } = item;

      if (!title || !description || !severity || !reportedBy) {
        if (!Array.isArray(body)) {
          return NextResponse.json(
            { error: "Missing required fields: title, description, severity, reportedBy" },
            { status: 400 }
          );
        }
        continue;
      }

      const incident = await prisma.incident.create({
        data: {
          title,
          description,
          severity,
          ...(locationId ? { location: { connect: { id: locationId } } } : {}),
          ...(propertyId ? { property: { connect: { id: propertyId } } } : {}),
          reporter: { connect: { id: reportedBy } },
          photoUrl: photoUrl || null,
          audioUrl: audioUrl || null,
          latitude: latitude ? parseFloat(String(latitude)) : null,
          longitude: longitude ? parseFloat(String(longitude)) : null,
          category: category || "SECURITY",
          urgency: urgency || "ROUTINE",
          ...(unitId ? { unit: { connect: { id: unitId } } } : {}),
        },
        include: {
          location: { select: { id: true, name: true } },
          property: { select: { id: true, name: true } },
          reporter: { select: { id: true, name: true, email: true } },
        },
      });

      results.push(incident);
      eventBus.emit("incident", incident);
    }

    if (results.length === 1) {
      return NextResponse.json(results[0], { status: 201 });
    }
    return NextResponse.json(results, { status: 201 });
  } catch (error) {
    console.error("Failed to create incident:", error);
    return NextResponse.json(
      { error: "Failed to create incident" },
      { status: 500 }
    );
  }
}
