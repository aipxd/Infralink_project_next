"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { facilitySchema, FacilityInput } from "@/lib/validators";
import { createFacility, updateFacility } from "@/actions/admin";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

interface FacilityFormProps {
  categories: { id: number; name: string }[];
  initialData?: any;
}

export function FacilityForm({ categories, initialData }: FacilityFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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

  const onSubmit = async (data: FacilityInput) => {
    setLoading(true);
    setError(null);

    const res = initialData?.id
      ? await updateFacility(initialData.id, data)
      : await createFacility(data);

    setLoading(false);

    if (res.success) {
      router.push("/admin/facilities");
    } else {
      setError(res.error || "Gagal menyimpan data fasilitas");
    }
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
