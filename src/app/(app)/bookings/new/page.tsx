import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { BookingForm } from "@/components/booking/booking-form";

export default async function NewBookingPage({
  searchParams,
}: {
  searchParams: Promise<{
    facilityId?: string;
    date?: string;
    start?: string;
    end?: string;
  }>;
}) {
  await requireAuth();
  const { facilityId, date, start, end } = await searchParams;

  const fid = parseInt(facilityId || "", 10);
  if (isNaN(fid)) {
    notFound();
  }

  const facility = await prisma.facility.findUnique({
    where: { id: fid },
  });

  if (!facility || !facility.isActive) {
    notFound();
  }
  
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <BookingForm
        facility={facility}
        initialDate={date}
        initialStartTime={start}
        initialEndTime={end}
      />
    </div>
  );
}
