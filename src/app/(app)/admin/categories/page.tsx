import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createCategory, deleteCategory } from "@/actions/admin";

export default async function AdminCategoriesPage() {
  await requireRole(["ADMIN"]);

  const categories = await prisma.facilityCategory.findMany({
    include: {
      _count: { select: { facilities: true } },
    },
    orderBy: { name: "asc" },
  });

  const handleAdd = async (formData: FormData) => {
    "use server";
    const name = formData.get("name") as string;
    await createCategory({ name });
  };

  const handleDelete = async (id: number) => {
    "use server";
    await deleteCategory(id);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Kelola Kategori Fasilitas</h1>
        <p className="text-sm text-slate-500 mt-1">
          Daftar kategori fasilitas kampus (Aula, Laboratorium, Lapangan, dll)
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 h-fit">
          <CardHeader title="Tambah Kategori" />
          <CardContent>
            <form action={handleAdd} className="space-y-4">
              <Input
                name="name"
                label="Nama Kategori"
                placeholder="Contoh: Ruang Seminar"
                required
              />
              <Button type="submit" size="sm" className="w-full">
                Simpan
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader title="Daftar Kategori" subtitle={`Total: ${categories.length} kategori`} />
          <CardContent className="p-0">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Nama Kategori</TableHeader>
                  <TableHeader>Jumlah Fasilitas</TableHeader>
                  <TableHeader className="text-right">Aksi</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {categories.length === 0 ? (
                  <TableRow>
                    <TableCell className="text-center text-slate-400 py-6" colSpan={3}>
                      Belum ada kategori.
                    </TableCell>
                  </TableRow>
                ) : (
                  categories.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium text-slate-900">{c.name}</TableCell>
                      <TableCell>{c._count.facilities} fasilitas</TableCell>
                      <TableCell className="text-right">
                        <form action={handleDelete.bind(null, c.id)}>
                          <Button
                            type="submit"
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 text-xs"
                            disabled={c._count.facilities > 0}
                          >
                            Hapus
                          </Button>
                        </form>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
