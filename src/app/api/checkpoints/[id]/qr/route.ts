import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const checkpoint = await prisma.checkpoint.findUnique({
      where: { id },
    });

    if (!checkpoint) {
      return NextResponse.json(
        { error: "Checkpoint not found" },
        { status: 404 }
      );
    }

    const qrData = JSON.stringify({
      checkpointId: checkpoint.id,
      qrCode: checkpoint.qrCode,
      name: checkpoint.name,
    });

    const buffer = await QRCode.toBuffer(qrData, {
      width: 300,
      margin: 2,
    });

    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Failed to generate QR code:", error);
    return NextResponse.json(
      { error: "Failed to generate QR code" },
      { status: 500 }
    );
  }
}
