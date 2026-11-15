import { NextRequest, NextResponse } from "next/server";
import { getCalendarData } from "@/lib/availability";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const facilityId = parseInt(id, 10);

  if (isNaN(facilityId)) {
    return NextResponse.json({ error: "Invalid facility ID" }, { status: 400 });
  }

  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from") || new Date().toISOString().split("T")[0];
  const to =
    searchParams.get("to") ||
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

  try {
    const data = await getCalendarData(facilityId, from, to);

    // Format events for FullCalendar
    const events = [
      ...data.bookings.map((b) => {
        const dateStr = b.bookingDate.toISOString().split("T")[0];
        const isApproved = b.status === "DISETUJUI";

        return {
          id: `booking-${b.id}`,
          title: `${b.eventName} (${b.user.unitName || b.user.name})`,
          start: `${dateStr}T${b.startTime}:00`,
          end: `${dateStr}T${b.endTime}:00`,
          backgroundColor: isApproved ? "#10b981" : "#f59e0b",
          borderColor: isApproved ? "#059669" : "#d97706",
          textColor: "#ffffff",
          extendedProps: {
            type: "booking",
            status: b.status,
            unit: b.user.unitName || b.user.name,
            eventName: b.eventName,
          },
        };
      }),
      ...data.blockedSlots.map((bs) => {
        const dateStr = bs.blockDate.toISOString().split("T")[0];

        return {
          id: `block-${bs.id}`,
          title: `DIBLOKIR: ${bs.reason}`,
          start: `${dateStr}T${bs.startTime}:00`,
          end: `${dateStr}T${bs.endTime}:00`,
          backgroundColor: "#475569",
          borderColor: "#334155",
          textColor: "#ffffff",
          extendedProps: {
            type: "blocked",
            reason: bs.reason,
          },
        };
      }),
    ];

    return NextResponse.json({ events });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
