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
  BookOpen,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";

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
    { name: "Katalog Fasilitas", 
      href: "/", 
      icon: Building2, 
      show: true },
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
    {
      name: "Pusat Informasi",
      href: "/informasi",
      icon: BookOpen,
      show: true,
    },
    { 
      name: "Profil Akun", 
      href: "/profile", 
      icon: User, 
      show: true 
    },
  ];

  return (
    /* 1. Ubah min-h-screen menjadi h-screen dan tambahkan overflow-hidden */
    <div className="h-screen bg-slate-50 flex flex-col md:flex-row overflow-hidden">
      {/* Mobile Top Header */}
      <div className="md:hidden shadow-lg bg-white px-4 py-1 flex items-center justify-between sticky top-0 z-40 shrink-0">
        <Link href="/" className="flex items-center">
          <div className="w-15 h-15 text-white flex items-center justify-center font-bold">
            <Image src="/infralinkIcon.webp" alt="Infralink" width={32} height={32}/>
          </div>
          <span className="font-bold text-xl bg-linear-to-r from-brand-primary to-brand-green bg-clip-text text-transparent">Infralink</span>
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
        /* 2. Ubah md:static menjadi md:sticky md:top-0 md:h-screen */
        className={`fixed shadow-lg md:sticky md:top-0 md:h-screen max-h-screen inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 ease-in-out md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Link href="/">
          <div className="p-5 border-b border-slate-100 flex items-center gap-3">
            <div className="h-5 text-white flex items-center justify-center">
              <Image src="/infralinkIcon.webp" alt="Infralink Icon" width={32} height={32}/>
            </div>
            <div>
              <span className="font-bold text-xl bg-linear-to-r from-brand-primary to-brand-green bg-clip-text text-transparent">Infralink</span>
              <p className="text-xs text-slate-400">Peminjaman Kampus</p>
            </div>
          </div>
        </Link>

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
                      ? "bg-linear-to-r from-brand-primary to-[#5BC37E] text-white font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-400"}`} />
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
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium border border-gray-500 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar Akun
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      {/* 3. Ubah min-h-screen pada main menjadi h-full */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto h-full">
        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</div>
      </main>
    </div>
  );
}