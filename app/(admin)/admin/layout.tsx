// app/admin/layout.tsx
import "../../globals.css";
// app/admin/dashboard/layout.tsx
import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { FaShieldAlt, FaSignOutAlt, FaHome } from "react-icons/fa";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          {/* Header */}
          <header className="border-b bg-white shadow-sm">
            <div className="flex h-16 items-center justify-between px-4 sm:px-6">
              {/* Left section */}
              <div className="flex items-center gap-4">
                <Image
                  src="/img/doctor-logo.png"
                  alt="Logo"
                  width={80} // intrinsic size
                  height={80}
                  priority
                  className="h-16 w-16 object-contain" // 64px instead of 32px
                />

                {/* Home link next to title */}
                <Link
                  href="/admin/dashboard"
                  className="inline-flex items-center px-2 sm:px-3 py-1.5 rounded-md text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition"
                >
                  <FaHome className="mr-1 h-4 w-4" />
                  <span className="hidden sm:inline">Dashbaord</span>
                </Link>
              </div>

              {/* Right actions */}
              <div>
                <Link
                  href="/admin-login"
                  className="inline-flex items-center px-2 sm:px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition"
                >
                  <FaSignOutAlt className="mr-1 h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </Link>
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
