import { z } from "zod";

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

// ========== Auth Validators ==========
export const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").max(100),
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  confirmPassword: z.string(),
  identityNumber: z.string().min(1, "NIM/NIP wajib diisi").max(30),
  unitName: z.string().min(1, "Nama unit/ormawa wajib diisi").max(150),
  phone: z.string().min(1, "Nomor telepon wajib diisi").max(20),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Konfirmasi password tidak cocok",
  path: ["confirmPassword"],
});

// ========== Facility Validators ==========
export const facilitySchema = z.object({
  categoryId: z.coerce.number().int().positive("Kategori wajib dipilih"),
  name: z.string().min(1, "Nama fasilitas wajib diisi").max(150),
  building: z.string().min(1, "Gedung wajib diisi").max(100),
  locationDetail: z.string().max(255).optional().or(z.literal("")),
  capacity: z.coerce.number().int().positive("Kapasitas harus lebih dari 0"),
  description: z.string().optional().or(z.literal("")),
  usageRules: z.string().optional().or(z.literal("")),
  openTime: z.string().regex(timeRegex, "Format jam harus HH:mm"),
  closeTime: z.string().regex(timeRegex, "Format jam harus HH:mm"),
  maxDurationMinutes: z.coerce.number().int().positive("Durasi maksimal harus lebih dari 0"),
  isActive: z.boolean(),
});

export const categorySchema = z.object({
  name: z.string().min(1, "Nama kategori wajib diisi").max(100),
});

// ========== Booking Validators ==========
export const bookingSchema = z.object({
  facilityId: z.coerce.number().int().positive("Fasilitas wajib dipilih"),
  bookingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  startTime: z.string().regex(timeRegex, "Format jam mulai harus HH:mm"),
  endTime: z.string().regex(timeRegex, "Format jam selesai harus HH:mm"),
  eventName: z.string().min(1, "Nama kegiatan wajib diisi").max(200),
  purpose: z.string().min(1, "Tujuan wajib diisi"),
  participants: z.coerce.number().int().positive("Jumlah peserta harus lebih dari 0"),
  contactPhone: z.string().min(1, "Nomor kontak wajib diisi").max(20),
});

// ========== Blocked Slot Validators ==========
export const blockedSlotSchema = z.object({
  facilityId: z.coerce.number().int().positive("Fasilitas wajib dipilih"),
  blockDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  startTime: z.string().regex(timeRegex, "Format jam mulai harus HH:mm"),
  endTime: z.string().regex(timeRegex, "Format jam selesai harus HH:mm"),
  reason: z.string().min(1, "Alasan wajib diisi"),
});

// ========== User Management Validators ==========
export const updateUserRoleSchema = z.object({
  role: z.enum(["PEMOHON", "APPROVER", "ADMIN"], {
    errorMap: () => ({ message: "Peran tidak valid" }),
  }),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").max(100),
  phone: z.string().max(20).optional().or(z.literal("")),
  unitName: z.string().max(150).optional().or(z.literal("")),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Password lama wajib diisi"),
  newPassword: z.string().min(6, "Password baru minimal 6 karakter"),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Konfirmasi password tidak cocok",
  path: ["confirmPassword"],
});

// ========== Approval Validators ==========
export const approveSchema = z.object({
  note: z.string().optional().or(z.literal("")),
});

export const rejectSchema = z.object({
  note: z.string().min(1, "Alasan penolakan wajib diisi"),
});

export const infoLinkSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Judul wajib diisi")
    .max(150, "Judul maksimal 150 karakter"),
  url: z
    .string()
    .trim()
    .min(1, "Link wajib diisi")
    .url("Link tidak valid, awali dengan https://")
    .refine((v) => /^https?:\/\//i.test(v), "Link harus diawali http:// atau https://"),
});

// ========== Type exports ==========
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type FacilityInput = z.infer<typeof facilitySchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type BookingInput = z.infer<typeof bookingSchema>;
export type BlockedSlotInput = z.infer<typeof blockedSlotSchema>;
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type ApproveInput = z.infer<typeof approveSchema>;
export type RejectInput = z.infer<typeof rejectSchema>;
export type InfoLinkInput = z.infer<typeof infoLinkSchema>;
