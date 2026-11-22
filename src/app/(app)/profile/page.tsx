"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  updateProfileSchema,
  changePasswordSchema,
  UpdateProfileInput,
  ChangePasswordInput,
} from "@/lib/validators";
import { updateProfile, changePassword } from "@/actions/profile";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

export default function ProfilePage() {
  const { data: session, update: updateSession } = useSession();
  const [profileMsg, setProfileMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [pwMsg, setPwMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPw, setLoadingPw] = useState(false);

  const {
    register: regProfile,
    handleSubmit: handleProfileSubmit,
    setValue: setProfileValue,
    formState: { errors: profileErrors },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
  });

  const {
    register: regPw,
    handleSubmit: handlePwSubmit,
    reset: resetPwForm,
    formState: { errors: pwErrors },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
  });

  useEffect(() => {
    if (session?.user?.name) {
      setProfileValue("name", session.user.name);
    }
  }, [session, setProfileValue]);

  const onProfileSubmit = async (data: UpdateProfileInput) => {
    setLoadingProfile(true);
    setProfileMsg(null);
    const res = await updateProfile(data);
    setLoadingProfile(false);

    if (res.success) {
      setProfileMsg({ type: "success", text: "Profil berhasil diperbarui, login ulang untuk update tampilan" });
      updateSession();
    } else {
      setProfileMsg({ type: "error", text: res.error || "Gagal memperbarui profil" });
    }
  };

  const onPwSubmit = async (data: ChangePasswordInput) => {
    setLoadingPw(true);
    setPwMsg(null);
    const res = await changePassword(data);
    setLoadingPw(false);

    if (res.success) {
      setPwMsg({ type: "success", text: "Password berhasil diubah" });
      resetPwForm();
    } else {
      setPwMsg({ type: "error", text: res.error || "Gagal mengubah password" });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profil Akun</h1>
        <p className="text-sm text-slate-500 mt-1">
          Kelola data pribadi dan preferensi keamanan Anda
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 h-fit">
          <CardContent className="pt-6 text-center">
            <div className="w-20 h-20 mx-auto rounded-full bg-[var(--color-brand-primary)] text-white text-2xl font-bold flex items-center justify-center mb-3">
              {session?.user?.name?.[0]?.toUpperCase() || "U"}
            </div>
            <h3 className="text-base font-bold text-slate-900">{session?.user?.name}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{session?.user?.email}</p>
            <div className="mt-3">
              <Badge status={session?.user?.role} />
            </div>
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader title="Informasi Profil" subtitle="Perbarui data nama dan kontak" />
            <CardContent>
              {profileMsg && (
                <Alert type={profileMsg.type} className="mb-4">
                  {profileMsg.text}
                </Alert>
              )}
              <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-4">
                <Input
                  label="Nama Lengkap"
                  {...regProfile("name")}
                  error={profileErrors.name?.message}
                />
                <Input
                  label="Nomor WhatsApp"
                  placeholder="08123456789"
                  {...regProfile("phone")}
                  error={profileErrors.phone?.message}
                />
                <Input
                  label="Unit / Ormawa"
                  placeholder="Himpunan Mahasiswa..."
                  {...regProfile("unitName")}
                  error={profileErrors.unitName?.message}
                />
                <Button type="submit" isLoading={loadingProfile}>
                  Simpan Perubahan
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Keamanan Password" subtitle="Ganti password Anda secara berkala" />
            <CardContent>
              {pwMsg && (
                <Alert type={pwMsg.type} className="mb-4">
                  {pwMsg.text}
                </Alert>
              )}
              <form onSubmit={handlePwSubmit(onPwSubmit)} className="space-y-4">
                <Input
                  label="Password Lama"
                  type="password"
                  placeholder="••••••••"
                  {...regPw("currentPassword")}
                  error={pwErrors.currentPassword?.message}
                />
                <Input
                  label="Password Baru"
                  type="password"
                  placeholder="••••••••"
                  {...regPw("newPassword")}
                  error={pwErrors.newPassword?.message}
                />
                <Input
                  label="Konfirmasi Password Baru"
                  type="password"
                  placeholder="••••••••"
                  {...regPw("confirmPassword")}
                  error={pwErrors.confirmPassword?.message}
                />
                <Button type="submit" variant="outline" isLoading={loadingPw}>
                  Perbarui Password
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
