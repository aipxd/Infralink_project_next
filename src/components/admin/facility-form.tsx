"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { facilitySchema, FacilityInput } from "@/lib/validators";
import { createFacility, updateFacility, setFacilityPhoto } from "@/actions/admin";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

interface FacilityFormProps {
  categories: { id: number; name: string }[];
  initialData?: any;
  currentPhotoUrl?: string;
}

export function FacilityForm({ categories, initialData, currentPhotoUrl }: FacilityFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [savedId, setSavedId] = useState<number | null>(initialData?.id ?? null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FacilityInput>({
    resolver: zodResolver(facilitySchema),
    defaultValues: initialData || {
      name: "",
      building: "",
      locationDetail: "",
      capacity: 50,
      description: "",
      usageRules: "",
      openTime: "08:00",
      closeTime: "17:00",
      maxDurationMinutes: 240,
      isActive: true,
      categoryId: categories[0]?.id || 1,
    },
  });

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setPhotoError(null);
    setPhoto(null);
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Ukuran foto maksimal 5 MB.");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setPhotoError("Foto hanya boleh berformat JPG, PNG, atau WEBP.");
      return;
    }
    setPhoto(file);
  };

  const onSubmit = async (data: FacilityInput) => {
    if (photoError) return;
    setLoading(true);
    setError(null);

    // savedId terisi saat edit, atau setelah fasilitas baru berhasil dibuat
    const res = savedId
      ? await updateFacility(savedId, data)
      : await createFacility(data);

    if (!res.success || !res.facility) {
      setLoading(false);
      setError(res.error || "Gagal menyimpan data fasilitas");
      return;
    }
    setSavedId(res.facility.id);

    if (photo) {
      const fd = new FormData();
      fd.append("photo", photo);
      const photoRes = await setFacilityPhoto(res.facility.id, fd);
      if (!photoRes.success) {
        setLoading(false);
        setError(`Data fasilitas tersimpan, tetapi foto gagal diunggah: ${photoRes.error}`);
        return;
      }
    }

    setLoading(false);
    router.push("/admin/facilities");
  };

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader
        title={initialData ? "Ubah Fasilitas" : "Tambah Fasilitas Baru"}
        subtitle="Lengkapi spesifikasi, kapasitas, dan jam operasional"
      />
      <CardContent>
        {error && <Alert type="error" className="mb-5">{error}</Alert>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Nama Fasilitas"
              placeholder="Contoh: Aula Gedung A"
              {...register("name")}
              error={errors.name?.message}
            />

            <Select
              label="Kategori"
              {...register("categoryId")}
              error={errors.categoryId?.message}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Gedung"
              placeholder="Contoh: Gedung Rektorat"
              {...register("building")}
              error={errors.building?.message}
            />

            <Input
              label="Detail Lokasi"
              placeholder="Contoh: Lantai 3, Sayap Barat"
              {...register("locationDetail")}
              error={errors.locationDetail?.message}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Kapasitas (Orang)"
              type="number"
              {...register("capacity")}
              error={errors.capacity?.message}
            />

            <Input
              label="Jam Buka (HH:mm)"
              type="time"
              {...register("openTime")}
              error={errors.openTime?.message}
            />

            <Input
              label="Jam Tutup (HH:mm)"
              type="time"
              {...register("closeTime")}
              error={errors.closeTime?.message}
            />
          </div>

          <Input
            label="Durasi Maksimal Peminjaman (Menit)"
            type="number"
            helperText="Contoh: 240 untuk 4 jam"
            {...register("maxDurationMinutes")}
            error={errors.maxDurationMinutes?.message}
          />

          <Textarea
            label="Fasilitas Pendukung"
            placeholder="Contoh: Sound system, 2 projector, AC, podium..."
            {...register("description")}
            error={errors.description?.message}
          />

          <Textarea
            label="Aturan Penggunaan"
            placeholder="Contoh: Dilarang membawa makanan berat, wajib merapikan ruangan setelah acara..."
            {...register("usageRules")}
            error={errors.usageRules?.message}
          />

          <div className="space-y-2">
            {currentPhotoUrl && (
              <img
                src={currentPhotoUrl}
                alt="Foto fasilitas saat ini"
                className="h-40 w-full max-w-sm rounded-xl object-cover border border-slate-200"
              />
            )}
            <Input
              id="photo"
              label="Foto Fasilitas"
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={handlePhotoChange}
              error={photoError ?? undefined}
              helperText="Opsional. JPG, PNG, atau WEBP (maksimal 5 MB). Kosongkan jika tidak ingin mengubah foto."
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={loading}
            >
              Batal
            </Button>
            <Button type="submit" isLoading={loading}>
              Simpan Fasilitas
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}