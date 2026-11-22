import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { InfoLinks } from "@/app/(app)/informasi/info-links";
import { Faq } from "./faq";

export default async function InformasiPage() {
  const user = await requireAuth();

  const links = await prisma.infoLink.findMany({
    select: { id: true, title: true, url: true },
    orderBy: { title: "asc" },
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pusat Informasi</h1>
        <p className="text-sm text-slate-500 mt-1">
          Template surat dan informasi peminjaman fasilitas.
        </p>
      </div>

      <InfoLinks links={links} isAdmin={user.role === "ADMIN"} />

      <Faq />
    </div>
  );
}