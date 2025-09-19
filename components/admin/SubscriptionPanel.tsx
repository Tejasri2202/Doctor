"use client";

import React, { useEffect, useState } from "react";
import {
  FiEdit3,
  FiEye,
  FiX,
  FiCheck,
  FiPlus,
  FiMinus,
} from "react-icons/fi";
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

interface ApiResponse {
  stats: {
    totalRevenue: number;
    activeSubscriptions: number;
    totalTransactions: number;
    completedTransactions: number;
    failedTransactions: number;
  };
  recentTransactions: Array<{
    transactionId: string;
    doctorName: string;
    specialty: string;
    plan: string;
    amount: number;
    dateSubscribed: string;
    dateToExpire: string;
    status: string;
  }>;
  allTransactions: Array<{
    transactionId: string;
    doctor: string;
    plan: string;
    dateSubscribed: string;
    dateToExpire: string;
    amount: number;
    status: string;
    paymentId: string;
  }>;
  subscriptionPlans: Array<{
    id: string;
    title: string;
    fee: number;
    descriptions: string[];
  }>;
}

const SubscriptionPanel: React.FC<SubscriptionPanelProps> = ({ stats = {} }) => {
  const [activeTab, setActiveTab] = useState<"overview" | "all">("overview");
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [apiData, setApiData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // view/edit modal state
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<
    Subscription | null
  >(null);

  // read-only display for title/fee in edit modal (user requested title/fee stay constant)
  const [editTitle, setEditTitle] = useState<string>("");
  const [editFee, setEditFee] = useState<string>("");

  // dynamic description inputs
  const [editDescriptions, setEditDescriptions] = useState<string[]>([]);

  // saving state
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSubscriptions();
    fetchApiData();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      const response = await axios.get("/api/subscription");
      setSubscriptions(response.data || []);
    } catch (error) {
      console.error("Failed to fetch subscriptions:", error);
    }
  };

  const fetchApiData = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/api/admin/subscription");
      setApiData(response.data);
    } catch (error) {
      console.error("Failed to fetch API data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewClick = (subscription: Subscription) => {
    setSelectedSubscription(subscription);
    setViewModalOpen(true);
  };

  // When opening Edit modal: populate the dynamic description inputs
  const handleEditClick = (subscription: Subscription) => {
    setSelectedSubscription(subscription);
    setEditTitle(subscription.title ?? "");
    setEditFee(String(subscription.fee ?? ""));
    // Use a copy of descriptions; ensure at least one input exists
    const initial = Array.isArray(subscription.descriptions) && subscription.descriptions.length > 0
      ? subscription.descriptions.slice()
      : [""];
    setEditDescriptions(initial);
    setEditModalOpen(true);
  };

  // Edit description helpers
  const addDescriptionField = () => {
    setEditDescriptions((prev) => [...prev, ""]);
  };

  const removeLastDescriptionField = () => {
    setEditDescriptions((prev) => {
      if (prev.length === 0) return [];
      const copy = prev.slice();
      copy.pop();
      // If popped to empty, keep at least one blank for UX or allow empty array — here we allow empty array
      return copy.length > 0 ? copy : [];
    });
  };

  const removeDescriptionAt = (index: number) => {
    setEditDescriptions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDescriptionChange = (index: number, value: string) => {
    setEditDescriptions((prev) => prev.map((d, i) => (i === index ? value : d)));
  };

  // Save only descriptions to the backend (title/fee remain unchanged)
  const handleSaveDescriptions = async () => {
    if (!selectedSubscription) return;
    try {
      setSaving(true);

      // Optionally trim and remove fully empty descriptions
      const payloadDescriptions = editDescriptions
        .map((d) => d.trim())
        .filter(() => true); // keep all trimmed strings, even empty; change filter to `d => d.length > 0` if you want to remove empties

      const body = {
        descriptions: payloadDescriptions,
      };

      await axios.put(`/api/subscription?id=${selectedSubscription._id}`, body);

      // Update local state to reflect new descriptions
      setSubscriptions((prev) =>
        prev.map((sub) =>
          sub._id === selectedSubscription._id
            ? { ...sub, descriptions: payloadDescriptions }
            : sub
        )
      );

      setEditModalOpen(false);
      setSelectedSubscription(null);
      alert("Descriptions updated successfully!");
    } catch (error) {
      console.error("Failed to update descriptions:", error);
      alert("Failed to update descriptions");
    } finally {
      setSaving(false);
    }
  };

  const formatFee = (fee: number) => {
    return fee === 0 ? "FREE" : `$${fee}`;
  };

  const displayStats = {
    totalRevenue: apiData?.stats?.totalRevenue || stats.totalRevenue || 0,
    activeSubscriptions: apiData?.stats?.activeSubscriptions || stats.activeSubscriptions || 0,
    growthRate: stats.growthRate || 12,
  };

  const recentTransactions = apiData?.recentTransactions || [];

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
                <p className="text-2xl font-bold text-gray-900">${displayStats.totalRevenue}</p>
                <p className="text-sm text-gray-500 mt-1">Monthly recurring revenue</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-500">Active Subscriptions</h3>
                  <FaUsers className="text-gray-400" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{displayStats.activeSubscriptions}</p>
                <p className="text-sm text-gray-500 mt-1">Currently paying users</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-500">Growth Rate</h3>
                </div>
                <p className="text-2xl font-bold text-green-600">+{displayStats.growthRate}%</p>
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
                              index === 0 ? "bg-blue-500" : index === 1 ? "bg-green-500" : "bg-purple-500"
                            }`}
                          />
                          <div>
                            <p className="font-medium text-gray-900">{subscription.title}</p>
                            <p className="text-sm text-gray-500">{formatFee(subscription.fee)}/month</p>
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
                    <div key={t.transactionId} className="bg-white p-4 rounded-lg border border-gray-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{t.doctorName}</p>
                          <p className="text-sm text-gray-500">
                            {t.plan} - ${t.amount}
                          </p>
                        </div>
                        <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${
                          t.status === "completed" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                        }`}>
                          {t.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        Subscribed: {new Date(t.dateSubscribed).toLocaleDateString()}
                      </p>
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
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Doctor</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Plan</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Period</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Amount</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {apiData?.allTransactions?.map((transaction) => (
                    <tr key={transaction.transactionId} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-gray-900">{transaction.doctor}</p>
                        <p className="text-sm text-gray-500">{transaction.paymentId}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${
                          transaction.plan === "Specialist Plan" ? "bg-purple-100 text-purple-800" :
                          transaction.plan === "General Physcian" ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800"
                        }`}>
                          {transaction.plan}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 flex items-center">
                        <FaCalendarAlt className="w-3 h-3 mr-2 text-gray-400" />
                        {new Date(transaction.dateSubscribed).toLocaleDateString()} - {new Date(transaction.dateToExpire).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">${transaction.amount}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${
                          transaction.status === "completed" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                        }`}>
                          {transaction.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium">
                        <div className="flex items-center space-x-3">
                          <button className="text-blue-600 hover:text-blue-800">View</button>
                          {transaction.status === "completed" ? (
                            <button className="text-red-600 hover:text-red-800">Cancel</button>
                          ) : (
                            <button className="px-3 py-1 bg-blue-600 text-white text-xs rounded-md hover:bg-blue-700">Reactivate</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                  {(!apiData?.allTransactions || apiData.allTransactions.length === 0) && (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                        No transactions found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* View Modal (unchanged) */}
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
              <h3 className="text-2xl font-bold text-gray-900 mb-6">{selectedSubscription.title}</h3>
              <p className="text-4xl font-bold text-blue-600">
                {formatFee(selectedSubscription.fee)}
                {selectedSubscription.fee > 0 && <span className="text-lg text-gray-500 font-normal">/month</span>}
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

      {/* Edit Modal (with dynamic description inputs) */}
      {editModalOpen && selectedSubscription && (
        <div className="fixed inset-0 backdrop-blur-md bg-white/30 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 relative">
            <button
              onClick={() => setEditModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <FiX className="w-6 h-6" />
            </button>

            <h3 className="text-xl font-bold text-gray-900 mb-4">Edit Subscription - Descriptions</h3>

            {/* Display title & fee as read-only (user requested title & fee stay constant) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Plan Title</label>
                <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                  {editTitle}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Fee</label>
                <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                  {formatFee(Number(editFee))}
                </div>
              </div>
            </div>

            {/* Dynamic description inputs */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">Descriptions</label>

              {editDescriptions.length === 0 && (
                <div className="text-sm text-gray-500 mb-2">No description items — add one using the + button.</div>
              )}

              {editDescriptions.map((desc, i) => (
                <div key={i} className="relative">
                  <input
                    type="text"
                    value={desc}
                    onChange={(e) => handleDescriptionChange(i, e.target.value)}
                    placeholder={`Description ${i + 1}`}
                    className="w-full pl-3 pr-10 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  {/* per-field remove (small X) */}
                  <button
                    type="button"
                    onClick={() => removeDescriptionAt(i)}
                    aria-label={`Remove description ${i + 1}`}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-600"
                  >
                    <FiX />
                  </button>
                </div>
              ))}
            </div>

            {/* Footer: left '-' (remove last), middle Cancel + Save, right '+' (add) */}
            <div className="mt-6 flex items-center justify-between">
              {/* Remove last */}
              <button
                type="button"
                onClick={removeLastDescriptionField}
                className="flex items-center gap-2 px-3 py-2 rounded-md border border-gray-200 text-sm text-gray-700 hover:bg-gray-50"
                title="Remove last description"
              >
                <FiMinus /> Remove
              </button>

              {/* Cancel / Save */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveDescriptions}
                  disabled={saving}
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>

              {/* Add new */}
              <button
                type="button"
                onClick={addDescriptionField}
                className="flex items-center gap-2 px-3 py-2 rounded-md border border-gray-200 text-sm text-gray-700 hover:bg-gray-50"
                title="Add new description"
              >
                <FiPlus /> Add
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SubscriptionPanel;
