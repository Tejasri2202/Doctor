"use client";

import { useEffect, useState } from "react";
import {
  FaStethoscope,
  FaCalendarAlt,
  FaComments,
  FaFileMedical,
} from "react-icons/fa";

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userData = localStorage.getItem("doctorUser");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-1">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-blue-50 text-blue-600">
                <FaStethoscope className="text-2xl" />
              </div>
              <span className="text-sm font-medium text-gray-500">Today</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-1">
              Referrals
            </h3>
            <p className="text-2xl font-bold text-gray-900 mb-2">3</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-green-50 text-green-600">
                <FaComments className="text-2xl" />
              </div>
              <span className="text-sm font-medium text-gray-500">Unread</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-1">
              Messages
            </h3>
            <p className="text-2xl font-bold text-gray-900 mb-2">5</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-purple-50 text-purple-600">
                <FaCalendarAlt className="text-2xl" />
              </div>
              <span className="text-sm font-medium text-gray-500">
                Upcoming
              </span>
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-1">
              Appointments
            </h3>
            <p className="text-2xl font-bold text-gray-900 mb-2">7</p>
          </div>

          {/* Reports Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-amber-50 text-amber-600">
                <FaFileMedical className="text-2xl" />
              </div>
              <span className="text-sm font-medium text-gray-500">Pending</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-1">
              Reports
            </h3>
            <p className="text-2xl font-bold text-gray-900 mb-2">2</p>
            <p className="text-sm text-amber-600 font-medium">
              1 awaiting review
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
