import { NextResponse } from "next/server";
import { getBookings } from "@/lib/data";
import { DEFAULT_VISIT_SCHEDULE, generateSlots, groupByDay } from "@/lib/availability";
import { BRAND } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const bookings = await getBookings();
    const taken = bookings
      .filter((b) => b.status === "confirmed")
      .map((b) => new Date(b.slotIso).toISOString());

    const slots = generateSlots({ timeZone: BRAND.timezone, taken });

    return NextResponse.json({
      days: groupByDay(slots),
      total: slots.filter((s) => !s.busy).length,
      leadTime: `${DEFAULT_VISIT_SCHEDULE.leadTimeHours} hours`,
      timeZone: BRAND.timezone,
    });
  } catch (err) {
    console.error("availability error", err);
    return NextResponse.json(
      { error: "Couldn't load the calendar just now. Give the studio a call and we'll book you in by hand." },
      { status: 500 },
    );
  }
}
