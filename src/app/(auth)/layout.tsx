import React from "react";
import Link from "next/link";
import { Building2 } from "lucide-react";
import Image from "next/legacy/image";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="flex items-center justify-center">
          <div className="w-15 h-15 text-white flex items-center justify-center font-bold">
            <Image src="/infralinkIcon.webp" alt="Infralink" width={42} height={42}/>
          </div>
          <span className="font-bold text-4xl bg-linear-to-r from-brand-primary to-brand-green bg-clip-text text-transparent mr-3">
            Infralink
          </span>
        </Link>
        <p className="text-sm text-slate-500 ">
          Sistem Peminjaman Fasilitas Kampus Terpadu
        </p>
      </div>

      <div className="mt-8 mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-sm border border-slate-200/80 rounded-2xl sm:px-10">
          {children}
        </div>
      </div>
    </div>
  );
}
