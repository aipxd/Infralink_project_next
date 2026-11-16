import React from "react";
import { BookingStatus } from "@prisma/client";

interface BadgeProps {
  status?: BookingStatus | "BLOCKED" | "AVAILABLE" | string;
  children?: React.ReactNode;
  className?: string;
}

export function Badge({ status, children, className = "" }: BadgeProps) {
  let badgeStyle = "bg-slate-100 text-slate-800 border-slate-200";
  let label = children;

  switch (status) {
    case "DIAJUKAN":
      badgeStyle = "bg-amber-100 text-amber-800 border-amber-300";
      label = label || "Diajukan";
      break;
    case "DISETUJUI":
      badgeStyle = "bg-emerald-100 text-emerald-800 border-emerald-300";
      label = label || "Disetujui";
      break;
    case "DITOLAK":
      badgeStyle = "bg-rose-100 text-rose-800 border-rose-300";
      label = label || "Ditolak";
      break;
    case "DIBATALKAN":
      badgeStyle = "bg-slate-100 text-slate-600 border-slate-300";
      label = label || "Dibatalkan";
      break;
    case "BLOCKED":
      badgeStyle = "bg-slate-100 text-slate-400 border-slate-400";
      label = label || "Diblokir";
      break;
    case "AVAILABLE":
      badgeStyle = "bg-teal-100 text-teal-800 border-teal-300";
      label = label || "Tersedia";
      break;
    case "ADMIN":
      badgeStyle = "bg-amber-100 text-amber-600 border-amber-300";
      label = "ADMIN"
      break;
    case "APPROVER":
      badgeStyle = "bg-sky-100 text-sky-600 border-sky-300";
      label = "APPROVER"
      break;
    case "PEMOHON":
      badgeStyle = "bg-emerald-100 text-emerald-600 border-emerald-300";
      label = "PEMOHON"
      break;
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeStyle} ${className}`}
    >
      {label}
    </span>
  );
}
