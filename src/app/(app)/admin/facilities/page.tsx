import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { toggleFacilityActive } from "@/actions/admin";

export default async function AdminFacilitiesPage() {
  await requireRole(["ADMIN"]);

  const facilities = await prisma.facility.findMany({
    include: {
      category: true,
      _count: { select: { bookings: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const handleToggle = async (id: number, current: boolean) => {
    "use server";
    await toggleFacilityActive(id, !current);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kelola Fasilitas Kampus</h1>
          <p className="text-sm text-slate-500 mt-1">
            Tambah, ubah, atau nonaktifkan fasilitas yang dapat dipinjam
          </p>
        </div>
        <Link href="/admin/facilities/new">
          <Button>Tambah Fasilitas</Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHead>
              <TableRow className="bg-linear-to-r from-brand-primary to-brand-green text-white">
                <TableHeader className="text-center">Nama Fasilitas</TableHeader>
                <TableHeader className="text-center">Kategori</TableHeader>
                <TableHeader className="text-center">Gedung / Lokasi</TableHeader>
                <TableHeader className="text-center">Kapasitas</TableHeader>
                <TableHeader className="text-center">Jam Operasional</TableHeader>
                <TableHeader className="text-center">Status</TableHeader>
                <TableHeader className="text-center">Aksi</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {facilities.length === 0 ? (
                <TableRow>
                  <TableCell className="text-center text-slate-400 py-8" colSpan={7}>
                    Belum ada fasilitas terdaftar.
                  </TableCell>
                </TableRow>
              ) : (
                facilities.map((f) => (
                  <TableRow key={f.id}>
                    <TableCell className="font-semibold text-slate-900">{f.name}</TableCell>
                    <TableCell>{f.category.name}</TableCell>
                    <TableCell>
                      {f.building} {f.locationDetail && `(${f.locationDetail})`}
                    </TableCell>
                    <TableCell>{f.capacity} orang</TableCell>
                    <TableCell>
                      {f.openTime} - {f.closeTime} WIB
                    </TableCell>
                    <TableCell>
                      <Badge status={f.isActive ? "AVAILABLE" : "BLOCKED"}>
                        {f.isActive ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <form action={handleToggle.bind(null, f.id, f.isActive)}>
                          <Button
                            type="submit"
                            variant="ghost"
                            size="sm"
                            className="text-xs lg:min-w-24"
                          >
                            {f.isActive ? "Nonaktifkan" : "Aktifkan"}
                          </Button>
                        </form>
                        <Link href={`/admin/facilities/${f.id}/edit`}>
                          <Button variant="outline" size="sm" className="text-xs">
                            Edit
                          </Button>
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
