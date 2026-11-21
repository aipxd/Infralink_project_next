import { Facility } from "@prisma/client";
import {
  timeToMinutes,
  durationMinutes,
  isWithinOperatingHours,
  isDateInPast,
  isDateInAllowedRange,
  isValidTimeFormat,
} from "@/lib/time";

export type BookingRuleError = {
  field: string;
  message: string;
};

type BookingData = {
  bookingDate: string;
  startTime: string;
  endTime: string;
  participants: number;
};

/**
 * Validate booking data against business rules BR-03 to BR-09.
 * Returns an array of errors (empty if valid).
 */
export function validateBookingRules(
  data: BookingData,
  facility: Facility,
  minDaysAhead: number = 1
): BookingRuleError[] {
  const errors: BookingRuleError[] = [];

  // Validate time formats
  if (!isValidTimeFormat(data.startTime)) {
    errors.push({ field: "startTime", message: "Format jam mulai tidak valid (HH:mm)" });
    return errors;
  }
  if (!isValidTimeFormat(data.endTime)) {
    errors.push({ field: "endTime", message: "Format jam selesai tidak valid (HH:mm)" });
    return errors;
  }

  // Start must be before end
  if (data.startTime >= data.endTime) {
    errors.push({ field: "endTime", message: "Jam selesai harus setelah jam mulai" });
    return errors;
  }

  // BR-09: Date must not be in the past, min H+1, max 90 days
  if (isDateInPast(data.bookingDate)) {
    errors.push({ field: "bookingDate", message: "Tanggal tidak boleh di masa lalu" });
  }
  if (!isDateInAllowedRange(data.bookingDate, minDaysAhead)) {
    errors.push({
      field: "bookingDate",
      message: `Pengajuan harus dibuat minimal ${minDaysAhead} hari dan maksimal 90 hari sebelum tanggal kegiatan.`,
    });
  }

  // BR-06: Must be within operating hours
  if (!isWithinOperatingHours(data.startTime, data.endTime, facility.openTime, facility.closeTime)) {
    errors.push({
      field: "startTime",
      message: `Waktu peminjaman harus dalam jam operasional (${facility.openTime} - ${facility.closeTime})`,
    });
  }

  // BR-07: Duration must not exceed max
  const duration = durationMinutes(data.startTime, data.endTime);
  if (duration > facility.maxDurationMinutes) {
    errors.push({
      field: "endTime",
      message: `Durasi peminjaman maksimal ${facility.maxDurationMinutes} menit (${Math.floor(facility.maxDurationMinutes / 60)} jam ${facility.maxDurationMinutes % 60} menit)`,
    });
  }

  // BR-08: Participants must not exceed capacity
  if (data.participants > facility.capacity) {
    errors.push({
      field: "participants",
      message: `Jumlah peserta maksimal ${facility.capacity} orang`,
    });
  }

  return errors;
}
