"use client";
import "../globals.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useEffect } from "react";
import { useDoctorStore } from "@stores/doctorStore";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function DoctorDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const doctor = useDoctorStore((state) => state.doctor);
  const fullName = doctor ? `${doctor.firstName} ${doctor.lastName}` : "";

  if (!doctor) {
    return <div>No doctor data available</div>;
  }
  const handleSaveChanges = async () => {
    if (!doctor) return;

    try {
      const response = await axios.put("/api/doctor", doctor);

      if (response.status === 200) {
        alert("Changes saved successfully!");
      } else {
        throw new Error("Save failed");
      }
    } catch (error) {
      console.error("Save error:", error);
      alert("Failed to save changes");
    }
  };

  return (
    <html>
      <body>
        <div className="min-h-screen bg-gray-100 flex flex-col">
          {/* Header */}
          <header className="bg-white shadow-sm">
            <div className="px-4 py-4 flex items-center justify-between bg-gray-100">
              <div>
                <h1 className="text-xl font-bold text-gray-800">
                  Dr. {fullName}'s Dashboard
                </h1>
                <p className="text-xs text-gray-500 mt-1">
                  Manage your profile and schedule.
                </p>
              </div>

              <div className="flex space-x-3">
                <Link
                  href="/profile"
                  className="px-4 py-2 text-sm bg-white hover:bg-gray-200 text-gray-700 rounded-md transition-colors"
                >
                  Back to Profile
                </Link>
                <button
                  onClick={handleSaveChanges}
                  className="px-4 py-2 text-sm bg-cyan-400 hover:bg-cyan-500 text-white rounded-md transition-colors shadow-sm"
                >
                  Save Changes
                </button>
              </div>
            </div>

            {/* Navigation - Complete with all your original links */}
            <nav className="border-t border-gray-200 bg-gray-100">
              <div className="flex px-4">
                <Link
                  href="/dashboard"
                  className={`px-4 py-3 text-sm font-medium ${
                    pathname === "/dashboard"
                      ? "bg-white text-cyan-600 border-b-2 border-cyan-500"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Profile
                </Link>
                <Link
                  href="/dashboard/schedule"
                  className={`px-4 py-3 text-sm font-medium ${
                    pathname.startsWith("/dashboard/schedule")
                      ? "bg-white text-cyan-600 border-b-2 border-cyan-500"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Schedule
                </Link>
                <Link
                  href="/dashboard/gallery"
                  className={`px-4 py-3 text-sm font-medium ${
                    pathname.startsWith("/dashboard/gallery")
                      ? "bg-white text-cyan-600 border-b-2 border-cyan-500"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Gallery
                </Link>
                <Link
                  href="/dashboard/blog"
                  className={`px-4 py-3 text-sm font-medium ${
                    pathname.startsWith("/dashboard/blog")
                      ? "bg-white text-cyan-600 border-b-2 border-cyan-500"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Blog
                </Link>
              </div>
            </nav>
          </header>

          {/* Main Content */}
          <main className="flex-grow px-4 py-5 bg-gray-100">{children}</main>
        </div>
      </body>
    </html>
  );
}
