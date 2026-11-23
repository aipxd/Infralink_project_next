import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Calendar, CirclePlus, Clock, MapPin } from "lucide-react";
import { formatDateID } from "@/lib/time";

export default async function MyBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await requireAuth();
  const { status } = await searchParams;

  const validStatus = status as any;

  const bookings = await prisma.booking.findMany({
    where: {
      userId: user.id,
      ...(validStatus ? { status: validStatus } : {}),
    },
    include: {
      facility: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Peminjaman Saya</h1>
          <p className="text-sm text-slate-500 mt-1">
            Riwayat dan status pengajuan peminjaman fasilitas Anda
          </p>
        </div>
        <Link href="/">
          <Button>
            <CirclePlus className="text-white w-5 mr-2"/>
            Ajukan Baru
          </Button>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 pb-2 overflow-x-auto flex-nowrap pt-1 px-0 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:pl-1">
        <Link href="/bookings/mine">
          <Button variant={!status ? "primary" : "outline"} size="sm">
            Semua
          </Button>
        </Link>
        <Link href="/bookings/mine?status=DIAJUKAN">
          <Button variant={status === "DIAJUKAN" ? "primary" : "outline"} size="sm">
            Diajukan
          </Button>
        </Link>
        <Link href="/bookings/mine?status=DISETUJUI">
          <Button variant={status === "DISETUJUI" ? "primary" : "outline"} size="sm">
            Disetujui
          </Button>
        </Link>
        <Link href="/bookings/mine?status=DITOLAK">
          <Button variant={status === "DITOLAK" ? "primary" : "outline"} size="sm">
            Ditolak
          </Button>
        </Link>
        <Link href="/bookings/mine?status=DIBATALKAN">
          <Button variant={status === "DIBATALKAN" ? "primary" : "outline"} size="sm">
            Dibatalkan
          </Button>
        </Link>
      </div>

      {bookings.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-500 text-sm">Tidak ada riwayat peminjaman.</p>
            <Link href="/" className="mt-3 inline-block">
              <Button variant="outline" size="sm">
                Lihat Katalog Fasilitas
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {bookings.map((b) => (
            <Card key={b.id} className="hover:border-slate-300 transition-colors">
              <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge status={b.status} />
                    <span className="text-xs text-slate-400">
                      Diajukan pada {b.createdAt.toLocaleDateString("id-ID")}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{b.eventName}</h3>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {b.facility.name} ({b.facility.building})
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatDateID(b.bookingDate)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {b.startTime} - {b.endTime} WIB
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link href={`/bookings/${b.id}`}>
                    <Button variant="outline" size="sm">
                      Lihat Detail
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
