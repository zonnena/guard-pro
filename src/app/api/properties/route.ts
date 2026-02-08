import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { getTenantFilter } from "@/lib/tenant";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const filter = getTenantFilter(session);

  const properties = await prisma.property.findMany({
    where: { active: true, ...filter },
    select: {
      id: true,
      name: true,
      address: true,
      lat: true,
      lng: true,
      description: true,
      gpsRadius: true,
      timezone: true,
      companyId: true,
      company: { select: { id: true, name: true } },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(properties);
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { companyId, name, address, lat, lng, description, gpsRadius, timezone } = body;

    if (!companyId || !name) {
      return NextResponse.json({ error: "companyId and name are required" }, { status: 400 });
    }

    const property = await prisma.property.create({
      data: {
        company: { connect: { id: companyId } },
        name,
        address: address || "",
        lat: lat != null ? parseFloat(String(lat)) : null,
        lng: lng != null ? parseFloat(String(lng)) : null,
        description: description || null,
        gpsRadius: gpsRadius != null ? parseFloat(String(gpsRadius)) : 50,
        timezone: timezone || "UTC",
      },
    });

    return NextResponse.json(property, { status: 201 });
  } catch (error) {
    console.error("Failed to create property:", error);
    return NextResponse.json({ error: "Failed to create property" }, { status: 500 });
  }
}
