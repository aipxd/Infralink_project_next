import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { createBlockedSlot, deleteBlockedSlot } from "@/actions/admin";
import { formatDateID } from "@/lib/time";

export default async function AdminBlockedSlotsPage() {
  await requireRole(["ADMIN"]);

  const [blockedSlots, facilities] = await Promise.all([
    prisma.blockedSlot.findMany({
      include: {
        facility: true,
        user: true,
      },
      orderBy: [{ blockDate: "desc" }, { startTime: "asc" }],
    }),
    prisma.facility.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const handleCreate = async (formData: FormData) => {
    "use server";
    await createBlockedSlot({
      facilityId: Number(formData.get("facilityId")),
      blockDate: formData.get("blockDate") as string,
      startTime: formData.get("startTime") as string,
      endTime: formData.get("endTime") as string,
      reason: formData.get("reason") as string,
    });
  };

  const handleDelete = async (id: number) => {
    "use server";
    await deleteBlockedSlot(id);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Kelola Blokir Jadwal Fasilitas</h1>
        <p className="text-sm text-slate-500 mt-1">
          Kunci ketersediaan jadwal untuk pemeliharaan, libur nasional, atau agenda khusus kampus
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 h-fit">
          <CardHeader title="Tambah Blokir Jadwal" />
          <CardContent>
            <form action={handleCreate} className="space-y-3.5">
              <Select name="facilityId" label="Fasilitas" required>
                {facilities.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </Select>

              <Input
                name="blockDate"
                type="date"
                label="Tanggal Blokir"
                required
              />

              <div className="grid grid-cols-2 gap-2">
                <Input
                  name="startTime"
                  type="time"
                  label="Jam Mulai"
                  defaultValue="08:00"
                  required
                />
                <Input
                  name="endTime"
                  type="time"
                  label="Jam Selesai"
                  defaultValue="17:00"
                  required
                />
              </div>

              <Input
                name="reason"
                label="Alasan Blokir"
                placeholder="Contoh: Maintenance AC / Dies Natalis"
                required
              />

              <Button type="submit" size="sm" className="w-full mt-2">
                Simpan Blokir
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Daftar Jadwal Diblokir" subtitle={`Total: ${blockedSlots.length} jadwal`} />
          <CardContent className="p-0">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Fasilitas</TableHeader>
                  <TableHeader>Tanggal & Jam</TableHeader>
                  <TableHeader>Alasan</TableHeader>
                  <TableHeader className="text-right">Aksi</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {blockedSlots.length === 0 ? (
                  <TableRow>
                    <TableCell className="text-center text-slate-400 py-8" colSpan={4}>
                      Belum ada slot yang diblokir.
                    </TableCell>
                  </TableRow>
                ) : (
                  blockedSlots.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-semibold text-slate-900">
                        {b.facility.name}
                      </TableCell>
                      <TableCell>
                        <p className="text-xs font-medium text-slate-800">
                          {formatDateID(b.blockDate)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {b.startTime} - {b.endTime} WIB
                        </p>
                      </TableCell>
                      <TableCell className="text-xs text-slate-700">{b.reason}</TableCell>
                      <TableCell className="text-right">
                        <form action={handleDelete.bind(null, b.id)}>
                          <Button
                            type="submit"
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 text-xs"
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
