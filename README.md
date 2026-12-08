# Infralink - Sistem Peminjaman Fasilitas Kampus

## Kelompok 3

- Abdul Rohman Irwansyah (2510501011)
- Adibta Ilham Winanta (2510501010)
- Muhammad Rakha Bramundito Ardan (2510501029)
- Zaidaan Satrya Hafizh (2510501022)

Aplikasi web untuk mengelola dan mengajukan peminjaman fasilitas kampus (aula, ruang seminar, laboratorium, lapangan) secara digital. Pemohon mengajukan peminjaman, approver menyetujui atau menolak, dan admin mengelola data master.

Link Github Projek: **https://github.com/aipxd/Infralink_project_next**


## Akses Aplikasi

**https://infralink-id.vercel.app**

Aplikasi sudah dipublikasikan, sehingga tidak perlu instalasi apa pun. Buka link di atas lalu masuk dengan salah satu akun demo berikut. Semua akun memakai password `password123`.

| Peran    | Email                 | Password      | Yang dapat dilakukan                                            |
| -------- | --------------------- | ------------- | --------------------------------------------------------------- |
| Pemohon  | pemohon@kampus.ac.id  | `password123` | Ajukan peminjaman, pantau status, batalkan pengajuan            |
| Approver | approver@kampus.ac.id | `password123` | Setujui atau tolak pengajuan, lihat riwayat, unggah laporan     |
| Admin    | admin@kampus.ac.id    | `password123` | Kelola fasilitas, kategori, blokir jadwal, pengguna, informasi  |

Pemohon baru juga dapat mendaftar sendiri melalui tautan **Daftar sekarang** di halaman login. Mohon tidak memasukkan data pribadi, karena ini adalah data uji.

## Alur Uji yang Disarankan

1. **Masuk sebagai Pemohon.** Buka **Katalog Fasilitas**, cari atau filter berdasarkan kategori, lalu klik **Lihat Kalender** untuk melihat jadwal. Klik **Pinjam**, isi formulir, unggah surat permohonan (PDF, JPG, atau PNG, maksimal 4 MB), lalu kirim.
2. **Masuk sebagai Approver.** Buka **Antrean Persetujuan**, periksa pengajuan beserta lampirannya, lalu pilih **Setujui** atau **Tolak** (penolakan wajib disertai alasan). Hasil keputusan tampil di tab **Riwayat**.
3. **Kembali sebagai Pemohon.** Buka **Peminjaman Saya** untuk melihat status, catatan keputusan, dan riwayat perubahan status. Jadwal yang sudah disetujui akan terblokir di kalender fasilitas.
4. **Masuk sebagai Admin.** Coba **Kelola Fasilitas** (termasuk unggah foto fasilitas), **Kelola Kategori**, **Blokir Jadwal**, dan **Kelola Pengguna**. Admin juga dapat mengelola kartu template surat di menu **Pusat Informasi**.

Catatan saat mencoba:

- Tanggal peminjaman minimal **7 hari dari hari ini** untuk Pemohon dan Approver (Admin minimal 1 hari), dan paling lama 90 hari ke depan. Jika memilih tanggal yang lebih dekat, sistem akan menolaknya.
- **Laporan penggunaan fasilitas** hanya dapat diunggah approver atau admin setelah kegiatan selesai, sehingga pengajuan yang baru dibuat belum dapat dicoba untuk fitur ini.

## Fitur Utama

- **Semua peran:** katalog fasilitas dengan pencarian dan filter kategori, kalender ketersediaan, Pusat Informasi (template surat dan FAQ), profil akun.
- **Pemohon:** pengajuan peminjaman dengan unggah surat permohonan, pemantauan status, dan pembatalan pengajuan.
- **Approver:** antrean persetujuan, riwayat keputusan, dan laporan penggunaan fasilitas.
- **Admin:** pengelolaan fasilitas dan foto, kategori, blokir jadwal, pengguna, serta isi Pusat Informasi.

## Aturan Bisnis Singkat

- Pengajuan harus berada dalam jam operasional dan tidak melebihi durasi maksimal maupun kapasitas fasilitas.
- Pengajuan yang bentrok dengan jadwal yang sudah disetujui atau diblokir ditolak oleh sistem.
- Pengajuan dibatalkan hanya selama berstatus Diajukan. Pengajuan yang sudah diputuskan tidak dapat diubah.
- Penolakan wajib disertai alasan.
- Hak akses dibatasi berdasarkan peran (Pemohon, Approver, Admin) dan diperiksa di sisi server.

## Teknologi

| Lapisan          | Teknologi                                        |
| ---------------- | ------------------------------------------------ |
| Framework        | Next.js 16 (App Router), React 19, TypeScript    |
| Styling          | Tailwind CSS 4                                   |
| Form dan kalender | React Hook Form, Zod, FullCalendar              |
| Autentikasi      | NextAuth.js v4 (Credentials, sesi JWT), bcryptjs |
| Database         | PostgreSQL (Supabase) dengan Prisma ORM          |
| Penyimpanan file | Supabase Storage                                 |
| Deployment       | Vercel                                           |

## Peta Source Code

| Lokasi                                  | Isi                                                              |
| --------------------------------------- | ---------------------------------------------------------------- |
| `prisma/schema.prisma`                  | Struktur tabel dan relasi database                               |
| `prisma/seed.ts`                        | Data contoh dan akun demo                                        |
| `src/app/(auth)/`                       | Halaman login dan registrasi                                     |
| `src/app/(app)/page.tsx`                | Katalog fasilitas (pencarian dan filter)                         |
| `src/app/(app)/facilities/[id]/`        | Detail fasilitas dan kalender ketersediaan                       |
| `src/app/(app)/bookings/`               | Form pengajuan (`new`), Peminjaman Saya (`mine`), detail (`[id]`) |
| `src/app/(app)/approvals/`              | Antrean persetujuan dan riwayat                                  |
| `src/app/(app)/admin/`                  | Kelola fasilitas, kategori, blokir jadwal, dan pengguna          |
| `src/app/(app)/informasi/`              | Pusat Informasi (template surat dan FAQ)                         |
| `src/app/api/`                          | Endpoint JSON kalender dan unduh lampiran                        |
| `src/actions/`                          | Server Actions: pengajuan, persetujuan, admin, laporan           |
| `src/lib/booking-rules.ts`              | Aturan bisnis peminjaman                                         |
| `src/lib/auth.ts` dan `src/lib/rbac.ts` | Autentikasi dan pembatasan hak akses per peran                   |
| `src/lib/storage.ts`                    | Unggah dan unduh file lewat Supabase Storage                     |
| `src/lib/validators.ts`                 | Skema validasi input (Zod)                                       |
| `src/lib/time.ts`                       | Pengolahan tanggal dan waktu dengan zona waktu WIB               |
| `src/components/`                       | Komponen antarmuka yang dapat dipakai ulang                      |

## Catatan

Panduan menjalankan aplikasi di komputer lokal memang sengaja tidak disertakan, karena aplikasi membutuhkan database dan kunci layanan eksternal dari Supabase (bersifat private). Gunakan versi online dengan link yang ada di atas untuk mencoba seluruh fitur.

