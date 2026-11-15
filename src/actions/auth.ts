"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { registerSchema } from "@/lib/validators";

export async function registerUser(formData: unknown) {
  const result = registerSchema.safeParse(formData);

  if (!result.success) {
    return {
      success: false,
      error: result.error.errors[0]?.message || "Data registrasi tidak valid",
    };
  }

  const { name, email, password, identityNumber, unitName, phone } = result.data;

  try {
    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      return { success: false, error: "Email sudah terdaftar" };
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        identityNumber,
        unitName,
        phone,
        role: "PEMOHON",
        isActive: true,
      },
    });

    return { success: true, userId: user.id };
  } catch (error: any) {
    return { success: false, error: error.message || "Gagal melakukan registrasi" };
  }
}
