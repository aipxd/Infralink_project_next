"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { approveBooking, rejectBooking } from "@/actions/approval";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { Alert } from "@/components/ui/alert";

export function ApprovalActionButtons({
  bookingId,
  hasOverlap = false,
}: {
  bookingId: number;
  hasOverlap?: boolean;
}) {
  const router = useRouter();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleApprove = async () => {
    setLoading(true);
    setError(null);
    const res = await approveBooking(bookingId, { note });
    setLoading(false);

    if (res.success) {
      setApproveOpen(false);
      router.refresh();
    } else {
      setError(res.error || "Gagal menyetujui pengajuan");
    }
  };

  const handleReject = async () => {
    if (!note.trim()) {
      setError("Alasan penolakan wajib diisi (BR-11)");
      return;
    }

    setLoading(true);
    setError(null);
    const res = await rejectBooking(bookingId, { note });
    setLoading(false);

    if (res.success) {
      setRejectOpen(false);
      router.refresh();
    } else {
      setError(res.error || "Gagal menolak pengajuan");
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          setError(null);
          setNote("");
          setApproveOpen(true);
        }}
        className="bg-emerald-500 hover:bg-emerald-700"
      >
        Setuju
      </Button>

      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          setError(null);
          setNote("");
          setRejectOpen(true);
        }}
        className="bg-red-600 hover:bg-red-700"
      >
        Tolak
      </Button>

      {/* Modal Setujui */}
      <Modal
        isOpen={approveOpen}
        onClose={() => setApproveOpen(false)}
        title="Konfirmasi Persetujuan"
      >
        <div className="space-y-4">
          {hasOverlap && (
            <Alert type="warning">
              Perhatian: Terdapat pengajuan lain yang juga menunggu pada jadwal ini.
              Menyetujui ini akan memblokir kalender.
            </Alert>
          )}

          {error && <Alert type="error">{error}</Alert>}

          <Textarea
            label="Catatan Persetujuan (Opsional)"
            placeholder="Tambahkan catatan khusus untuk pemohon..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setApproveOpen(false)}
              disabled={loading}
            >
              Batal
            </Button>
            <Button size="sm" onClick={handleApprove} isLoading={loading}>
              Konfirmasi Setujui
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal Tolak */}
      <Modal
        isOpen={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Tolak Pengajuan Peminjaman"
      >
        <div className="space-y-4">
          {error && <Alert type="error">{error}</Alert>}

          <Textarea
            label="Alasan Penolakan (Wajib)"
            placeholder="Contoh: Bentrok dengan agenda universitas / tidak sesuai aturan fasilitas..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRejectOpen(false)}
              disabled={loading}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleReject}
              isLoading={loading}
            >
              Konfirmasi Tolak
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
