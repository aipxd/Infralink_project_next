"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { uploadAttachment, deleteFile } from "@/lib/storage";
import { bookingEndsAt } from "@/lib/time";

const MAX_SIZE = 4 * 1024 * 1024;
const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png"];

export async function uploadReport(bookingId: number, formData: FormData) {
  await requireRole(["APPROVER", "ADMIN"]);

  const file = formData.get("document") as File | null;
  if (!file || typeof file.size !== "number" || file.size === 0) {
    return { success: false, error: "Dokumen laporan wajib diunggah." };
  }
  if (file.size > MAX_SIZE) {
    return { success: false, error: "Ukuran dokumen maksimal 4 MB." };
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { success: false, error: "Dokumen hanya boleh berformat PDF, JPG, JPEG, atau PNG." };
  }

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { attachments: { where: { kind: "LAPORAN_PENGGUNAAN" } } },
  });

  if (!booking) {
    return { success: false, error: "Pengajuan tidak ditemukan." };
  }
  if (booking.status !== "DISETUJUI") {
    return { success: false, error: "Laporan hanya dapat dibuat untuk pengajuan yang disetujui." };
  }
  if (new Date() < bookingEndsAt(booking.bookingDate, booking.endTime)) {
    return { success: false, error: "Laporan baru dapat diunggah setelah kegiatan selesai." };
  }

  try {
    const up = await uploadAttachment(file, bookingId, "laporan");
    const oldReports = booking.attachments;

    try {
      // Satu laporan per pengajuan: yang lama diganti
      await prisma.$transaction([
        prisma.attachment.deleteMany({
          where: { bookingId, kind: "LAPORAN_PENGGUNAAN" },
        }),
        prisma.attachment.create({
          data: { bookingId, kind: "LAPORAN_PENGGUNAAN", ...up },
        }),
      ]);
    } catch (e) {
      await deleteFile("attachments", up.filePath).catch(() => {});
      throw e;
    }

    for (const old of oldReports) {
      await deleteFile("attachments", old.filePath).catch(() => {});
    }

    revalidatePath(`/bookings/${bookingId}`);
    revalidatePath("/approvals");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Gagal mengunggah laporan." };
  }
}

export async function deleteReport(bookingId: number) {
  await requireRole(["APPROVER", "ADMIN"]);

  try {
    const reports = await prisma.attachment.findMany({
      where: { bookingId, kind: "LAPORAN_PENGGUNAAN" },
    });
    if (reports.length === 0) {
      return { success: false, error: "Laporan tidak ditemukan." };
    }

    await prisma.attachment.deleteMany({
      where: { bookingId, kind: "LAPORAN_PENGGUNAAN" },
    });
    for (const r of reports) {
      await deleteFile("attachments", r.filePath).catch(() => {});
    }

    revalidatePath(`/bookings/${bookingId}`);
    revalidatePath("/approvals");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Gagal menghapus laporan." };
  }
}