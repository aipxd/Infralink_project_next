"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  Building2,
  CalendarDays,
  CalendarCheck2,
  CheckSquare,
  Layers,
  Users,
  CalendarOff,
  User,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const role = session?.user?.role;

  const navigation = [
    { name: "Katalog Fasilitas", href: "/", icon: Building2, show: true },
    {
      name: "Peminjaman Saya",
      href: "/bookings/mine",
      icon: CalendarCheck2,
      show: role === "PEMOHON" || role === "ADMIN",
    },
    {
      name: "Antrean Persetujuan",
      href: "/approvals",
      icon: CheckSquare,
      show: role === "APPROVER" || role === "ADMIN",
    },
    {
      name: "Kelola Fasilitas",
      href: "/admin/facilities",
      icon: Layers,
      show: role === "ADMIN",
    },
    {
      name: "Kelola Kategori",
      href: "/admin/categories",
      icon: CalendarDays,
      show: role === "ADMIN",
    },
    {
      name: "Blokir Jadwal",
      href: "/admin/blocked-slots",
      icon: CalendarOff,
      show: role === "ADMIN",
    },
    {
      name: "Kelola Pengguna",
      href: "/admin/users",
      icon: Users,
      show: role === "ADMIN",
    },
    { name: "Profil Akun", href: "/profile", icon: User, show: true },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[var(--color-brand-primary)] text-white flex items-center justify-center font-bold">
            <Building2 className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg text-[var(--color-brand-dark)]">Infralink</span>
        </Link>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 ease-in-out md:static md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-5 border-b border-slate-100 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[var(--color-brand-primary)] text-white flex items-center justify-center shadow-xs">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-[var(--color-brand-dark)] leading-tight">Infralink</h1>
            <p className="text-xs text-slate-400">Peminjaman Kampus</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navigation
            .filter((item) => item.show)
            .map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[var(--color-surface)] text-[var(--color-brand-primary)] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-[var(--color-brand-primary)]" : "text-slate-400"}`} />
                  {item.name}
                </Link>
              );
            })}
        </nav>

        {/* Sidebar Footer User info */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between mb-3">
            <div className="truncate pr-2">
              <p className="text-sm font-semibold text-slate-800 truncate">
                {session?.user?.name || "Pengguna"}
              </p>
              <p className="text-xs text-slate-500 truncate">{session?.user?.email}</p>
            </div>
            {role && <Badge status={role} className="shrink-0" />}
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar Akun
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto min-h-screen">
        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</div>
      </main>
    </div>
  );
}
