"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  FaUsers,
  FaFileAlt,
  FaEnvelope,
  FaPaperPlane,
  FaTags,
  FaEye,
  FaCheck,
  FaTimes,
  FaCreditCard,
} from "react-icons/fa";
import Link from "next/link";
import { updateDoctorStatus } from "service/apiService";
import ReferralsList from "@components/admin/ReferralsList";
import DoctorsList from "@components/admin/DoctorsList";
import MessagesPanel from "@components/admin/MessagesPanel";
import CategoryList from "@components/admin/CategoryList";
import SubscriptionPanel from "@components/admin/SubscriptionPanel";

export default function AdminDashboard() {
  const [tab, setTab] = useState("doctors");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [messagesData, setMessagesData] = useState<any[]>([]);
  const [referralsData, setReferralsData] = useState<any[]>([]);
  const [categoriesData, setCategoriesData] = useState<any[]>([]);
  const [subscriptionsData, setSubscriptionsData] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const res = await axios.get("/api/admin/dashboard");
        setStats(res.data.stats);
        setDoctors(res.data.doctors);
        setReferralsData(res.data.referrals);
        setMessagesData(res.data.messages);
      } catch (err) {
        setError("Failed to load dashboard data");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  // Fetch categories when categories tab is selected
  useEffect(() => {
    if (tab === "categories") {
      fetchCategories();
    }
  }, [tab]);

  // Fetch subscriptions when subscriptions tab is selected
  useEffect(() => {
    if (tab === "subscriptions") {
      fetchSubscriptions();
    }
  }, [tab]);

  const fetchCategories = async () => {
    try {
      const response = await axios.get("/api/category");
      setCategoriesData(response.data);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      setError("Failed to load categories");
    }
  };

  const fetchSubscriptions = async () => {
    try {
      const response = await axios.get("/api/subscription");
      setSubscriptionsData(response.data);
    } catch (error) {
      console.error("Failed to fetch subscriptions:", error);
      setError("Failed to load subscriptions");
    }
  };

  const handleAddCategory = async (
    formData: { title: string; description: string },
    imageFile: File
  ) => {
    try {
      const data = new FormData();
      data.append("title", formData.title);
      data.append("description", formData.description);
      data.append("image", imageFile);

      const response = await axios.post("/api/category", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.success) {
        // Refresh categories list
        await fetchCategories();
        // Update stats if needed
        setStats((prev: any) => ({
          ...prev,
          totalCategories: (prev?.totalCategories ?? 0) + 1,
        }));
        alert("Category added successfully!");
      } else {
        alert("Failed to add category");
      }
    } catch (error) {
      console.error("Error adding category:", error);
      alert("Failed to add category");
    }
  };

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
              Pending Doctors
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
            <h3 className="text-sm font-medium text-gray-500">Categories</h3>
            <FaTags className="text-gray-700" />
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-800">
              {categoriesData?.length ?? 0}
            </p>
            <p className="text-sm text-gray-500">Total Categories</p>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex gap-4 border-b border-gray-200 pb-2">
        {["doctors", "referrals", "messages", "categories", "subscriptions"].map((t) => (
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
        <DoctorsList
          doctors={doctors}
          getStatusBadge={getStatusBadge}
          updateDoctorStatusClick={updateDoctorStatusClick}
        />
      )}

      {tab === "referrals" && <ReferralsList referrals={referralsData} />}

      {/* Messages Tab */}
      {tab === "messages" && (
        <MessagesPanel
          messages={messagesData}
          onSendMessage={(msg) => console.log("Send:", msg)}
        />
      )}

      {/* Categories Tab */}
      {tab === "categories" && (
        <CategoryList
          categories={categoriesData.map((cat) => ({
            id: cat._id || cat.id,
            title: cat.title,
            subtitle: cat.description, // Map description to subtitle for display
            imageUrl: cat.image,
            createdAt: new Date(cat.createdAt || Date.now()).toLocaleDateString(),
          }))}
          onAddCategory={handleAddCategory}
        />
      )}

      {/* Subscriptions Tab */}
      {tab === "subscriptions" && (
        <SubscriptionPanel 
          subscriptions={subscriptionsData}
          stats={{
            totalRevenue: subscriptionsData.reduce((total, sub) => total + sub.fee, 0),
            activeSubscriptions: subscriptionsData.length,
            growthRate: 12 // You can calculate this from historical data if available
          }}
        />
      )}
    </div>
  );
}