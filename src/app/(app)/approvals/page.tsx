import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ApprovalActionButtons } from "@/components/approval/action-buttons";
import { formatDateID } from "@/lib/time";
import { Calendar, Clock, MapPin, Users, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function ApprovalsPage({
  searchParams,
}: {
  searchParams: Promise<{ facilityId?: string }>;
}) {
  await requireRole(["APPROVER", "ADMIN"]);
  const { facilityId } = await searchParams;

  const fid = facilityId ? parseInt(facilityId, 10) : undefined;

  // Antrean pengajuan Diajukan (FR-50)
  const pendingBookings = await prisma.booking.findMany({
    where: {
      status: "DIAJUKAN",
      ...(fid ? { facilityId: fid } : {}),
    },
    include: {
      facility: true,
      user: true,
    },
    orderBy: { createdAt: "asc" },
  });

  const facilities = await prisma.facility.findMany({
    where: { isActive: true },
    select: { id: true, name: true },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Antrean Persetujuan</h1>
          <p className="text-sm text-slate-500 mt-1">
            Daftar pengajuan peminjaman fasilitas yang memerlukan evaluasi Anda
          </p>
        </div>
      </div>

      {/* Filter Fasilitas */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <Link href="/approvals">
          <Button variant={!fid ? "primary" : "outline"} size="sm">
            Semua Fasilitas
          </Button>
        </Link>
        {facilities.map((f) => (
          <Link key={f.id} href={`/approvals?facilityId=${f.id}`}>
            <Button variant={fid === f.id ? "primary" : "outline"} size="sm">
              {f.name}
            </Button>
          </Link>
        ))}
      </div>

      {pendingBookings.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-slate-500 text-sm">
            Tidak ada antrean pengajuan peminjaman saat ini.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {pendingBookings.map((b) => (
            <Card key={b.id} className="border-l-4 border-l-amber-400">
              <CardContent className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge status="DIAJUKAN" />
                    <span className="text-xs text-slate-400">
                      Diajukan oleh {b.user.name} ({b.user.unitName || "Mahasiswa"})
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{b.eventName}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{b.purpose}</p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{b.facility.name}</span>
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
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      <span>{b.participants} peserta</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                  <Link href={`/bookings/${b.id}`}>
                    <Button variant="outline" size="sm">
                      Detail
                    </Button>
                  </Link>
                  <ApprovalActionButtons bookingId={b.id} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
