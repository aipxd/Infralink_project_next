import { prisma } from "@/lib/db";
import { Prisma } from "@prisma/client";

export async function checkBookingConflict(
  facilityId: number,
  bookingDate: string,
  startTime: string,
  endTime: string,
  excludeBookingId?: number,
  tx?: Prisma.TransactionClient
): Promise<boolean> {
  const client = tx || prisma;

  // Cek apakah beririsan dengan booking DISETUJUI atau blocked slot
  const conflicts = await client.$queryRaw<{ count: bigint }[]>`
    SELECT COUNT(*) as count FROM (
      SELECT 1 FROM bookings
      WHERE facility_id = ${facilityId}
        AND booking_date = ${bookingDate}::date
        AND status = 'DISETUJUI'
        AND start_time < ${endTime}
        AND end_time > ${startTime}
        ${excludeBookingId ? Prisma.sql`AND id != ${excludeBookingId}` : Prisma.empty}
      UNION ALL
      SELECT 1 FROM blocked_slots
      WHERE facility_id = ${facilityId}
        AND block_date = ${bookingDate}::date
        AND start_time < ${endTime}
        AND end_time > ${startTime}
    ) AS conflicts
  `;

  return Number(conflicts[0].count) > 0;
}
