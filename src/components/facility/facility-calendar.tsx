"use client";

import { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { useRouter } from "next/navigation";
import { LoadingSpinner } from "@/components/ui/loading";

interface FacilityCalendarProps {
  facilityId: number;
  openTime: string;
  closeTime: string;
}

export function FacilityCalendar({
  facilityId,
  openTime,
  closeTime,
}: FacilityCalendarProps) {
  const router = useRouter();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchEvents() {
      try {
        setLoading(true);
        const res = await fetch(`/api/facilities/${facilityId}/calendar`);
        if (res.ok) {
          const data = await res.json();
          setEvents(data.events || []);
        }
      } catch (err) {
        console.error("Gagal memuat jadwal kalender:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchEvents();
  }, [facilityId]);

  // Klik tanggal/slot kosong langsung navigasi ke form pengajuan (FR-22)
  const handleDateClick = (arg: any) => {
    const clickedDate = arg.dateStr.split("T")[0];
    const clickedTime = arg.dateStr.includes("T")
      ? arg.dateStr.split("T")[1].slice(0, 5)
      : openTime;

    router.push(
      `/bookings/new?facilityId=${facilityId}&date=${clickedDate}&start=${clickedTime}&end=${closeTime}`
    );
  };

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200">
      <div className="flex flex-wrap items-center gap-4 text-xs font-medium mb-4 pb-3 border-b border-slate-100">
        <span className="text-slate-500">Keterangan:</span>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-emerald-500" />
          <span>Disetujui (Terisi)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-amber-500" />
          <span>Diajukan (Menunggu)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-slate-600" />
          <span>Diblokir</span>
        </div>
        <span className="text-slate-400 md:text-base ml-auto">
          *Klik slot atau tanggal kosong untuk membuat pengajuan
        </span>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <div className="calendar-container text-xs md:text-sm">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: "prev,next today",
              center: "title",
              right: "dayGridMonth,timeGridWeek,timeGridDay",
            }}
            locale="id"
            events={events}
            dateClick={handleDateClick}
            slotMinTime={`${openTime}:00`}
            slotMaxTime={`${closeTime}:00`}
            allDaySlot={false}
            height="auto"
            buttonText={{
              today: "Hari Ini",
              month: "Bulan",
              week: "Minggu",
              day: "Hari",
            }}
          />
        </div>
      )}
    </div>
  );
}
