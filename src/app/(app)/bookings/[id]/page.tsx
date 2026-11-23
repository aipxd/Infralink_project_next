import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { formatDateID, reportDueStatus, reportDeadline } from "@/lib/time";
import { cancelBooking } from "@/actions/booking";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Phone,
  FileText,
  ArrowLeft,
} from "lucide-react";
import { canViewAttachment } from "@/lib/attachment-access";
import { ReportSection } from "@/components/booking/report-section";

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth();
  const { id } = await params;
  const bookingId = parseInt(id, 10);

  if (isNaN(bookingId)) notFound();

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      facility: true,
      user: true,
      decidedBy: true,
      statusLogs: {
        include: { user: true },
        orderBy: { createdAt: "desc" },
      },
      attachments: true,
    },
  });

  if (!booking) notFound();

  // Akses hanya pemilik, approver, atau admin
  const isOwner = booking.userId === user.id;
  const isStaff = user.role === "APPROVER" || user.role === "ADMIN";

  if (!isOwner && !isStaff) {
    notFound();
  }

  const handleCancel = async () => {
    "use server";
    await cancelBooking(bookingId);
  };

  const document = booking.attachments.filter(
    (a) => 
      a.kind !== "LAPORAN_PENGGUNAAN" && 
      canViewAttachment({ kind: a.kind, role: user.role, isOwner})
  );

  const report = booking.attachments.find((a) => a.kind === "LAPORAN_PENGGUNAAN") ?? null;
  const showReport = isStaff && booking.status === "DISETUJUI";
  const dueStatus = reportDueStatus(booking.bookingDate, booking.endTime);
  const deadlineLabel = reportDeadline(booking.bookingDate, booking.endTime).toLocaleDateString(
    "id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "long", year: "numeric" }
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href={isOwner ? "/bookings/mine" : "/approvals"}>
          <Button variant="ghost" size="sm" className="p-2">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Detail Pengajuan Peminjaman</h1>
          <p className="text-xs text-slate-500">ID: #{booking.id}</p>
        </div>
      </div>

      {booking.status === "DITOLAK" && booking.decisionNote && (
        <Alert type="error" title="Pengajuan Ditolak">
          <p className="font-semibold text-xs mb-1">Alasan Penolakan:</p>
          <p className="text-sm">{booking.decisionNote}</p>
        </Alert>
      )}

      {booking.status === "DISETUJUI" && booking.decisionNote && (
        <Alert type="success" title="Pengajuan Disetujui">
          <p className="text-sm">{booking.decisionNote}</p>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader
              title={booking.eventName}
              subtitle={`Fasilitas: ${booking.facility.name}`}
              action={<Badge status={booking.status} />}
            />
            <CardContent className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Tujuan / Deskripsi Kegiatan
                </h4>
                <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 whitespace-pre-line">
                  {booking.purpose}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm pt-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-400">Tanggal Kegiatan</p>
                    <p className="font-medium text-slate-800">{formatDateID(booking.bookingDate)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-400">Waktu Peminjaman</p>
                    <p className="font-medium text-slate-800">
                      {booking.startTime} - {booking.endTime} WIB
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-400">Gedung / Lokasi</p>
                    <p className="font-medium text-slate-800">
                      {booking.facility.building} - {booking.facility.locationDetail || "Utama"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-400">Jumlah Peserta</p>
                    <p className="font-medium text-slate-800">{booking.participants} orang</p>
                  </div>
                </div>
              </div>

              {document.length > 0 && (
                <div className="pt-2">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Dokumen Lampiran
                  </h4>
                  <div className="space-y-2">
                    {document.map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100"
                      >
                        <div className="flex items-center gap-2 text-sm min-w-0">
                          <FileText className="w-4 h-4 text-slate-400 shrink-0"/>
                          <span className="font-medium text-slate-800 truncate">{a.fileName}</span>
                          <span className="text-xs text-slate-400 shrink-0">
                            ({(a.fileSize / 1024).toFixed(1)} KB)
                          </span>
                        </div>
                        <a 
                          href={`/api/attachments/${a.id}`} 
                          className="text-xs font-semibold text-brand-primary hover:underline shrink-0 ml-3">
                          Unduh
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Upload Report */}
          {showReport && (
            <ReportSection 
              bookingId={booking.id}
              report={report
                ? { id: report.id, fileName: report.fileName, fileSize: report.fileSize }
                : null 
              }
              dueStatus={dueStatus}
              deadlineLabel={deadlineLabel}
            />
          )}

          {/* Riwayat Log Status (FR-41, FR-53) */}
          <Card>
            <CardHeader title="Riwayat Status" subtitle="Catatan dan audit alur peminjaman" />
            <CardContent>
              <div className="space-y-4">
                {booking.statusLogs.map((log, idx) => (
                  <div key={log.id} className="flex gap-3 text-sm">
                    <div className="flex flex-col items-center">
                      <div className="w-2.5 h-2.5 rounded-full bg-brand-primary mt-1.5" />
                      {idx !== booking.statusLogs.length - 1 && (
                        <div className="w-0.5 flex-1 bg-slate-200 my-1" />
                      )}
                    </div>
                    <div className="flex-1 pb-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800">
                          {log.toStatus}
                        </span>
                        <span className="text-xs text-slate-400">
                          {log.createdAt.toLocaleString("id-ID")}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Oleh: {log.user.name} ({log.user.role})
                      </p>
                      {log.note && (
                        <p className="text-xs text-slate-700 bg-slate-50 p-2 rounded-md mt-1 border border-slate-100">
                          {log.note}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Kolom Kanan: Info Pemohon & Aksi */}
        <div className="space-y-6">
          <Card>
            <CardHeader title="Informasi Pemohon" />
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-slate-400">Nama Pemohon</p>
                <p className="font-semibold text-slate-800">{booking.user.name}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Unit / Ormawa</p>
                <p className="text-slate-800">{booking.user.unitName || "-"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">NIM / NIP</p>
                <p className="text-slate-800">{booking.user.identityNumber || "-"}</p>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-700">{booking.contactPhone}</span>
              </div>
            </CardContent>
          </Card>

          {/* Tombol Batalkan untuk Pemohon (BR-10) */}
          {isOwner && booking.status === "DIAJUKAN" && (
            <Card>
              <CardContent className="p-4">
                <form action={handleCancel}>
                  <Button type="submit" variant="danger" className="w-full text-xs">
                    Batalkan Pengajuan Ini
                  </Button>
                </form>
                <p className="text-xs text-slate-400 text-center mt-2">
                  Pengajuan yang dibatalkan tidak dapat diproses lagi.
                </p>
              </CardContent>
            </Card>
          )}

          {isStaff && booking.status === "DIAJUKAN" && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-800">
              Pengajuan ini menunggu keputusan di menu{" "}
              <Link href="/approvals" className="font-bold underline">
                Antrean Persetujuan
              </Link>
              .
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
