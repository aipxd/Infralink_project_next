import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 1. Password default hash
  const defaultPassword = await bcrypt.hash("password123", 10);

  // 2. Akun Pengguna Contoh
  const admin = await prisma.user.upsert({
    where: { email: "admin@kampus.ac.id" },
    update: {},
    create: {
      name: "Administrator Sarpras",
      email: "admin@kampus.ac.id",
      passwordHash: defaultPassword,
      identityNumber: "198501012010121001",
      unitName: "Biro Pengelolaan Aset & Fasilitas",
      phone: "081111222333",
      role: "ADMIN",
      isActive: true,
    },
  });

  const approver = await prisma.user.upsert({
    where: { email: "approver@kampus.ac.id" },
    update: {},
    create: {
      name: "Bapak Dr. Budi Santoso (Approver)",
      email: "approver@kampus.ac.id",
      passwordHash: defaultPassword,
      identityNumber: "197805142005011002",
      unitName: "Direktorat Kemahasiswaan",
      phone: "081222333444",
      role: "APPROVER",
      isActive: true,
    },
  });

  const pemohon = await prisma.user.upsert({
    where: { email: "pemohon@kampus.ac.id" },
    update: {},
    create: {
      name: "Ahmad Rizky (Pemohon BEM)",
      email: "pemohon@kampus.ac.id",
      passwordHash: defaultPassword,
      identityNumber: "21051204050",
      unitName: "BEM Universitas",
      phone: "081333444555",
      role: "PEMOHON",
      isActive: true,
    },
  });

  console.log("Users seeded:", { admin: admin.email, approver: approver.email, pemohon: pemohon.email });

  // 3. Kategori Fasilitas
  const catAula = await prisma.facilityCategory.upsert({
    where: { name: "Aula & Auditorium" },
    update: {},
    create: { name: "Aula & Auditorium" },
  });

  const catSeminar = await prisma.facilityCategory.upsert({
    where: { name: "Ruang Seminar & Rapat" },
    update: {},
    create: { name: "Ruang Seminar & Rapat" },
  });

  const catLab = await prisma.facilityCategory.upsert({
    where: { name: "Laboratorium Komputer" },
    update: {},
    create: { name: "Laboratorium Komputer" },
  });

  const catOlahraga = await prisma.facilityCategory.upsert({
    where: { name: "Fasilitas Olahraga" },
    update: {},
    create: { name: "Fasilitas Olahraga" },
  });

  // 4. Fasilitas Contoh
  const f1 = await prisma.facility.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      categoryId: catAula.id,
      name: "Auditorium Utama Kampus",
      building: "Gedung Rektorat",
      locationDetail: "Lantai 3, Sayap Barat",
      capacity: 500,
      description: "Sound system 10.000 watt, 2 videotron panggung, AC sentral, 500 kursi teater, ruang transit VIP.",
      usageRules: "Wajib menjaga kebersihan dan dilarang membawa makanan berkuah ke dalam ruang karpet.",
      openTime: "08:00",
      closeTime: "21:00",
      maxDurationMinutes: 480,
      isActive: true,
    },
  });

  const f2 = await prisma.facility.upsert({
    where: { id: 2 },
    update: {},
    create: {
      id: 2,
      categoryId: catSeminar.id,
      name: "Ruang Seminar Multimedia",
      building: "Gedung Kuliah Bersama (GKB)",
      locationDetail: "Lantai 2, Ruang 204",
      capacity: 80,
      description: "Smart TV 75 inch, microphone wireless, pendingin ruangan (AC 2 unit), proyektor laser.",
      usageRules: "Merapikan kembali formasi meja dan mematikan proyektor sebelum meninggalkan ruangan.",
      openTime: "07:30",
      closeTime: "18:00",
      maxDurationMinutes: 240,
      isActive: true,
    },
  });

  const f3 = await prisma.facility.upsert({
    where: { id: 3 },
    update: {},
    create: {
      id: 3,
      categoryId: catLab.id,
      name: "Lab Komputer Rekayasa Perangkat Lunak",
      building: "Gedung Fakultas Teknik",
      locationDetail: "Lantai 4, Ruang Lab 401",
      capacity: 40,
      description: "40 PC Workstation Core i7, Gigabit LAN, proyektor, papan tulis interaktif.",
      usageRules: "Dilarang makan & minum di dekat komputer. Wajib shutdown PC setelah selesai.",
      openTime: "08:00",
      closeTime: "17:00",
      maxDurationMinutes: 180,
      isActive: true,
    },
  });

  const f4 = await prisma.facility.upsert({
    where: { id: 4 },
    update: {},
    create: {
      id: 4,
      categoryId: catOlahraga.id,
      name: "Lapangan Futsal Indoor",
      building: "Pusat Olahraga Mahasiswa (POM)",
      locationDetail: "Area Lapangan Utama",
      capacity: 100,
      description: "Lantai interlock standar kompetisi, pencahayaan LED malam hari, ruang ganti & toilet.",
      usageRules: "Wajib menggunakan sepatu khusus lapangan datar non-marking.",
      openTime: "08:00",
      closeTime: "22:00",
      maxDurationMinutes: 120,
      isActive: true,
    },
  });

  console.log("Facilities seeded:", [f1.name, f2.name, f3.name, f4.name]);
  console.log("Database seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
