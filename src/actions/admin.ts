"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { uploadFacilityPhoto, deleteFile } from "@/lib/storage";
import {
  facilitySchema,
  categorySchema,
  blockedSlotSchema,
  updateUserRoleSchema,
  infoLinkSchema,
} from "@/lib/validators";

// ================= KATEGORI =================
export async function createCategory(formData: unknown) {
  await requireRole(["ADMIN"]);
  const parsed = categorySchema.safeParse(formData);
  if (!parsed.success) return { success: false, error: parsed.error.errors[0]?.message };

  try {
    const category = await prisma.facilityCategory.create({
      data: { name: parsed.data.name },
    });
    revalidatePath("/admin/categories");
    return { success: true, category };
  } catch (err: any) {
    return { success: false, error: err.message || "Gagal membuat kategori" };
  }
}

export async function deleteCategory(id: number) {
  await requireRole(["ADMIN"]);
  try {
    const count = await prisma.facility.count({ where: { categoryId: id } });
    if (count > 0) {
      return { success: false, error: "Kategori masih digunakan oleh fasilitas lain" };
    }
    await prisma.facilityCategory.delete({ where: { id } });
    revalidatePath("/admin/categories");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Gagal menghapus kategori" };
  }
}

// ================= PUSAT INFORMASI =================
export async function createInfoLink(formData: unknown) {
  await requireRole(["ADMIN"]);
  const parsed = infoLinkSchema.safeParse(formData);
  if (!parsed.success) return { success: false, error: parsed.error.errors[0]?.message };

  try {
    await prisma.infoLink.create({ data: parsed.data });
    revalidatePath("/informasi");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Gagal menambah data" };
  }
}

export async function updateInfoLink(id: number, formData: unknown) {
  await requireRole(["ADMIN"]);
  const parsed = infoLinkSchema.safeParse(formData);
  if (!parsed.success) return { success: false, error: parsed.error.errors[0]?.message };

  try {
    await prisma.infoLink.update({ where: { id }, data: parsed.data });
    revalidatePath("/informasi");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Gagal mengubah data" };
  }
}

export async function deleteInfoLink(id: number) {
  await requireRole(["ADMIN"]);
  try {
    await prisma.infoLink.delete({ where: { id } });
    revalidatePath("/informasi");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Gagal menghapus data" };
  }
}

// ================= FASILITAS =================
export async function createFacility(formData: unknown) {
  await requireRole(["ADMIN"]);
  const parsed = facilitySchema.safeParse(formData);
  if (!parsed.success) return { success: false, error: parsed.error.errors[0]?.message };

  try {
    const facility = await prisma.facility.create({
      data: parsed.data,
    });
    revalidatePath("/admin/facilities");
    revalidatePath("/");
    return { success: true, facility };
  } catch (err: any) {
    return { success: false, error: err.message || "Gagal membuat fasilitas" };
  }
}

export async function updateFacility(id: number, formData: unknown) {
  await requireRole(["ADMIN"]);
  const parsed = facilitySchema.safeParse(formData);
  if (!parsed.success) return { success: false, error: parsed.error.errors[0]?.message };

  try {
    const facility = await prisma.facility.update({
      where: { id },
      data: parsed.data,
    });
    revalidatePath("/admin/facilities");
    revalidatePath(`/facilities/${id}`);
    revalidatePath("/");
    return { success: true, facility };
  } catch (err: any) {
    return { success: false, error: err.message || "Gagal memperbarui fasilitas" };
  }
}

export async function setFacilityPhoto(facilityId: number, formData: FormData) {
  await requireRole(["ADMIN"]);

  const file = formData.get("photo") as File | null;
  if (!file || typeof file.size !== "number" || file.size === 0) {
    return { success: false, error: "Foto fasilitas tidak ditemukan." };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { success: false, error: "Ukuran foto maksimal 5 MB." };
  }
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return { success: false, error: "Foto hanya boleh berformat JPG, PNG, atau WEBP." };
  }

  try {
    const url = await uploadFacilityPhoto(file, facilityId);
    const oldPhotos = await prisma.facilityPhoto.findMany({ where: { facilityId } });

    // Satu foto utama per fasilitas: ganti yang lama dengan yang baru
    await prisma.$transaction([
      prisma.facilityPhoto.deleteMany({ where: { facilityId } }),
      prisma.facilityPhoto.create({
        data: { facilityId, filePath: url, isPrimary: true },
      }),
    ]);

    // Hapus file lama dari storage (best effort)
    for (const p of oldPhotos) {
      const path = p.filePath.split("/facility-photos/")[1];
      if (path) await deleteFile("facility-photos", path).catch(() => {});
    }

    revalidatePath("/");
    revalidatePath("/admin/facilities");
    revalidatePath(`/facilities/${facilityId}`);
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Gagal mengunggah foto fasilitas" };
  }
}

export async function toggleFacilityActive(id: number, isActive: boolean) {
  await requireRole(["ADMIN"]);
  try {
    await prisma.facility.update({
      where: { id },
      data: { isActive },
    });
    revalidatePath("/admin/facilities");
    revalidatePath("/");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Gagal mengubah status fasilitas" };
  }
}

// ================= BLOCKED SLOTS =================
export async function createBlockedSlot(formData: unknown) {
  const user = await requireRole(["ADMIN"]);
  const parsed = blockedSlotSchema.safeParse(formData);
  if (!parsed.success) return { success: false, error: parsed.error.errors[0]?.message };

  const { facilityId, blockDate, startTime, endTime, reason } = parsed.data;

  try {
    // Validasi apakah bentrok dengan booking DISETUJUI (FR-62)
    const conflicts = await prisma.booking.findMany({
      where: {
        facilityId,
        bookingDate: new Date(blockDate),
        status: "DISETUJUI",
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });

    if (conflicts.length > 0) {
      return {
        success: false,
        error: "Tidak dapat memblokir: Sudah ada peminjaman berstatus Disetujui pada jadwal ini.",
      };
    }

    const slot = await prisma.blockedSlot.create({
      data: {
        facilityId,
        blockDate: new Date(blockDate),
        startTime,
        endTime,
        reason,
        createdBy: user.id,
      },
    });

    revalidatePath("/admin/blocked-slots");
    revalidatePath(`/facilities/${facilityId}`);
    return { success: true, slot };
  } catch (err: any) {
    return { success: false, error: err.message || "Gagal membuat blokir jadwal" };
  }
}

export async function deleteBlockedSlot(id: number) {
  await requireRole(["ADMIN"]);
  try {
    await prisma.blockedSlot.delete({ where: { id } });
    revalidatePath("/admin/blocked-slots");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Gagal menghapus blokir jadwal" };
  }
}

// ================= USER MANAGEMENT =================
export async function updateUserRole(userId: number, formData: unknown) {
  await requireRole(["ADMIN"]);
  const parsed = updateUserRoleSchema.safeParse(formData);
  if (!parsed.success) return { success: false, error: parsed.error.errors[0]?.message };

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { role: parsed.data.role },
    });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Gagal mengubah role user" };
  }
}

export async function toggleUserActive(userId: number, isActive: boolean) {
  await requireRole(["ADMIN"]);
  try {
    await prisma.user.update({
      where: { id: userId },
      data: { isActive },
    });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Gagal mengubah status user" };
  }
}
