"use client";

import React, { useState, useEffect } from "react";
import { FiEdit3, FiEye, FiX, FiCheck } from "react-icons/fi";
import { FaDollarSign, FaUsers, FaCalendarAlt } from "react-icons/fa";
import axios from "axios";

interface Subscription {
  _id: string;
  title: string;
  fee: number;
  descriptions: string[];
  createdAt: string;
  updatedAt: string;
}

interface SubscriptionPanelProps {
  subscriptions?: Subscription[];
  stats?: {
    totalRevenue?: number;
    activeSubscriptions?: number;
    growthRate?: number;
  };
}

const SubscriptionPanel: React.FC<SubscriptionPanelProps> = ({ stats = {} }) => {
  const [activeTab, setActiveTab] = useState<"overview" | "all">("overview");
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);
  const [editFee, setEditFee] = useState<string>("");
  const [editTitle, setEditTitle] = useState<string>("");

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/api/subscription");
      setSubscriptions(response.data);
    } catch (error) {
      console.error("Failed to fetch subscriptions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewClick = (subscription: Subscription) => {
    setSelectedSubscription(subscription);
    setViewModalOpen(true);
  };

  const handleEditClick = (subscription: Subscription) => {
    setSelectedSubscription(subscription);
    setEditFee(subscription.fee.toString());
    setEditTitle(subscription.title);
    setEditModalOpen(true);
  };

  const handleUpdateFee = async () => {
    if (!selectedSubscription) return;

    try {
      await axios.put(`/api/subscription?id=${selectedSubscription._id}`, {
        title: editTitle,
        fee: parseFloat(editFee) || 0,
      });

      setSubscriptions((prev) =>
        prev.map((sub) =>
          sub._id === selectedSubscription._id
            ? { ...sub, title: editTitle, fee: parseFloat(editFee) || 0 }
            : sub
        )
      );

      setEditModalOpen(false);
      setSelectedSubscription(null);
      alert("Subscription updated successfully!");
    } catch (error) {
      console.error("Failed to update subscription:", error);
      alert("Failed to update subscription");
    }
  };

  const formatFee = (fee: number) => {
    return fee === 0 ? "FREE" : `$${fee}`;
  };

  const mockStats = {
    totalRevenue: stats.totalRevenue || subscriptions.reduce((sum, s) => sum + s.fee, 0),
    activeSubscriptions: stats.activeSubscriptions || subscriptions.length,
    growthRate: stats.growthRate || 12,
  };

  const mockAllSubscriptions = [
    {
      id: 1,
      doctorName: "Dr. Sarah Johnson",
      email: "sarah.johnson@email.com",
      plan: "Premium",
      amount: 99.99,
      startDate: "2024-01-01",
      endDate: "2024-12-31",
      status: "active",
    },
    {
      id: 2,
      doctorName: "Dr. Emily Davis",
      email: "emily.davis@email.com",
      plan: "Enterprise",
      amount: 199.99,
      startDate: "2023-12-01",
      endDate: "2024-12-20",
      status: "canceled",
    },
  ];

  // Map subscriptions into a "doctor purchased this plan" style list
  const recentTransactions = subscriptions.map((sub, idx) => ({
    id: sub._id,
    doctorName: `Dr. User ${idx + 1}`,
    plan: sub.title,
    amount: sub.fee,
    status: "Paid",
    date: new Date(sub.updatedAt || Date.now()).toLocaleDateString(),
  }));

  return (
    <>
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Subscriptions</h2>
          <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                activeTab === "overview"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab("all")}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                activeTab === "all"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              All Subscriptions
            </button>
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid gap-6 md:grid-cols-3">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-500">Total Revenue</h3>
                  <FaDollarSign className="text-gray-400" />
                </div>
                <p className="text-2xl font-bold text-gray-900">${mockStats.totalRevenue}</p>
                <p className="text-sm text-gray-500 mt-1">Monthly recurring revenue</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-500">Active Subscriptions</h3>
                  <FaUsers className="text-gray-400" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{mockStats.activeSubscriptions}</p>
                <p className="text-sm text-gray-500 mt-1">Currently paying users</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-500">Growth Rate</h3>
                </div>
                <p className="text-2xl font-bold text-green-600">+{mockStats.growthRate}%</p>
                <p className="text-sm text-gray-500 mt-1">Month over month</p>
              </div>
            </div>

            {/* Plans & Transactions */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Subscription Plans */}
              <div className="bg-gray-50 p-6 rounded-xl">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Subscription Plans</h3>
                  <p className="text-sm text-gray-500">Manage available tiers</p>
                </div>
                {loading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {subscriptions.map((subscription, index) => (
                      <div
                        key={subscription._id}
                        className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg hover:shadow-sm transition-all"
                      >
                        <div className="flex items-center space-x-3">
                          <div
                            className={`w-3 h-3 rounded-full ${
                              index === 0
                                ? "bg-blue-500"
                                : index === 1
                                ? "bg-green-500"
                                : "bg-purple-500"
                            }`}
                          ></div>
                          <div>
                            <p className="font-medium text-gray-900">{subscription.title}</p>
                            <p className="text-sm text-gray-500">
                              {formatFee(subscription.fee)}/month
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEditClick(subscription)}
                            className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded-md"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleViewClick(subscription)}
                            className="px-3 py-1 text-sm text-gray-600 hover:bg-gray-50 rounded-md flex items-center space-x-1"
                          >
                            <FiEye className="w-3 h-3" />
                            <span>View</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Transactions */}
              <div className="bg-gray-50 p-6 rounded-xl">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Recent Transactions</h3>
                <div className="space-y-4">
                  {recentTransactions.map((t) => (
                    <div key={t.id} className="bg-white p-4 rounded-lg border border-gray-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{t.doctorName}</p>
                          <p className="text-sm text-gray-500">
                            {t.plan} - ${t.amount}
                          </p>
                        </div>
                        <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                          {t.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{t.date}</p>
                    </div>
                  ))}
                  {recentTransactions.length === 0 && (
                    <p className="text-sm text-gray-500">No recent transactions</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* All Subscriptions */}
        {activeTab === "all" && (
          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr className="border-b border-gray-200">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                      Doctor
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                      Plan
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                      Period
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {mockAllSubscriptions.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-gray-900">{s.doctorName}</p>
                        <p className="text-sm text-gray-500">{s.email}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-0.5 text-xs font-medium rounded-full 
                          ${
                            s.plan === "Premium"
                              ? "bg-green-100 text-green-800"
                              : s.plan === "Enterprise"
                              ? "bg-purple-100 text-purple-800"
                              : "bg-blue-100 text-blue-800"
                          }
                          `}
                        >
                          {s.plan}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 flex items-center">
                        <FaCalendarAlt className="w-3 h-3 mr-2 text-gray-400" />
                        {new Date(s.startDate).toLocaleDateString()} -{" "}
                        {new Date(s.endDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        ${s.amount}/monthly
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${
                            s.status === "active"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium">
                        <div className="flex items-center space-x-3">
                          <button className="text-blue-600 hover:text-blue-800">View</button>
                          {s.status === "canceled" ? (
                            <button className="px-3 py-1 bg-blue-600 text-white text-xs rounded-md hover:bg-blue-700">
                              Reactivate
                            </button>
                          ) : (
                            <button className="text-red-600 hover:text-red-800">Cancel</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                  {mockAllSubscriptions.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                        No subscriptions found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* View Modal */}
      {viewModalOpen && selectedSubscription && (
        <div className="fixed inset-0 backdrop-blur-md bg-white/30 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 relative">
            <button
              onClick={() => setViewModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <FiX className="w-6 h-6" />
            </button>
            <div className="p-8 text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">
                {selectedSubscription.title}
              </h3>
              <p className="text-4xl font-bold text-blue-600">
                {formatFee(selectedSubscription.fee)}
                {selectedSubscription.fee > 0 && (
                  <span className="text-lg text-gray-500 font-normal">/month</span>
                )}
              </p>
              <div className="text-left mb-8 space-y-4 mt-6">
                {selectedSubscription.descriptions.map((desc, i) => (
                  <div key={i} className="flex items-start space-x-3">
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <FiCheck className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-gray-700 text-sm">{desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModalOpen && selectedSubscription && (
        <div className="fixed inset-0 backdrop-blur-md bg-white/30 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 relative">
            <button
              onClick={() => setEditModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <FiX className="w-6 h-6" />
            </button>
            <h3 className="text-xl font-bold text-gray-900 mb-6">Edit Subscription</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Plan Title
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="px-3 py-2 w-full border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subscription Fee
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    $
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={editFee}
                    onChange={(e) => setEditFee(e.target.value)}
                    className="pl-7 pr-3 py-2 w-full border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateFee}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SubscriptionPanel;
