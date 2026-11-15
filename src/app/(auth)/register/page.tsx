"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, RegisterInput } from "@/lib/validators";
import { registerUser } from "@/actions/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterInput) => {
    try {
      setLoading(true);
      setServerError(null);

      const res = await registerUser(data);

      if (!res.success) {
        setServerError(res.error || "Gagal membuat akun.");
      } else {
        setSuccess(true);
        setTimeout(() => {
          router.push("/login");
        }, 1500);
      }
    } catch (err: any) {
      setServerError("Terjadi kesalahan sistem saat mendaftar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">Registrasi Pemohon</h2>
        <p className="text-sm text-slate-500 mt-1">
          Lengkapi data untuk mengajukan peminjaman fasilitas
        </p>
      </div>

      {serverError && (
        <Alert type="error" className="mb-5">
          {serverError}
        </Alert>
      )}

      {success && (
        <Alert type="success" className="mb-5">
          Registrasi berhasil! Mengalihkan ke halaman login...
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <Input
          label="Nama Lengkap"
          placeholder="Ahmad Fauzi"
          {...register("name")}
          error={errors.name?.message}
        />

        <Input
          label="Email Kampus"
          type="email"
          placeholder="ahmad@mahasiswa.kampus.ac.id"
          {...register("email")}
          error={errors.email?.message}
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="NIM / NIP"
            placeholder="21051204011"
            {...register("identityNumber")}
            error={errors.identityNumber?.message}
          />
          <Input
            label="Nomor WhatsApp"
            placeholder="081234567890"
            {...register("phone")}
            error={errors.phone?.message}
          />
        </div>

        <Input
          label="Unit / Ormawa / Jurusan"
          placeholder="BEM Fakultas Teknik"
          {...register("unitName")}
          error={errors.unitName?.message}
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            {...register("password")}
            error={errors.password?.message}
          />
          <Input
            label="Konfirmasi Password"
            type="password"
            placeholder="••••••••"
            {...register("confirmPassword")}
            error={errors.confirmPassword?.message}
          />
        </div>

        <Button type="submit" className="w-full mt-4" isLoading={loading}>
          Daftar Sekarang
        </Button>
      </form>

      <div className="mt-6 text-center text-sm text-slate-600">
        Sudah memiliki akun?{" "}
        <Link
          href="/login"
          className="font-semibold text-[var(--color-brand-primary)] hover:underline"
        >
          Masuk di sini
        </Link>
      </div>
    </div>
  );
}
