import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { BookingForm } from "@/components/booking/booking-form";
import { dateAheadWIB } from "@/lib/time";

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
  const user = await requireAuth();
  const { facilityId, date, start, end } = await searchParams;

  const minDaysAhead = user.role === "ADMIN" ? 1 : 7;
  const minDate = dateAheadWIB(minDaysAhead);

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
        initialDate={date && date >= minDate ? date : undefined}
        initialStartTime={start}
        initialEndTime={end}
        minDate={minDate}
        minDaysAhead={minDaysAhead}
      />
    </div>
  );
}
