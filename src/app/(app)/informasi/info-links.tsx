"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileText, ExternalLink, CirclePlus } from "lucide-react";
import { infoLinkSchema, InfoLinkInput } from "@/lib/validators";
import { createInfoLink, updateInfoLink, deleteInfoLink } from "@/actions/admin";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

type InfoLinkItem = { id: number; title: string; url: string };

function InfoLinkForm({
  initial,
  onDone,
  onCancel,
}: {
  initial?: InfoLinkItem;
  onDone: () => void;
  onCancel: () => void;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InfoLinkInput>({
    resolver: zodResolver(infoLinkSchema),
    defaultValues: { title: initial?.title ?? "", url: initial?.url ?? "" },
  });

  const onSubmit = async (data: InfoLinkInput) => {
    setLoading(true);
    setServerError(null);

    const res = initial
      ? await updateInfoLink(initial.id, data)
      : await createInfoLink(data);

    setLoading(false);

    if (!res.success) {
      setServerError(res.error || "Gagal menyimpan data.");
      return;
    }
    router.refresh();
    onDone();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      {serverError && <Alert type="error">{serverError}</Alert>}
      <Input
        label="Judul *"
        placeholder="Contoh: Template Surat FIK"
        {...register("title")}
        error={errors.title?.message}
      />
      <Input
        label="Link *"
        placeholder="https://drive.google.com/..."
        {...register("url")}
        error={errors.url?.message}
      />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onCancel} disabled={loading}>
          Batal
        </Button>
        <Button type="submit" size="sm" isLoading={loading}>
          {initial ? "Simpan Perubahan" : "Tambah"}
        </Button>
      </div>
    </form>
  );
}

export function InfoLinks({
  links,
  isAdmin,
}: {
  links: InfoLinkItem[];
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (item: InfoLinkItem) => {
    if (!window.confirm(`Hapus "${item.title}"? Tindakan ini tidak dapat dibatalkan.`)) return;
    setDeletingId(item.id);
    setError(null);
    const res = await deleteInfoLink(item.id);
    setDeletingId(null);
    if (!res.success) {
      setError(res.error || "Gagal menghapus data.");
      return;
    }
    router.refresh();
  };

  return (
    <Card>
      <CardHeader
        title="Template Surat Permohonan Peminjaman"
        subtitle="Buka link di bawah dengan menggunakan email kampus, dan unduh template surat peminjaman dari fakultas yang dituju."
        action={
          isAdmin && !adding ? (
            <Button
              size="sm"
              onClick={() => {
                setAdding(true);
                setEditingId(null);
              }}
            >
              <CirclePlus className="w-5 h-5 mr-1"/>
              Tambah
            </Button>
          ) : undefined
        }
      />
      <CardContent className="space-y-2">
        {error && <Alert type="error">{error}</Alert>}

        {adding && (
          <div className="p-4 rounded-lg border border-slate-200 bg-slate-50">
            <InfoLinkForm onDone={() => setAdding(false)} onCancel={() => setAdding(false)} />
          </div>
        )}

        {links.length === 0 && !adding && (
          <p className="text-sm text-slate-400 text-center py-6">Belum ada data.</p>
        )}

        {links.map((item) =>
          editingId === item.id ? (
            <div key={item.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50">
              <InfoLinkForm
                initial={item}
                onDone={() => setEditingId(null)}
                onCancel={() => setEditingId(null)}
              />
            </div>
          ) : (
            <div key={item.id} className="flex items-center gap-2">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-0 flex items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                  <p className="text-sm font-medium text-slate-800 truncate">{item.title}</p>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
              </a>

              {isAdmin && (
                <div className="flex gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs"
                    onClick={() => {
                      setEditingId(item.id);
                      setAdding(false);
                    }}
                  >
                    Ubah
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 text-xs"
                    onClick={() => handleDelete(item)}
                    disabled={deletingId === item.id}
                  >
                    Hapus
                  </Button>
                </div>
              )}
            </div>
          )
        )}
      </CardContent>
    </Card>
  );
}