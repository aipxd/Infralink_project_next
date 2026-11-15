"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { bookingSchema, BookingInput } from "@/lib/validators";
import { createBooking } from "@/actions/booking";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Card, CardHeader, CardContent } from "@/components/ui/card";

interface BookingFormProps {
  facility: {
    id: number;
    name: string;
    building: string;
    capacity: number;
    openTime: string;
    closeTime: string;
    maxDurationMinutes: number;
  };
  initialDate?: string;
  initialStartTime?: string;
  initialEndTime?: string;
}

export function BookingForm({
  facility,
  initialDate = "",
  initialStartTime = "",
  initialEndTime = "",
}: BookingFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BookingInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      facilityId: facility.id,
      bookingDate: initialDate,
      startTime: initialStartTime,
      endTime: initialEndTime,
    },
  });

  const onSubmit = async (data: BookingInput) => {
    try {
      setLoading(true);
      setServerError(null);

      const res = await createBooking(data);

      if (!res.success) {
        setServerError(res.error || "Gagal membuat pengajuan.");
      } else {
        router.push(`/bookings/${res.bookingId}`);
      }
    } catch (err: any) {
      setServerError("Terjadi kendala sistem saat memproses form.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title={`Form Peminjaman: ${facility.name}`}
        subtitle={`Kapasitas: ${facility.capacity} org | Operasional: ${facility.openTime} - ${facility.closeTime} WIB | Maks: ${Math.floor(facility.maxDurationMinutes / 60)} Jam`}
      />
      <CardContent>
        {serverError && (
          <Alert type="error" className="mb-5">
            {serverError}
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input type="hidden" {...register("facilityId")} value={facility.id} />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Tanggal Peminjaman"
              type="date"
              {...register("bookingDate")}
              error={errors.bookingDate?.message}
              helperText="Minimal H+1"
            />
            <Input
              label="Jam Mulai (HH:mm)"
              type="time"
              {...register("startTime")}
              error={errors.startTime?.message}
            />
            <Input
              label="Jam Selesai (HH:mm)"
              type="time"
              {...register("endTime")}
              error={errors.endTime?.message}
            />
          </div>

          <Input
            label="Nama Kegiatan / Acara"
            placeholder="Contoh: Seminar Nasional Teknologi 2026"
            {...register("eventName")}
            error={errors.eventName?.message}
          />

          <Textarea
            label="Tujuan dan Deskripsi Kegiatan"
            placeholder="Jelaskan secara ringkas peruntukan fasilitas..."
            {...register("purpose")}
            error={errors.purpose?.message}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Estimasi Peserta"
              type="number"
              placeholder={`Maksimal ${facility.capacity}`}
              {...register("participants")}
              error={errors.participants?.message}
            />
            <Input
              label="Nomor WhatsApp Penanggung Jawab"
              placeholder="08123456789"
              {...register("contactPhone")}
              error={errors.contactPhone?.message}
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={loading}
            >
              Batal
            </Button>
            <Button type="submit" isLoading={loading}>
              Kirim Pengajuan
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
