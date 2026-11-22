import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { FacilityCalendar } from "@/components/facility/facility-calendar";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Users, Clock, ShieldCheck, ArrowLeft, Calendar } from "lucide-react";

export default async function FacilityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAuth();
  const { id } = await params;
  const fid = parseInt(id, 10);
  if (isNaN(fid)) notFound();

  const facility = await prisma.facility.findUnique({
    where: { id: fid },
    include: {
      category: true,
      photos: true,
    },
  });

  if (!facility) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row lg:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/">
            <Button variant="ghost" size="sm" className="p-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900">{facility.name}</h1>
              <Badge status={facility.isActive ? "AVAILABLE" : "BLOCKED"}>
                {facility.isActive ? "Tersedia" : "Nonaktif"}
              </Badge>
            </div>
            <p className="text-sm text-slate-500">
              {facility.category.name} &bull; {facility.building} (
              {facility.locationDetail || "Utama"})
            </p>
          </div>
        </div>

        {facility.isActive && (
          <Link href={`/bookings/new?facilityId=${facility.id}`}>
            <Button className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Ajukan Peminjaman
            </Button>
          </Link>
        )}
      </div>

      {/* Grid Informasi & Kalender */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom Kiri: Spesifikasi */}
        <div className="space-y-6">
          <Card>
            <CardHeader title="Informasi & Spesifikasi" />
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Kapasitas Maksimal</p>
                  <p className="font-semibold text-slate-800">{facility.capacity} Orang</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Jam Operasional</p>
                  <p className="font-semibold text-slate-800">
                    {facility.openTime} - {facility.closeTime} WIB
                  </p>
                  <p className="text-xs text-slate-400">
                    Durasi maks: {Math.floor(facility.maxDurationMinutes / 60)} Jam
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">Gedung / Lokasi</p>
                  <p className="font-semibold text-slate-800">{facility.building}</p>
                  {facility.locationDetail && (
                    <p className="text-xs text-slate-500">{facility.locationDetail}</p>
                  )}
                </div>
              </div>

              {facility.description && (
                <div className="pt-2 border-t border-slate-100">
                  <p className="text-xs text-slate-400 mb-1">Fasilitas Pendukung</p>
                  <p className="text-slate-700 whitespace-pre-line text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    {facility.description}
                  </p>
                </div>
              )}

              {facility.usageRules && (
                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Aturan Penggunaan</span>
                  </div>
                  <p className="text-slate-700 whitespace-pre-line text-xs bg-amber-50/60 p-2.5 rounded-lg border border-amber-100">
                    {facility.usageRules}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Kolom Kanan: Kalender Ketersediaan (FR-20) */}
        <div className="lg:col-span-2 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Kalender Ketersediaan</h2>
            <p className="text-xs text-slate-500">
              Lihat jadwal terisi dan klik tanggal kosong untuk mulai mengajukan
            </p>
          </div>

          <FacilityCalendar
            facilityId={facility.id}
            openTime={facility.openTime}
            closeTime={facility.closeTime}
          />
        </div>
      </div>
    </div>
  );
}
