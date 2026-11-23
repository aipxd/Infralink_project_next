import { format, parse, isAfter, isBefore, startOfDay, addDays } from "date-fns";
import { toZonedTime, fromZonedTime } from "date-fns-tz";

const TIMEZONE = "Asia/Jakarta";

/**
 * Get current date/time in Asia/Jakarta timezone
 */
export function nowWIB(): Date {
  return toZonedTime(new Date(), TIMEZONE);
}

/**
 * Get today's date in Asia/Jakarta timezone as YYYY-MM-DD string
 */
export function todayWIB(): string {
  return format(nowWIB(), "yyyy-MM-dd");
}

/**
 * Parse a "HH:mm" string into minutes since midnight
 */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Calculate duration in minutes between two "HH:mm" strings
 */
export function durationMinutes(start: string, end: string): number {
  return timeToMinutes(end) - timeToMinutes(start);
}

/**
 * Check if time range A overlaps with time range B
 * Both are "HH:mm" format strings
 */
export function timeRangesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  return startA < endB && endA > startB;
}

/**
 * Check if a time range is within operating hours
 */
export function isWithinOperatingHours(
  startTime: string,
  endTime: string,
  openTime: string,
  closeTime: string
): boolean {
  return startTime >= openTime && endTime <= closeTime;
}

/**
 * Validate HH:mm format
 */
export function isValidTimeFormat(time: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
}

/**
 * Parse a YYYY-MM-DD date string to a Date object (start of day)
 */
export function parseDate(dateStr: string): Date {
  return parse(dateStr, "yyyy-MM-dd", new Date());
}

/**
 * Format a Date to YYYY-MM-DD string
 */
export function formatDate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

/**
 * Format a Date to a human-readable Indonesian date string
 */
export function formatDateID(date: Date): string {
  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * Check if a date string is in the past (compared to today WIB)
 */
export function isDateInPast(dateStr: string): boolean {
  const date = parseDate(dateStr);
  const today = startOfDay(nowWIB());
  return isBefore(date, today);
}

/**
 * Check if a date is within allowed booking range
 * Default: min H+1 (tomorrow), max 90 days from today
 */
export function isDateInAllowedRange(
  dateStr: string,
  minDaysAhead: number = 1,
  maxDaysAhead: number = 90
): boolean {
  const date = parseDate(dateStr);
  const today = startOfDay(nowWIB());
  const minDate = addDays(today, minDaysAhead);
  const maxDate = addDays(today, maxDaysAhead);

  return !isBefore(date, minDate) && !isAfter(date, maxDate);
}

/**
 * Tanggal (YYYY-MM-DD, WIB) N hari dari hari ini
 */
export function dateAheadWIB(daysAhead: number): string {
  return format(addDays(startOfDay(nowWIB()), daysAhead), "yyyy-MM-dd");
}

// === LAPORAN PENGGUNAAN FASILITAS ===
export const REPORT_DEADLINE_DAYS = 7;

/** Waktu selesai kegiatan (jam selesai dihitung WIB) */
export const bookingEndsAt = (bookingDate: Date, endTime: string): Date => {
  const dateStr = bookingDate.toISOString().slice(0, 10);
  return fromZonedTime(`${dateStr}T${endTime}:00`, TIMEZONE);
}

// Tenggal laporan: 7 hari setelah acara selesai
export const reportDeadline = (bookingDate: Date, endTime: string): Date => {
  return new Date(
    bookingEndsAt(bookingDate, endTime).getTime() + REPORT_DEADLINE_DAYS * 24 * 60 * 60 * 1000
  );
}

export type ReportDueStatus = "BELUM SELESAI" | "MENUNGGU" | "TERLAMBAT";

export const reportDueStatus = (bookingDate: Date, endTime: string): ReportDueStatus => {
  const now = new Date();
  if (now < bookingEndsAt(bookingDate, endTime)) return "BELUM SELESAI";
  return now > reportDeadline(bookingDate, endTime) ? "TERLAMBAT" : "MENUNGGU";
}