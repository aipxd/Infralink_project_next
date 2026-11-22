import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { Suspense } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, Users, Clock, MapPin, Search } from "lucide-react";
import Loading from "./loading";

async function CatalogContent({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    categoryId?: string;
    building?: string;
  }>;
}) {
  await requireAuth();
  const { search, categoryId, building } = await searchParams;

  const catId = categoryId ? parseInt(categoryId, 10) : undefined;

  const [facilities, categories] = await Promise.all([
    prisma.facility.findMany({
      where: {
        isActive: true,
        ...(catId ? { categoryId: catId } : {}),
        ...(building ? { building: { contains: building, mode: "insensitive" } } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
                { building: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        category: true,
        photos: { orderBy: { isPrimary: "desc" }, take: 1 },
      },
      orderBy: { name: "asc" },
    }),
    prisma.facilityCategory.findMany({
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      {/* Banner / Title */}
      <div className="relative overflow-hidden bg-linear-to-r from-brand-primary to-[#3BAF99] rounded-2xl p-6 sm:p-8 text-white shadow-sm">
        
        {/* 1. Gambar Latar Belakang dengan Transparansi Rendah */}
        <img
          src="/upnBuilding.webp"
          alt="Background Decoration"
          className="absolute inset-0 m-auto w-240 h-240 object-contain opacity-10 pointer-events-none select-none"
        />

        {/* 2. Konten Utama (Wajib pakai relative z-10 agar posisinya berada di atas gambar) */}
        <div className="relative z-10">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Katalog Fasilitas Kampus
          </h1>
          <p className="text-teal-100 text-sm mt-1 max-w-2xl">
            Temukan dan ajukan peminjaman ruang kelas, aula, laboratorium, dan lapangan dengan mudah secara transparan.
          </p>

          {/* Search Bar Form */}
          <form method="GET" className="mt-6 flex flex-col sm:flex-row gap-2 max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                name="search"
                defaultValue={search || ""}
                placeholder="Cari nama fasilitas, gedung..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-white text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-green"
              />

            </div>
            <Button type="submit" variant="custom" className="bg-brand-green sm:w-auto">
              Cari
            </Button>
          </form>
        </div>

      </div>

      {/* Filter Kategori (bisa digeser ke samping) */}
      <div className="flex items-center gap-2 pb-2 overflow-x-auto flex-nowrap pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:pl-1">
        <Link href="/" className="shrink-0">
          <Button
            variant={!catId ? "primary" : "outline"}
            size="sm"
            className="whitespace-nowrap"
          >
            Semua Kategori
          </Button>
        </Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/?categoryId=${c.id}`} className="shrink-0">
            <Button
              variant={catId === c.id ? "primary" : "outline"}
              size="sm"
              className="whitespace-nowrap"
            >
              {c.name}
            </Button>
          </Link>
        ))}
      </div>

      {/* Grid Katalog Fasilitas */}
      {facilities.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-slate-500 text-sm">
            Tidak ada fasilitas yang sesuai dengan pencarian atau filter Anda.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {facilities.map((f) => (
            <Card key={f.id} className="flex flex-col hover:shadow-md transition-shadow">
              <div className="h-40 bg-slate-100 border-b border-slate-100 flex items-center justify-center text-slate-300 relative overflow-hidden">
                {f.photos[0] ? (
                  <img
                    src={f.photos[0].filePath}
                    alt={f.name}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <Building2 className="w-12 h-12" />
                )}
                <div className="absolute top-3 right-3 z-10">
                  <Badge status="AVAILABLE">{f.category.name}</Badge>
                </div>
              </div>

              <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-bold text-base text-slate-900 line-clamp-1">
                    {f.name}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {f.building} {f.locationDetail && `• ${f.locationDetail}`}
                    </span>
                  </div>

                  {f.description && (
                    <p className="text-xs text-slate-600 mt-2.5 line-clamp-2">
                      {f.description}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      <span>Maks. {f.capacity} Orang</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {f.openTime} - {f.closeTime}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <Link href={`/facilities/${f.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full text-xs">
                        Lihat Kalender
                      </Button>
                    </Link>
                    <Link href={`/bookings/new?facilityId=${f.id}`} className="flex-1">
                      <Button size="sm" className="w-full text-xs">
                        Pinjam
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}


export default function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    categoryId?: string;
    building?: string;
  }>;
}) {
  return (
    <Suspense fallback={<Loading />}>
      <CatalogContent searchParams={searchParams} />
    </Suspense>
  );
}