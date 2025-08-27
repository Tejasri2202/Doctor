"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  FaUsers,
  FaFileAlt,
  FaEnvelope,
  FaPaperPlane,
  FaEye,
  FaCheck,
  FaTimes,
} from "react-icons/fa";
import Link from "next/link";
import { updateDoctorStatus } from "service/apiService";

export default function AdminDashboard() {
  const [tab, setTab] = useState("doctors");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const res = await axios.get("/api/admin/dashboard");
        setStats(res.data.stats);
        setDoctors(res.data.doctors);
      } catch (err) {
        setError("Failed to load dashboard data");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);
  const updateDoctorStatusClick = async (
    doctorId: string,
    status: "approved" | "rejected"
  ) => {
    try {
      await updateDoctorStatus(doctorId, status);
      // Update local state to reflect the change
      setDoctors((prev) =>
        prev.map((doc) => (doc.id === doctorId ? { ...doc, status } : doc))
      );

      setStats((prev: any) => {
        const doctor = doctors.find((d) => d.id === doctorId);
        if (!doctor) return prev;

        if (doctor.status === "pending") {
          return {
            ...prev,
            pendingDoctors: Math.max(0, (prev?.pendingDoctors ?? 0) - 1),
          };
        }
        return prev;
      });
    } catch (err) {
      alert("Failed to update doctor status");
    }
  };
  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-amber-100 text-amber-700",
      approved: "bg-emerald-100 text-emerald-700",
      rejected: "bg-rose-100 text-rose-700",
    };
    return (
      <span
        className={`px-2 py-1 text-xs rounded-full font-medium ${colors[status]}`}
      >
        {status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-gray-600">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8 p-6 bg-gray-50 min-h-screen">
      {/* Stats Section */}
      <div className="grid gap-6 md:grid-cols-4">
        <div className="bg-white shadow-lg rounded-xl p-6 flex flex-col justify-between h-36">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-medium text-gray-500">Total Doctors</h3>
            <FaUsers className="text-gray-700" />
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-800">
              {stats?.totalDoctors ?? 0}
            </p>
            <p className="text-sm text-gray-500">Registered Physicians</p>
          </div>
        </div>
        <div className="bg-white shadow-lg rounded-xl p-6 flex flex-col justify-between h-36">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-medium text-gray-500">
              Pending Reviews
            </h3>
            <FaFileAlt className="text-gray-700" />
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-800">
              {stats?.pendingDoctors ?? 0}
            </p>
            <p className="text-sm text-gray-500">Awaiting Verification</p>
          </div>
        </div>
        <div className="bg-white shadow-lg rounded-xl p-6 flex flex-col justify-between h-36">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-medium text-gray-500">
              Active Referrals
            </h3>
            <FaEnvelope className="text-gray-700" />
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-800">
              {stats?.pendingReferrals ?? 0}
            </p>
            <p className="text-sm text-gray-500">Pending Referrals</p>
          </div>
        </div>
        <div className="bg-white shadow-lg rounded-xl p-6 flex flex-col justify-between h-36">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-medium text-gray-500">Messages</h3>
            <FaPaperPlane className="text-gray-700" />
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-800">
              {stats?.allMessages ?? 0}
            </p>
            <p className="text-sm text-gray-500">All Messages</p>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex gap-4 border-b border-gray-200 pb-2">
        {["doctors"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-t-lg text-sm font-medium transition ${
              tab === t
                ? "bg-blue-600 text-white shadow"
                : "text-gray-600 hover:text-blue-600 hover:bg-gray-100"
            }`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Doctors Tab */}
      {tab === "doctors" && (
        <div className="bg-white p-6 rounded-xl shadow-lg space-y-4">
          <h2 className="text-xl font-semibold text-gray-800">
            Registered Doctors
          </h2>
          {doctors.map((doc) => (
            <div
              key={doc.id}
              className="flex justify-between items-center p-4 bg-gray-50 rounded-lg"
            >
              <div>
                <p className="font-medium text-gray-800">{doc.name}</p>
                <p className="text-sm text-gray-500">{doc.specialty}</p>
                <p className="text-xs text-gray-400">{doc.email}</p>
              </div>
              <div className="flex gap-2 items-center">
                {getStatusBadge(doc.status)}
                <Link
                  href={`/admin/doctor/${doc.id}`}
                  className="flex items-center gap-1 text-sm bg-blue-500 text-white px-3 py-1.5 rounded-lg hover:bg-blue-600 transition"
                >
                  <FaEye /> View
                </Link>
                {doc.status === "pending" && (
                  <>
                    <button
                      onClick={() =>
                        updateDoctorStatusClick(doc.id, "approved")
                      }
                      className="flex items-center gap-1 text-sm bg-emerald-500 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-600 transition"
                    >
                      <FaCheck /> Approve
                    </button>

                    <button
                      onClick={() =>
                        updateDoctorStatusClick(doc.id, "rejected")
                      }
                      className="flex items-center gap-1 text-sm bg-rose-500 text-white px-3 py-1.5 rounded-lg hover:bg-rose-600 transition"
                    >
                      <FaTimes /> Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Messages Tab (simple broadcast input) */}
      {tab === "messages" && (
        <div className="bg-white p-6 rounded-xl shadow-lg space-y-3">
          <h2 className="text-xl font-semibold text-gray-800">Messages</h2>
          <textarea
            className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            rows={3}
            placeholder="Type a broadcast message..."
          />
          <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            <FaPaperPlane /> Send Broadcast
          </button>
        </div>
      )}
    </div>
  );
}
