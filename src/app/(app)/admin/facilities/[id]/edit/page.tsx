import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { FacilityForm } from "@/components/admin/facility-form";

export default async function EditFacilityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(["ADMIN"]);
  const { id } = await params;
  const fid = parseInt(id, 10);
  if (isNaN(fid)) notFound();

  const [facility, categories] = await Promise.all([
    prisma.facility.findUnique({
      where: { id: fid },
      include: { photos: { orderBy: { isPrimary: "desc" }, take: 1 } },
    }),
    prisma.facilityCategory.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!facility) notFound();

  return (
    <div className="space-y-6">
      <FacilityForm
        categories={categories}
        initialData={facility}
        currentPhotoUrl={facility.photos[0]?.filePath}
      />
    </div>
  );
}