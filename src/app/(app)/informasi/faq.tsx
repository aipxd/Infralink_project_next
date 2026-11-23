"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";

const faqs: { question: string; answer: string }[] = [
  {
    question: "Bagaimana cara mengajukan peminjaman fasilitas?",
    answer:
      "Buka Katalog Fasilitas, pilih fasilitas, lalu klik Pinjam (atau klik tanggal pada kalender fasilitas). Isi tanggal, jam, nama kegiatan, tujuan, estimasi peserta, dan nomor WhatsApp penanggung jawab, lalu unggah surat permohonan dan klik Kirim Pengajuan.",
  },
  {
    question: "Kapan paling lambat saya harus mengajukan?",
    answer:
      "Pengajuan harus dibuat minimal 7 hari sebelum tanggal kegiatan dan paling lama 90 hari ke depan. Jeda ini disediakan agar proses persuratan dan persetujuan pimpinan atau pengelola fasilitas dapat selesai tepat waktu. Contoh: jika hari ini tanggal 17, kegiatan paling cepat bisa dijadwalkan pada tanggal 24.",
  },
  {
    question: "Dokumen apa yang harus dilampirkan?",
    answer:
      "Surat permohonan peminjaman (surat pengantar) yang sudah diisi lengkap sesuai template fakultas. Format file PDF, JPG, atau PNG dengan ukuran maksimal 4 MB. Template surat dapat diunduh di bagian Template Surat pada halaman ini.",
  },
  {
    question: "Apa arti status pengajuan?",
    answer:
      "Diajukan: menunggu keputusan pengelola.\nDisetujui: jadwal resmi menjadi milik Anda.\nDitolak: pengajuan tidak disetujui, alasannya tercantum di halaman detail.\nDibatalkan: pengajuan dibatalkan oleh pemohon.",
  },
  {
    question: "Bagaimana saya tahu pengajuan disetujui atau ditolak?",
    answer:
      "Buka menu Peminjaman Saya, lalu klik Lihat Detail pada pengajuan Anda. Status terbaru, catatan keputusan, dan riwayat perubahan tampil di sana. Cek secara berkala karena proses persetujuan membutuhkan waktu.",
  },
  {
    question: "Pengajuan saya ditolak, apa yang harus dilakukan?",
    answer:
      "Baca alasan penolakan di halaman detail pengajuan. Perbaiki sesuai catatan tersebut, misalnya mengganti jadwal atau melengkapi dokumen, lalu buat pengajuan baru. Pengajuan yang sudah ditolak tidak dapat diproses ulang.",
  },
  {
    question: "Bisakah pengajuan diubah atau dibatalkan setelah dikirim?",
    answer:
      "Pengajuan yang sudah dikirim tidak dapat diubah. Selama statusnya masih Diajukan, Anda dapat membatalkannya lewat tombol Batalkan Pengajuan Ini di halaman detail, lalu membuat pengajuan baru dengan data yang benar. Pengajuan yang sudah Disetujui atau Ditolak tidak bisa dibatalkan lewat sistem. Hubungi pengelola fasilitas jika kegiatan yang sudah disetujui perlu dibatalkan.",
  },
  {
    question: "Apakah jadwal langsung terkunci setelah saya mengajukan?",
    answer:
      "Belum. Jadwal baru terkunci setelah pengajuan berstatus Disetujui. Pengajuan yang masih Diajukan tampil sebagai jadwal menunggu (kuning) di kalender, sehingga beberapa pemohon masih bisa mengajukan jam yang sama. Jika ada beberapa pengajuan untuk waktu yang sama, pengajuan yang disetujui lebih dulu yang mendapat jadwal.",
  },
  {
    question: "Kenapa pengajuan saya ditolak oleh sistem saat dikirim?",
    answer:
      "Penyebab yang umum: jadwal sudah terisi pengajuan yang Disetujui atau diblokir pengelola (abu-abu gelap di kalender), jam di luar jam operasional fasilitas, durasi melebihi batas maksimal, jumlah peserta melebihi kapasitas, atau tanggal belum memenuhi syarat minimal 7 hari. Cek ketentuan fasilitas di bagian atas formulir dan warna pada kalender sebelum mengajukan.",
  },
  {
    question: "Bisakah satu pengajuan untuk beberapa hari?",
    answer:
      "Satu pengajuan berlaku untuk satu tanggal. Untuk kegiatan yang berlangsung beberapa hari, buat pengajuan terpisah untuk setiap tanggal.",
  },
  {
    question: "Saya perlu meminjam mendadak (kurang dari 7 hari), bagaimana?",
    answer:
      "Sistem tidak menerima pengajuan di bawah batas minimal 7 hari. Untuk keperluan mendesak, hubungi pengelola fasilitas atau admin kampus secara langsung.",
  },
];

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg p-3 text-left text-sm font-medium text-slate-800 hover:bg-slate-50"
      >
        {question}
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-slate-400 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        aria-hidden={!open}
        className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <p className="px-3 pb-3 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
            {answer}
          </p>
        </div>
      </div>
    </div>
  );
}

export const Faq = () => {
  return (
    <Card>
      <CardHeader
        title="Pertanyaan yang Sering Diajukan"
        subtitle="Jawaban singkat seputar peminjaman fasilitas"
      />
      <CardContent className="space-y-2">
        {faqs.map((f) => (
          <FaqItem key={f.question} question={f.question} answer={f.answer} />
        ))}
      </CardContent>
    </Card>
  );
}