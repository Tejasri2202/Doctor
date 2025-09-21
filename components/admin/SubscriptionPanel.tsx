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

  // Save all changes to the backend
  const handleSaveSubscription = async () => {
    if (!selectedSubscription) return;
    try {
      setSaving(true);

      // Prepare the payload with all editable fields
      const payload = {
        title: editTitle.trim(),
        fee: Number(editFee),
        descriptions: editDescriptions
          .map((d) => d.trim())
          .filter(() => true), // keep all trimmed strings, even empty
      };

      await axios.put(`/api/subscription?id=${selectedSubscription._id}`, payload);

      // Update local state to reflect all changes
      setSubscriptions((prev) =>
        prev.map((sub) =>
          sub._id === selectedSubscription._id
            ? { 
                ...sub, 
                title: payload.title,
                fee: payload.fee,
                descriptions: payload.descriptions 
              }
            : sub
        )
      );

      setEditModalOpen(false);
      setSelectedSubscription(null);
      alert("Subscription updated successfully!");
    } catch (error) {
      console.error("Failed to update subscription:", error);
      alert("Failed to update subscription");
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
                            {t.plan} -  ₹{t.amount}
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
                      <td className="px-6 py-4 text-sm font-medium text-gray-900"> ₹{transaction.amount}</td>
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

      {/* Edit Modal - Updated Layout */}
      {editModalOpen && selectedSubscription && (
        <div className="fixed inset-0 backdrop-blur-md bg-white/30 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl p-6 relative">
            <button
              onClick={() => setEditModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <FiX className="w-6 h-6" />
            </button>

            <h3 className="text-xl font-bold text-gray-900 mb-6">Edit Subscription</h3>
            
            <div className="space-y-6">
              {/* Title and Fee - Side by Side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Plan Title - Left Side */}
                <div>
                  <label htmlFor="plan-title" className="block text-sm font-medium text-gray-700 mb-2">
                    Plan Title
                  </label>
                  <input
                    type="text"
                    id="plan-title"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="block w-full h-12 px-4 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    placeholder="Enter plan title"
                  />
                </div>

                {/* Monthly Fee - Right Side */}
                <div>
                  <label htmlFor="monthly-fee" className="block text-sm font-medium text-gray-700 mb-2">
                    Monthly Fee (₹)
                  </label>
                  <div className="flex rounded-md shadow-sm">
                    {/* <span className="inline-flex items-center rounded-l-md border border-r-0 border-gray-300 bg-gray-50 px-6 text-gray-500 sm:text-sm h-12">
                      $
                    </span> */}
                    <input
                      type="number"
                      id="monthly-fee"
                      min="0"
                      step="1.0"
                      value={editFee}
                      onChange={(e) => setEditFee(e.target.value)}
                      className="block w-full min-w-0 flex-1 rounded-none rounded-r-md border-gray-300 focus:border-blue-500 focus:ring-blue-500 sm:text-sm h-12"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>

              {/* Features Section */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Features
                  </label>
                  <button
                    type="button"
                    onClick={addDescriptionField}
                    className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors"
                  >
                    <FiPlus className="w-4 h-4" /> Add Feature
                  </button>
                </div>
                
                <div className="space-y-3">
                  {editDescriptions.map((desc, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <input
                        type="text"
                        value={desc}
                        onChange={(e) => handleDescriptionChange(index, e.target.value)}
                        className="flex-1 block w-full h-12 px-4 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                        placeholder="Enter feature description"
                      />
                      <button
                        type="button"
                        onClick={() => removeDescriptionAt(index)}
                        className="text-red-500 hover:text-red-700 p-2 h-12 flex items-center justify-center transition-colors"
                        title="Remove feature"
                      >
                        <FiX className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  
                  {editDescriptions.length === 0 && (
                    <p className="text-sm text-gray-500 italic">No features added yet. Click "Add Feature" to start.</p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-6 flex justify-end gap-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveSubscription}
                  disabled={saving || !editTitle.trim() || isNaN(Number(editFee))}
                  className={`inline-flex justify-center px-6 py-2.5 text-sm font-medium text-white border border-transparent rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors ${
                    saving || !editTitle.trim() || isNaN(Number(editFee))
                      ? 'bg-blue-300 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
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