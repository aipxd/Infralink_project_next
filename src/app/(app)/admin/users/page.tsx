import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { updateUserRole, toggleUserActive } from "@/actions/admin";

export default async function AdminUsersPage() {
  await requireRole(["ADMIN"]);

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  });

  const handleRoleChange = async (userId: number, role: any) => {
    "use server";
    await updateUserRole(userId, { role });
  };

  const handleToggle = async (userId: number, current: boolean) => {
    "use server";
    await toggleUserActive(userId, !current);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Kelola Pengguna</h1>
        <p className="text-sm text-slate-500 mt-1">
          Daftar seluruh akun pengguna kampus, pengaturan hak akses/peran, dan status aktif
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHead>
              <TableRow className="text-center">
                <TableHeader>Pengguna</TableHeader>
                <TableHeader>NIM / NIP</TableHeader>
                <TableHeader>Unit / Ormawa</TableHeader>
                <TableHeader>Peran</TableHeader>
                <TableHeader>Status</TableHeader>
                <TableHeader>Aksi</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <p className="font-semibold text-slate-900">{u.name}</p>
                    <p className="text-xs text-slate-400">{u.email}</p>
                  </TableCell>
                  <TableCell className="text-xs">{u.identityNumber || "-"}</TableCell>
                  <TableCell className="text-xs">{u.unitName || "-"}</TableCell>
                  <TableCell>
                    <span className={`text-xs font-semibold text-white px-2 rounded-2xl ${u.role === "PEMOHON"
                      ? "bg-emerald-600" : u.role === "APPROVER"
                      ? "bg-sky-600" : u.role === "ADMIN"
                      ? "bg-amber-500" : "bg-gray-200" 
                      }`}
                    > 
                      {u.role} 
                    </span>
                  </TableCell>
                  <TableCell className="lg:min-w-25">
                    <span
                      className={`inline-block w-2 h-2 rounded-full mr-2 ${
                        u.isActive ? "bg-emerald-500" : "bg-rose-500"
                      }`}
                    />
                    <span className="text-xs font-medium text-slate-700">
                      {u.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      {/* Ganti Role */}
                      <form action={handleRoleChange.bind(null, u.id, u.role === "PEMOHON" ? "APPROVER" : u.role === "APPROVER" ? "ADMIN" : "PEMOHON")}>
                        <Button type="submit" variant="outline" size="sm" className="text-xs">
                          Ubah ke {u.role === "PEMOHON" ? "APPROVER" : u.role === "APPROVER" ? "ADMIN" : "PEMOHON"}
                        </Button>
                      </form>

                      {/* Toggle Aktif */}
                      <form action={handleToggle.bind(null, u.id, u.isActive)}>
                        <Button
                          type="submit"
                          variant="custom"
                          size="sm"
                          className={`min-w-25 text-xs ${u.isActive
                            ? "text-white bg-red-500 hover:bg-red-800"
                            : "text-black ring ring-black/20"
                          }`}
                        >
                          {u.isActive ? "Nonaktifkan" : "Aktifkan"}
                        </Button>
                      </form>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
