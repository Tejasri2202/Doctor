"use client";
import "../../globals.css";

import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { FaShieldAlt, FaSignOutAlt, FaHome } from "react-icons/fa";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    const loggedIn = localStorage.getItem("adminLoggedIn");
    if (!loggedIn) {
      router.push("/admin-login");
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("adminLoggedIn");
    router.push("/admin-login");
  };

  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/favicon.svg" />
      </head>
      <body>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          {/* Header */}
          <header className="border-b bg-white shadow-sm">
            <div className="flex h-32 items-center justify-between px-4 sm:px-6">
              {/* Left section */}
              <div className="flex items-center gap-4">
                <Image
                  src={"https://drbridge.co.in/img/logo.png"}
                  alt="Logo"
                  width={120} // increased from 80
                  height={120} // increased from 80
                  priority
                  className="h-36 w-36 object-contain" // increased from h-16 w-16
                />

                {/* Home link next to title */}
                <Link
                  href="/admin/dashboard"
                  className="inline-flex items-center px-2 sm:px-3 py-1.5 rounded-md text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition"
                >
                  <FaHome className="mr-1 h-4 w-4" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Link>
              </div>

              {/* Right actions */}
              <div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center px-2 sm:px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition"
                >
                  <FaSignOutAlt className="mr-1 h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 p-4 sm:p-6">{children}</main>
        </div>
      </body>
    </html>
  );
}