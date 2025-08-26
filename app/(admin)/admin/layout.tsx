// app/admin/layout.tsx
import "../../globals.css";
// app/admin/dashboard/layout.tsx
import type { ReactNode } from "react";
import Link from "next/link";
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
                <FaShieldAlt className="h-6 w-6 text-blue-600 shrink-0" />
                <h1 className="text-lg sm:text-xl font-semibold text-gray-900">
                  Admin
                </h1>

                {/* Home link next to title */}
                <Link
                  href="/admin/dashboard"
                  className="inline-flex items-center px-2 sm:px-3 py-1.5 rounded-md text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition"
                >
                  <FaHome className="mr-1 h-4 w-4" />
                  <span className="hidden sm:inline">Home</span>
                </Link>
              </div>

              {/* Right actions */}
              <div>
                <button className="inline-flex items-center px-2 sm:px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition">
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
