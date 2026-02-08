import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const distribution = await prisma.reportDistribution.findUnique({
      where: { id },
      include: {
        property: { select: { id: true, name: true } },
      },
    });

    if (!distribution) {
      return NextResponse.json({ error: "Distribution not found" }, { status: 404 });
    }

    return NextResponse.json(distribution);
  } catch (error) {
    console.error("Failed to fetch distribution:", error);
    return NextResponse.json({ error: "Failed to fetch distribution" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const existing = await prisma.reportDistribution.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Distribution not found" }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (body.reportType !== undefined) data.reportType = body.reportType;
    if (body.recipientEmail !== undefined) data.recipientEmail = body.recipientEmail;
    if (body.frequency !== undefined) data.frequency = body.frequency;
    if (body.scheduledHour !== undefined) data.scheduledHour = parseInt(String(body.scheduledHour));
    if (body.active !== undefined) data.active = body.active;

    const distribution = await prisma.reportDistribution.update({
      where: { id },
      data,
      include: {
        property: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json(distribution);
  } catch (error) {
    console.error("Failed to update distribution:", error);
    return NextResponse.json({ error: "Failed to update distribution" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await prisma.reportDistribution.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Distribution not found" }, { status: 404 });
    }

    await prisma.reportDistribution.updateMany({ where: { id }, data: { active: false } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete distribution:", error);
    return NextResponse.json({ error: "Failed to delete distribution" }, { status: 500 });
  }
}
