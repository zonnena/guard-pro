import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { generateDarData } from "@/lib/reports/dar-generator";
import { auth } from "@/lib/auth";
import React from "react";
import DarDocument from "@/components/pdf/DarDocument";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const propertyId = searchParams.get("propertyId");
    const date = searchParams.get("date");

    if (!propertyId || !date) {
      return NextResponse.json(
        { error: "propertyId and date are required" },
        { status: 400 }
      );
    }

    const data = await generateDarData(propertyId, new Date(date));

    const buffer = await renderToBuffer(
      React.createElement(DarDocument, { data }) as any
    );

    return new NextResponse(buffer as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="DAR-${data.propertyName.replace(/\s+/g, "_")}-${date}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Failed to generate DAR PDF:", error);
    return NextResponse.json(
      { error: "Failed to generate PDF" },
      { status: 500 }
    );
  }
}
