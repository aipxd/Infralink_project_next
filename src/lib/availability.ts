import { prisma } from "@/lib/db";
import { Prisma } from "@prisma/client";

/**
 * Check for scheduling conflicts with approved bookings and blocked slots.
 * Returns true if there is a conflict.
 */
export async function hasConflict(
  facilityId: number,
  date: string,
  startTime: string,
  endTime: string,
  excludeBookingId?: number,
  tx?: Prisma.TransactionClient
): Promise<boolean> {
  const client = tx || prisma;

  const conflicts = await client.$queryRaw<{ count: bigint }[]>`
    SELECT COUNT(*) as count FROM (
      SELECT 1 FROM bookings
      WHERE facility_id = ${facilityId}
        AND booking_date = ${date}::date
        AND status = 'DISETUJUI'
        AND start_time < ${endTime}
        AND end_time > ${startTime}
        ${excludeBookingId ? Prisma.sql`AND id != ${excludeBookingId}` : Prisma.empty}
      UNION ALL
      SELECT 1 FROM blocked_slots
      WHERE facility_id = ${facilityId}
        AND block_date = ${date}::date
        AND start_time < ${endTime}
        AND end_time > ${startTime}
    ) AS conflicts
  `;

  return Number(conflicts[0].count) > 0;
}

/**
 * Check for pending (DIAJUKAN) bookings that overlap with a given time range.
 * Used for warning approvers about competing requests.
 */
export async function getPendingOverlaps(
  facilityId: number,
  date: string,
  startTime: string,
  endTime: string,
  excludeBookingId?: number
) {
  return prisma.booking.findMany({
    where: {
      facilityId,
      bookingDate: new Date(date),
      status: "DIAJUKAN",
      startTime: { lt: endTime },
      endTime: { gt: startTime },
      ...(excludeBookingId ? { id: { not: excludeBookingId } } : {}),
    },
    include: {
      user: { select: { name: true, unitName: true } },
    },
    orderBy: { createdAt: "asc" },
  });
}

/**
 * Get calendar data for a facility within a date range.
 */
export async function getCalendarData(
  facilityId: number,
  from: string,
  to: string
) {
  const [bookings, blockedSlots] = await Promise.all([
    prisma.booking.findMany({
      where: {
        facilityId,
        bookingDate: {
          gte: new Date(from),
          lte: new Date(to),
        },
        status: { in: ["DIAJUKAN", "DISETUJUI"] },
      },
      include: {
        user: { select: { name: true, unitName: true } },
      },
      orderBy: [{ bookingDate: "asc" }, { startTime: "asc" }],
    }),
    prisma.blockedSlot.findMany({
      where: {
        facilityId,
        blockDate: {
          gte: new Date(from),
          lte: new Date(to),
        },
      },
      orderBy: [{ blockDate: "asc" }, { startTime: "asc" }],
    }),
  ]);

  return { bookings, blockedSlots };
}
