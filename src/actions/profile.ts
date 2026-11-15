"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { updateProfileSchema, changePasswordSchema } from "@/lib/validators";

export async function updateProfile(formData: unknown) {
  const user = await requireAuth();
  const parsed = updateProfileSchema.safeParse(formData);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors[0]?.message || "Data profil tidak valid",
    };
  }

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        name: parsed.data.name,
        phone: parsed.data.phone || null,
        unitName: parsed.data.unitName || null,
      },
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Gagal memperbarui profil" };
  }
}

export async function changePassword(formData: unknown) {
  const user = await requireAuth();
  const parsed = changePasswordSchema.safeParse(formData);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors[0]?.message || "Data password tidak valid",
    };
  }

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
    });

    if (!dbUser) {
      return { success: false, error: "User tidak ditemukan" };
    }

    const isValid = await bcrypt.compare(
      parsed.data.currentPassword,
      dbUser.passwordHash
    );

    if (!isValid) {
      return { success: false, error: "Password saat ini salah" };
    }

    const newHash = await bcrypt.hash(parsed.data.newPassword, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: newHash },
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Gagal mengganti password" };
  }
}
