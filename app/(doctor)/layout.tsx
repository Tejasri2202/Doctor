"use client";
import "../globals.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { useDoctorStore } from "@stores/doctorStore";
import { useRouter } from "next/navigation";
import axios from "axios";
import { FiPower } from "react-icons/fi"; // Import power icon from react-icons

export default function DoctorDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const doctor = useDoctorStore((state) => state.doctor);
  const clearDoctor = useDoctorStore((state) => state.resetDoctor);
  const fullName = doctor ? `${doctor.firstName} ${doctor.lastName}` : "";
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!doctor) {
        router.push("/");
      }
      setIsLoading(false);
    }, 100);

    return () => clearTimeout(timer);
  }, [doctor, router]);
  const handleSaveChanges = async () => {
    if (!doctor) return;

    try {
      const response = await axios.put("/api/doctors", doctor);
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

  const handleLogout = () => {
    clearDoctor(); // Clear the doctor from store
    router.push("/"); // Redirect to home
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

              <div className="flex items-center space-x-3">
                <Link
                  href="/dashboard"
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
                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="p-2 text-red-500 hover:text-red-700 hover:bg-red-100 rounded-full transition-colors"
                  title="Logout"
                  aria-label="Logout"
                >
                  <FiPower className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Navigation */}
            <nav className="border-t border-gray-200 bg-gray-100">
              <div className="flex px-4">
                <Link
                  href="/dashboard/account"
                  className={`px-4 py-3 text-sm font-medium ${
                    pathname.startsWith("/dashboard/account")
                      ? "bg-white text-cyan-600 border-b-2 border-cyan-500"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Account
                </Link>
                <Link
                  href="/dashboard/referrals"
                  className={`px-4 py-3 text-sm font-medium ${
                    pathname.startsWith("/dashboard/referrals")
                      ? "bg-white text-cyan-600 border-b-2 border-cyan-500"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Referrals
                </Link>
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
                {doctor?.specialty && (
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
                )}

                <Link
                  href="/dashboard/chat"
                  className={`px-4 py-3 text-sm font-medium ${
                    pathname.startsWith("/dashboard/chat")
                      ? "bg-white text-cyan-600 border-b-2 border-cyan-500"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Chat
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
