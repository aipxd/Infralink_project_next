"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText } from "lucide-react";
import { uploadReport, deleteReport } from "@/actions/report";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

type DueStatus = "BELUM SELESAI" | "MENUNGGU" | "TERLAMBAT";

interface ReportSectionProps {
  bookingId: number;
  report: { id: number; fileName: string; fileSize: number } | null;
  dueStatus: DueStatus;
  deadlineLabel: string;
}

export function ReportSection({
  bookingId,
  report,
  dueStatus,
  deadlineLabel,
}: ReportSectionProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setFileError(null);
    setFile(null);
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) {
      setFileError("Ukuran dokumen maksimal 4 MB.");
      return;
    }
    if (!["application/pdf", "image/jpeg", "image/png"].includes(f.type)) {
      setFileError("Dokumen hanya boleh berformat PDF, JPG, JPEG, atau PNG.");
      return;
    }
    setFile(f);
  };

  const handleUpload = async () => {
    if (!file) {
      setFileError("Pilih dokumen laporan terlebih dahulu.");
      return;
    }
    setLoading(true);
    setError(null);

    const fd = new FormData();
    fd.append("document", file);
    const res = await uploadReport(bookingId, fd);

    setLoading(false);
    if (!res.success) {
      setError(res.error || "Gagal mengunggah laporan.");
      return;
    }
    setEditing(false);
    setFile(null);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!window.confirm("Hapus laporan ini?")) return;
    setLoading(true);
    setError(null);

    const res = await deleteReport(bookingId);

    setLoading(false);
    if (!res.success) {
      setError(res.error || "Gagal menghapus laporan.");
      return;
    }
    router.refresh();
  };

  // Label status di pojok kanan atas kartu
  let chip = { text: "Belum waktunya", cls: "bg-slate-100 text-slate-600 border-slate-200" };
  if (report) {
    chip = { text: "Sudah dilaporkan", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" };
  } else if (dueStatus === "MENUNGGU") {
    chip = { text: "Menunggu laporan", cls: "bg-amber-50 text-amber-700 border-amber-200" };
  } else if (dueStatus === "TERLAMBAT") {
    chip = { text: "Terlambat", cls: "bg-red-50 text-red-700 border-red-200" };
  }

  const uploadForm = (
    <div className="space-y-3 p-4 rounded-lg border border-slate-200 bg-slate-50">
      <Input
        id="report-document"
        label="Dokumen Laporan *"
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={handleFileChange}
        error={fileError ?? undefined}
        helperText="PDF, JPG, atau PNG (maksimal 4 MB)."
      />
      <div className="flex justify-end gap-2">
        {report && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setEditing(false);
              setFile(null);
              setFileError(null);
            }}
            disabled={loading}
          >
            Batal
          </Button>
        )}
        <Button type="button" size="sm" onClick={handleUpload} isLoading={loading}>
          {report ? "Ganti Laporan" : "Unggah Laporan"}
        </Button>
      </div>
    </div>
  );

  return (
    <Card>
      <CardHeader
        title="Laporan Penggunaan Fasilitas"
        subtitle={`Tenggat laporan: ${deadlineLabel}`}
        action={
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${chip.cls}`}>
            {chip.text}
          </span>
        }
      />
      <CardContent className="space-y-3">
        {error && <Alert type="error">{error}</Alert>}

        {report && !editing && (
          <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-2 text-sm min-w-0">
              <FileText className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="font-medium text-slate-800 truncate">{report.fileName}</span>
              <span className="text-xs text-slate-400 shrink-0">
                ({(report.fileSize / 1024).toFixed(1)} KB)
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <a
                href={`/api/attachments/${report.id}`}
                className="text-xs font-semibold text-brand-primary hover:underline px-2"
              >
                Unduh
              </a>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs"
                onClick={() => setEditing(true)}
                disabled={loading}
              >
                Ganti
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={handleDelete}
                disabled={loading}
              >
                Hapus
              </Button>
            </div>
          </div>
        )}

        {report && editing && uploadForm}

        {!report && dueStatus === "BELUM SELESAI" && (
          <p className="text-sm text-slate-500">
            Laporan dapat diunggah setelah kegiatan selesai digunakan.
          </p>
        )}

        {!report && dueStatus !== "BELUM SELESAI" && uploadForm}
      </CardContent>
    </Card>
  );
}