"use client";
import "../globals.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { useDoctorStore } from "@stores/doctorStore";
import { useRouter } from "next/navigation";
import axios from "axios";
import { FiPower, FiMenu, FiX } from "react-icons/fi";
import { changeDoctorProfile } from "service/apiService";
//import ProfileImageUpload from "./components/ProfileImageUpload"; // Adjust path as needed
import ProfileImageUpload from "@components/ProfileImageUpload";

export default function DoctorDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const doctor = useDoctorStore((state) => state.doctor);
  const updateDoctor = useDoctorStore((state) => state.updateDoctor);
  const clearDoctor = useDoctorStore((state) => state.resetDoctor);
  const fullName = doctor ? `${doctor.firstName} ${doctor.lastName}` : "";
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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
      const response = await changeDoctorProfile(doctor);
      if (response.status === 200) {
        alert("Changes saved successfully!");
      } else {
        throw new Error("Save failed");
      }
    } catch (error) {
      alert("Failed to save changes");
    }
  };

  const handleLogout = () => {
    clearDoctor();
    router.push("/");
  };

  const handleImageUpdate = (imageUrl: string) => {
    if (doctor) {
      updateDoctor({
        ...doctor,
        image: imageUrl, // Use 'image' field to match database schema
      });
    }
  };

  return (
    <html>
      <body>
        <div className="min-h-screen bg-gray-100 flex flex-col">
          {/* Header */}
          <header className="bg-white shadow-sm">
            <div className="px-4 py-4 flex flex-col md:flex-row md:items-center md:justify-between bg-gray-100 gap-4">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-lg md:text-xl font-bold text-gray-800">
                    Dr. {fullName}'s Dashboard
                  </h1>
                  {/* <p className="text-xs text-gray-500 mt-1">
                    c profile and schedule.
                  </p> */}
                </div>

                {/* Mobile menu button */}
                <button
                  className="md:hidden p-2 rounded-md text-gray-500 hover:bg-gray-200"
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                  {isMobileMenuOpen ? (
                    <FiX className="w-5 h-5" />
                  ) : (
                    <FiMenu className="w-5 h-5" />
                  )}
                </button>
              </div>

              <div
                className={`flex flex-col sm:flex-row gap-3 items-center ${
                  isMobileMenuOpen ? "flex" : "hidden md:flex"
                }`}
              >
                {/* Profile Image Upload - First in order */}
                {/* {doctor && (
                  <div className="flex items-center">
                    <ProfileImageUpload
                      doctorId={doctor.id}
                      currentImage={doctor.image}
                      onImageUpdate={handleImageUpdate}
                    />
                  </div>
                )} */}

                {/* Back to Profile Button - Second in order */}
                <Link
                  href="/dashboard"
                  className="px-4 py-2 text-sm bg-white hover:bg-gray-200 text-gray-700 rounded-md transition-colors text-center"
                >
                  Back to Profile
                </Link>

                {/* Save Changes Button - Third in order */}
                <button
                  onClick={handleSaveChanges}
                  className="px-4 py-2 text-sm bg-cyan-400 hover:bg-cyan-500 text-white rounded-md transition-colors shadow-sm"
                >
                  Save Changes
                </button>

                {/* Logout Button - Last */}
                <button
                  onClick={handleLogout}
                  className="p-2 text-red-500 hover:text-red-700 hover:bg-red-100 rounded-full transition-colors flex items-center justify-center"
                  title="Logout"
                  aria-label="Logout"
                >
                  <FiPower className="w-5 h-5" />
                  <span className="ml-2 md:hidden">Logout</span>
                </button>
              </div>
            </div>

            {/* Navigation */}
            <nav
              className={`border-t border-gray-200 bg-gray-100 ${
                isMobileMenuOpen ? "block" : "hidden md:block"
              }`}
            >
              <div className="flex flex-col md:flex-row px-4 overflow-x-auto">
                <Link
                  href="/dashboard/account"
                  className={`px-4 py-3 text-sm font-medium whitespace-nowrap ${
                    pathname.startsWith("/dashboard/account")
                      ? "bg-white text-cyan-600 border-b-2 border-cyan-500"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Account
                </Link>
                <Link
                  href="/dashboard/referrals"
                  className={`px-4 py-3 text-sm font-medium whitespace-nowrap ${
                    pathname.startsWith("/dashboard/referrals")
                      ? "bg-white text-cyan-600 border-b-2 border-cyan-500"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Referrals
                </Link>
                <Link
                  href="/dashboard"
                  className={`px-4 py-3 text-sm font-medium whitespace-nowrap ${
                    pathname === "/dashboard"
                      ? "bg-white text-cyan-600 border-b-2 border-cyan-500"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Profile
                </Link>
                <Link
                  href="/dashboard/schedule"
                  className={`px-4 py-3 text-sm font-medium whitespace-nowrap ${
                    pathname.startsWith("/dashboard/schedule")
                      ? "bg-white text-cyan-600 border-b-2 border-cyan-500"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Schedule
                </Link>
                <Link
                  href="/dashboard/gallery"
                  className={`px-4 py-3 text-sm font-medium whitespace-nowrap ${
                    pathname.startsWith("/dashboard/gallery")
                      ? "bg-white text-cyan-600 border-b-2 border-cyan-500"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Gallery
                </Link>
                {doctor?.specialty && (
                  <Link
                    href="/dashboard/blog"
                    className={`px-4 py-3 text-sm font-medium whitespace-nowrap ${
                      pathname.startsWith("/dashboard/blog")
                        ? "bg-white text-cyan-600 border-b-2 border-cyan-500"
                        : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                    }`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Blog
                  </Link>
                )}

                <Link
                  href="/dashboard/chat"
                  className={`px-4 py-3 text-sm font-medium whitespace-nowrap ${
                    pathname.startsWith("/dashboard/chat")
                      ? "bg-white text-cyan-600 border-b-2 border-cyan-500"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Chat
                </Link>
              </div>
            </nav>
          </header>

          {/* Main Content */}
          <main className="flex-grow px-3 sm:px-4 py-5 bg-gray-100">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
