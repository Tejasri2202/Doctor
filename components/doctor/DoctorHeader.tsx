"use client";

import { useRouter } from "next/navigation";
import { FaSignOutAlt, FaUserMd } from "react-icons/fa";

export default function DoctorHeader() {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("doctorUser");
    router.push("/doctor-login");
  };

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-2">
            <FaUserMd className="text-blue-600 text-xl" />
            <h1 className="text-xl font-semibold text-gray-900">
              Doctor Portal
            </h1>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center space-x-1 text-sm font-medium text-gray-700 hover:text-blue-600"
          >
            <FaSignOutAlt />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
