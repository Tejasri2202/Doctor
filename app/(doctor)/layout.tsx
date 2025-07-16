"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DoctorHeader from "@components/doctor/DoctorHeader";
import DoctorFooter from "@components/doctor/DoctorFooter";
import "../globals.css";

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <html>
      <body>
        <div className="min-h-screen flex flex-col bg-gray-50">
          <DoctorHeader />

          <main className="flex-1 p-4 md:p-6">{children}</main>

          <DoctorFooter />
        </div>
      </body>
    </html>
  );
}
