"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { bookingSchema } from "@/lib/validators";
import { validateBookingRules } from "@/lib/booking-rules";
import { uploadAttachment } from "@/lib/storage";

export async function createBooking(formData: FormData) {
  const user = await requireAuth();
  const parsed = bookingSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors[0]?.message || "Input pengajuan tidak valid",
    };
  }

  // [BARU] Validasi dokumen lampiran (opsional) sebelum menyentuh database
  const file = formData.get("document") as File | null;
  const document = 
    file && typeof file === "object" && typeof file.size === "number" && file.size > 0
      ? file
      : null;

  if (!document) {
    return { success: false, error: "Dokumen lampiran wajib diunggah." };
  }
  if (document.size > 5 * 1024 * 1024)
    return { success: false, error: "Ukuran dokumen pendukung maksimal 5 MB." };
  if (!["application/pdf", "image/jpeg", "image/png"].includes(document.type))
    return { success: false, error: "Dokumen hanya boleh berformat PDF, JPG, JPEG, atau PNG." };

  const {
    facilityId,
    bookingDate,
    startTime,
    endTime,
    eventName,
    purpose,
    participants,
    contactPhone,
  } = parsed.data;

  try {
    const facility = await prisma.facility.findUnique({
      where: { id: facilityId },
    });

    if (!facility || !facility.isActive) {
      return { success: false, error: "Fasilitas tidak tersedia atau tidak aktif" };
    }
    
    const minDaysAhead = user.role === "ADMIN" ? 1 : 7;
    const ruleErrors = validateBookingRules(
      { bookingDate, startTime, endTime, participants },
      facility,
      minDaysAhead
    );

    if (ruleErrors.length > 0) {
      return { success: false, error: ruleErrors[0].message };
    }

    // Eksekusi dalam transaksi dengan row locking fasilitas (BR-03 & 11.4)
    const booking = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM facilities WHERE id = ${facilityId} FOR UPDATE`;

      const conflicts = await tx.$queryRaw<{ count: bigint }[]>`
        SELECT COUNT(*) as count FROM (
          SELECT 1 FROM bookings
          WHERE facility_id = ${facilityId}
            AND booking_date = ${bookingDate}::date
            AND status = 'DISETUJUI'
            AND start_time < ${endTime}
            AND end_time > ${startTime}
          UNION ALL
          SELECT 1 FROM blocked_slots
          WHERE facility_id = ${facilityId}
            AND block_date = ${bookingDate}::date
            AND start_time < ${endTime}
            AND end_time > ${startTime}
        ) AS conflicts
      `;

      if (Number(conflicts[0].count) > 0) {
        throw new Error("Jadwal fasilitas telah terisi atau diblokir pada rentang waktu ini");
      }

      const newBooking = await tx.booking.create({
        data: {
          userId: user.id,
          facilityId,
          bookingDate: new Date(bookingDate),
          startTime,
          endTime,
          eventName,
          purpose,
          participants,
          contactPhone,
          status: "DIAJUKAN",
        },
      });

      // Tulis log status
      await tx.bookingStatusLog.create({
        data: {
          bookingId: newBooking.id,
          fromStatus: null,
          toStatus: "DIAJUKAN",
          changedBy: user.id,
          note: "Pengajuan peminjaman dibuat oleh pemohon",
        },
      });

      return newBooking;
    });

    // Upload dokumen setelah transaksi selesai (lock fasilitas sudah lepas)
    try {
      const up = await uploadAttachment(document, booking.id);
      await prisma.attachment.create({
        data: { bookingId: booking.id, ...up },
      });
    } catch (e: any) {
      // Rollback manual: hapus pengajuan (status log ikut terhapus via cascade)
      await prisma.booking.delete({ where: { id: booking.id } });
      return { success: false, error: e.message || "Gagal mengunggah dokumen." };
    }

    revalidatePath("/bookings/mine");
    revalidatePath(`/facilities/${facilityId}`);

    return { success: true, bookingId: booking.id };
  } catch (error: any) {
    return { success: false, error: error.message || "Gagal membuat pengajuan peminjaman" };
  }
}

export async function cancelBooking(bookingId: number) {
  const user = await requireAuth();

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      return { success: false, error: "Peminjaman tidak ditemukan" };
    }

    // BR-10: Pemohon hanya bisa membatalkan pengajuan berstatus Diajukan miliknya
    if (booking.userId !== user.id && user.role !== "ADMIN") {
      return { success: false, error: "Anda tidak berhak membatalkan pengajuan ini" };
    }

    if (booking.status !== "DIAJUKAN") {
      return {
        success: false,
        error: "Hanya pengajuan berstatus 'Diajukan' yang dapat dibatalkan",
      };
    }

    await prisma.$transaction(async (tx) => {
      await tx.booking.update({
        where: { id: bookingId },
        data: { status: "DIBATALKAN" },
      });

      await tx.bookingStatusLog.create({
        data: {
          bookingId,
          fromStatus: "DIAJUKAN",
          toStatus: "DIBATALKAN",
          changedBy: user.id,
          note: "Dibatalkan oleh pemohon",
        },
      });
    });

    revalidatePath("/bookings/mine");
    revalidatePath(`/bookings/${bookingId}`);

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Gagal membatalkan pengajuan" };
  }
}
