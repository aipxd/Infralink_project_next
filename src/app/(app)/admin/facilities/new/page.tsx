import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { FacilityForm } from "@/components/admin/facility-form";

export default async function NewFacilityPage() {
  await requireRole(["ADMIN"]);

  const categories = await prisma.facilityCategory.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <FacilityForm categories={categories} />
    </div>
  );
}
