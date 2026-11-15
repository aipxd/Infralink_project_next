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
      badgeStyle = "bg-slate-700 text-white border-slate-600";
      label = label || "Diblokir";
      break;
    case "AVAILABLE":
      badgeStyle = "bg-teal-100 text-teal-800 border-teal-300";
      label = label || "Tersedia";
      break;
    case "ADMIN":
      badgeStyle = "bg-purple-100 text-purple-800 border-purple-300";
      break;
    case "APPROVER":
      badgeStyle = "bg-blue-100 text-blue-800 border-blue-300";
      break;
    case "PEMOHON":
      badgeStyle = "bg-teal-50 text-teal-700 border-teal-200";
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
