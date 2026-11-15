"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { approveSchema, rejectSchema } from "@/lib/validators";

export async function approveBooking(bookingId: number, formData: unknown) {
  const user = await requireRole(["APPROVER", "ADMIN"]);
  const parsed = approveSchema.safeParse(formData);

  if (!parsed.success) {
    return { success: false, error: "Input persetujuan tidak valid" };
  }

  const { note } = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
      });

      if (!booking) {
        throw new Error("Pengajuan tidak ditemukan");
      }

      if (booking.status !== "DIAJUKAN") {
        throw new Error("Pengajuan ini sudah pernah diproses sebelumnya");
      }

      // Kunci fasilitas
      await tx.$queryRaw`SELECT id FROM facilities WHERE id = ${booking.facilityId} FOR UPDATE`;

      // BR-04: Validasi ulang jadwal bentrok sebelum menyetujui
      const conflicts = await tx.$queryRaw<{ count: bigint }[]>`
        SELECT COUNT(*) as count FROM (
          SELECT 1 FROM bookings
          WHERE facility_id = ${booking.facilityId}
            AND booking_date = ${booking.bookingDate}
            AND status = 'DISETUJUI'
            AND start_time < ${booking.endTime}
            AND end_time > ${booking.startTime}
            AND id != ${booking.id}
          UNION ALL
          SELECT 1 FROM blocked_slots
          WHERE facility_id = ${booking.facilityId}
            AND block_date = ${booking.bookingDate}
            AND start_time < ${booking.endTime}
            AND end_time > ${booking.startTime}
        ) AS conflicts
      `;

      if (Number(conflicts[0].count) > 0) {
        throw new Error(
          "Gagal menyetujui: Jadwal ini sudah bentrok dengan peminjaman lain yang disetujui atau slot blokir"
        );
      }

      await tx.booking.update({
        where: { id: bookingId },
        data: {
          status: "DISETUJUI",
          decidedById: user.id,
          decidedAt: new Date(),
          decisionNote: note || null,
        },
      });

      await tx.bookingStatusLog.create({
        data: {
          bookingId,
          fromStatus: "DIAJUKAN",
          toStatus: "DISETUJUI",
          changedBy: user.id,
          note: note ? `Disetujui: ${note}` : "Pengajuan disetujui",
        },
      });
    });

    revalidatePath("/approvals");
    revalidatePath(`/bookings/${bookingId}`);

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Gagal menyetujui pengajuan" };
  }
}

export async function rejectBooking(bookingId: number, formData: unknown) {
  const user = await requireRole(["APPROVER", "ADMIN"]);
  const parsed = rejectSchema.safeParse(formData);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors[0]?.message || "Alasan penolakan wajib diisi (BR-11)",
    };
  }

  const { note } = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
      });

      if (!booking) {
        throw new Error("Pengajuan tidak ditemukan");
      }

      if (booking.status !== "DIAJUKAN") {
        throw new Error("Pengajuan ini sudah pernah diproses");
      }

      await tx.booking.update({
        where: { id: bookingId },
        data: {
          status: "DITOLAK",
          decidedById: user.id,
          decidedAt: new Date(),
          decisionNote: note,
        },
      });

      await tx.bookingStatusLog.create({
        data: {
          bookingId,
          fromStatus: "DIAJUKAN",
          toStatus: "DITOLAK",
          changedBy: user.id,
          note: `Ditolak: ${note}`,
        },
      });
    });

    revalidatePath("/approvals");
    revalidatePath(`/bookings/${bookingId}`);

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Gagal menolak pengajuan" };
  }
}
