import { NextRequest, NextResponse } from "next/server";
import { generateCheckpointTimelineData } from "@/lib/reports/checkpoint-timeline-generator";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const propertyId = searchParams.get("propertyId");
    const date = searchParams.get("date");

    if (!propertyId) {
      return NextResponse.json(
        { error: "propertyId is required" },
        { status: 400 }
      );
    }

    if (!date) {
      return NextResponse.json(
        { error: "date is required" },
        { status: 400 }
      );
    }

    const data = await generateCheckpointTimelineData(
      propertyId,
      new Date(date)
    );

    return NextResponse.json(data);
  } catch (error) {
    console.error("Failed to generate checkpoint timeline data:", error);
    return NextResponse.json(
      { error: "Failed to generate checkpoint timeline data" },
      { status: 500 }
    );
  }
}
