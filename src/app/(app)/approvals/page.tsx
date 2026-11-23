import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ApprovalActionButtons } from "@/components/approval/action-buttons";
import { formatDateID, reportDueStatus, type ReportDueStatus } from "@/lib/time";
import { Calendar, Clock, MapPin, Users, UserCheck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const PAGE_SIZE = 10;

function buildHref(params: { tab?: string; facilityId?: number; page?: number }) {
  const qs = new URLSearchParams();
  if (params.tab === "riwayat") qs.set("tab", "riwayat");
  if (params.facilityId) qs.set("facilityId", String(params.facilityId));
  if (params.page && params.page > 1) qs.set("page", String(params.page));
  const s = qs.toString();
  return s ? `/approvals?${s}` : "/approvals";
}

function formatDecidedAt(d: Date) {
  return (
    d.toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }) + " WIB"
  );
}

// ================= TAB ANTREAN =================
async function QueueList({ fid }: { fid?: number }) {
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

  if (pendingBookings.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-slate-500 text-sm">
          Tidak ada antrean pengajuan peminjaman saat ini.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {pendingBookings.map((b) => (
        <Card key={b.id} className="border-l-4 border-l-brand-primary">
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
  );
}

function ReportChip({
  hasReport,
  dueStatus,
}: {
  hasReport: boolean;
  dueStatus: ReportDueStatus;
}) {
  const base = "text-xs font-medium px-2.5 py-1 rounded-full border";

  if (hasReport) {
    return (
      <span className={`${base} bg-emerald-50 text-emerald-700 border-emerald-200`}>
        Sudah dilaporkan
      </span>
    );
  }
  if (dueStatus === "MENUNGGU") {
    return (
      <span className={`${base} bg-amber-50 text-amber-700 border-amber-200`}>
        Menunggu laporan
      </span>
    );
  }
  if (dueStatus === "TERLAMBAT") {
    return (
      <span className={`${base} bg-red-50 text-red-700 border-red-200`}>
        Terlambat
      </span>
    );
  }
  return null; // kegiatan belum selesai
}

// ================= TAB RIWAYAT =================
async function HistoryList({ fid, pageNum }: { fid?: number; pageNum: number }) {
  const where: Prisma.BookingWhereInput = {
    status: { in: ["DISETUJUI", "DITOLAK"] },
    ...(fid ? { facilityId: fid } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      include: {
        facility: true,
        user: true,
        decidedBy: true,
        attachments: {
          where: { kind: "LAPORAN_PENGGUNAAN" },
          select: { id: true },
        },
      },
      orderBy: [
        { decidedAt: { sort: "desc", nulls: "last" } },
        { updatedAt: "desc" },
      ],
      skip: (pageNum - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.booking.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-slate-500 text-sm">
          Belum ada riwayat persetujuan.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-500">Total: {total} keputusan</p>

      <div className="grid grid-cols-1 gap-4">
        {items.map((b) => {
          const hasReport = b.attachments.length > 0;
          const dueStatus = reportDueStatus(b.bookingDate, b.endTime);
          const needsReport =
            b.status === "DISETUJUI" && !hasReport && dueStatus !== "BELUM_SELESAI";

          return (
            <Card
              key={b.id}
              className={`border-l-4 ${
                b.status === "DISETUJUI" ? "border-l-emerald-500" : "border-l-red-500"
              }`}
            >
              <CardContent className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge status={b.status} />
                    {b.status === "DISETUJUI" && (
                      <ReportChip hasReport={hasReport} dueStatus={dueStatus} />
                    )}
                    <span className="text-xs text-slate-400">
                      Diajukan oleh {b.user.name} ({b.user.unitName || "Mahasiswa"})
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{b.eventName}</h3>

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

                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {b.status === "DISETUJUI" ? "Disetujui" : "Ditolak"} oleh{" "}
                      {b.decidedBy?.name ?? "-"}
                      {b.decidedAt && ` • ${formatDecidedAt(b.decidedAt)}`}
                    </span>
                  </div>

                  {b.decisionNote && (
                    <p className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-md p-2">
                      Catatan: {b.decisionNote}
                    </p>
                  )}
                </div>

                <div className="shrink-0">
                  <Link href={`/bookings/${b.id}`}>
                    <Button variant={needsReport ? "primary" : "outline"} size="sm">
                      {needsReport ? "Unggah Laporan" : "Detail"}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          {pageNum > 1 ? (
            <Link href={buildHref({ tab: "riwayat", facilityId: fid, page: pageNum - 1 })}>
              <Button variant="outline" size="sm">
                Sebelumnya
              </Button>
            </Link>
          ) : (
            <span />
          )}
          <span className="text-xs text-slate-500">
            Halaman {pageNum} dari {totalPages}
          </span>
          {pageNum < totalPages ? (
            <Link href={buildHref({ tab: "riwayat", facilityId: fid, page: pageNum + 1 })}>
              <Button variant="outline" size="sm">
                Berikutnya
              </Button>
            </Link>
          ) : (
            <span />
          )}
        </div>
      )}
    </div>
  );
}

// ================= HALAMAN =================
export default async function ApprovalsPage({
  searchParams,
}: {
  searchParams: Promise<{ facilityId?: string; tab?: string; page?: string }>;
}) {
  await requireRole(["APPROVER", "ADMIN"]);
  const { facilityId, tab, page } = await searchParams;

  const fid = facilityId ? parseInt(facilityId, 10) : undefined;
  const isHistory = tab === "riwayat";
  const pageNum = Math.max(1, parseInt(page || "1", 10) || 1);
  const currentTab = isHistory ? "riwayat" : undefined;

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

      {/* Tab Antrean / Riwayat */}
      <div className="flex gap-2">
        <Link href={buildHref({ facilityId: fid })}>
          <Button variant={!isHistory ? "primary" : "outline"} size="sm">
            Antrean
          </Button>
        </Link>
        <Link href={buildHref({ tab: "riwayat", facilityId: fid })}>
          <Button variant={isHistory ? "primary" : "outline"} size="sm">
            Riwayat
          </Button>
        </Link>
      </div>

      {/* Filter Fasilitas (bisa digeser ke samping) */}
      <div className="flex gap-2 pb-1 overflow-x-auto flex-nowrap -mx-4 px-4 lg:pl-1 lg:pt-1 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Link href={buildHref({ tab: currentTab })} className="shrink-0">
          <Button variant={!fid ? "primary" : "outline"} size="sm" className="whitespace-nowrap">
            Semua Fasilitas
          </Button>
        </Link>
        {facilities.map((f) => (
          <Link
            key={f.id}
            href={buildHref({ tab: currentTab, facilityId: f.id })}
            className="shrink-0"
          >
            <Button
              variant={fid === f.id ? "primary" : "outline"}
              size="sm"
              className="whitespace-nowrap"
            >
              {f.name}
            </Button>
          </Link>
        ))}
      </div>

      {isHistory ? (
        <HistoryList fid={fid} pageNum={pageNum} />
      ) : (
        <QueueList fid={fid} />
      )}
    </div>
  );
}