import React from "react";
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";

interface AlertProps {
  type?: "success" | "error" | "info" | "warning";
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function Alert({
  type = "info",
  title,
  children,
  className = "",
}: AlertProps) {
  const styles = {
    info: {
      bg: "bg-sky-50 border-sky-200 text-sky-800",
      icon: <Info className="w-5 h-5 text-sky-500 shrink-0" />,
    },
    success: {
      bg: "bg-emerald-50 border-emerald-200 text-emerald-800",
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />,
    },
    warning: {
      bg: "bg-amber-50 border-amber-200 text-amber-800",
      icon: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />,
    },
    error: {
      bg: "bg-red-50 border-red-200 text-red-800",
      icon: <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />,
    },
  };

  const current = styles[type];

  return (
    <div
      className={`flex items-start gap-3 p-4 border rounded-xl text-sm ${current.bg} ${className}`}
    >
      {current.icon}
      <div className="flex-1">
        {title && <h5 className="font-medium mb-1">{title}</h5>}
        <div>{children}</div>
      </div>
    </div>
  );
}
