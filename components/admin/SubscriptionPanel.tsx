"use client";

import React, { useEffect, useState } from "react";
import {
  FaDollarSign,
  FaUsers,
  FaCalendarAlt,
  FaCheck,
} from "react-icons/fa";

import {
  FiEdit3,
  FiEye,
  FiX,
  FiCheck as FiCheckIcon,
  FiPlus,
} from "react-icons/fi";

import axios from "axios";

interface SubscriptionDuration {
  _id: string;
  months: number;
  label: string;
  discount?: number;
  totalAmount: number;
  monthlyEquivalent: number;
}

interface Subscription {
  _id: string;
  title: string;
  isFree: boolean;
  baseMonthlyFee: number;
  descriptions: string[];
  durations: SubscriptionDuration[];
  isPopular: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface SubscriptionPanelProps {
  subscriptions?: Subscription[];
  stats?: {
    totalRevenue?: number;
    activeSubscriptions?: number;
    growthRate?: number;
  };
}

interface DurationOptionProps {
  duration: SubscriptionDuration;
  isSelected: boolean;
  isSubscribed: boolean;
  onSelect: () => void;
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
    id?: string;
    _id?: string;
    title?: string;
    fee?: number;
    descriptions?: string[];
    durations?: SubscriptionDuration[];
  }>;
}

const DurationOption: React.FC<DurationOptionProps> = ({
  duration,
  isSelected,
  isSubscribed,
  onSelect,
}) => {
  return (
    <div
      className={`flex-1 border-2 rounded-lg p-2 cursor-pointer transition-all text-center relative overflow-hidden ${
        isSelected
          ? "border-blue-500 bg-blue-50"
          : "border-gray-200 hover:border-blue-300"
      } ${isSubscribed ? "ring-2 ring-green-500" : ""}`}
      onClick={onSelect}
    >
      {isSubscribed && (
        <div className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-1.5 py-0.5 rounded-full">
          <FaCheck className="w-2 h-2" />
        </div>
      )}
      <div className="font-semibold text-gray-900 text-sm mb-1">
        {duration.months} {duration.months === 1 ? "Month" : "Months"}
      </div>
      <div className="text-xs font-bold text-gray-900">
        ₹{duration.totalAmount.toLocaleString()}
      </div>
      {duration.months > 1 && (
        <div className="text-[10px] text-gray-500 mt-1">
          ₹{duration.monthlyEquivalent.toLocaleString()}/month
        </div>
      )}
      {isSelected && !isSubscribed && (
        <div className="w-3 h-3 bg-blue-500 rounded-full flex items-center justify-center mx-auto mt-1">
          <FaCheck className="w-2 h-2 text-white" />
        </div>
      )}
    </div>
  );
};

const SubscriptionPanel: React.FC<SubscriptionPanelProps> = ({ stats = {} }) => {
  const [activeTab, setActiveTab] = useState<"overview" | "all">("overview");
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [apiData, setApiData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDurations, setSelectedDurations] = useState<{ [key: string]: number }>({});
  const [processingPayment, setProcessingPayment] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "success" | "failed">("idle");

  // view/edit modal state
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);

  // Edit modal state
  const [editTitle, setEditTitle] = useState<string>("");
  const [editDurations, setEditDurations] = useState<SubscriptionDuration[]>([]);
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

      // Initialize selected durations based on returned subscriptionPlans or current subscriptions
      const initialDurations: { [key: string]: number } = {};

      // Try subscriptionPlans from apiData first (if durations provided)
      if (response.data?.subscriptionPlans && Array.isArray(response.data.subscriptionPlans)) {
        response.data.subscriptionPlans.forEach((plan: { id?: string; _id?: string; durations?: SubscriptionDuration[] }) => {
          const planId = plan._id || plan.id;
          if (planId && Array.isArray(plan.durations) && plan.durations.length > 0) {
            initialDurations[planId] = plan.durations[0].months;
          }
        });
      }

      // Fallback: if not populated, check fetched public subscriptions (from /api/subscription)
      if (Object.keys(initialDurations).length === 0 && Array.isArray(response.data?.subscriptionPlans) === false) {
        // If we already fetched subscriptions earlier, use them
        (response.data?.subscriptionPlans || []).forEach((p: { id?: string; _id?: string; durations?: SubscriptionDuration[] }) => {
          const pid = p._id || p.id;
          if (pid && p.durations && p.durations.length > 0) {
            initialDurations[pid] = p.durations[0].months;
          }
        });
      }

      // As another fallback, if we already have 'subscriptions' state, initialize from that
      if (Object.keys(initialDurations).length === 0 && subscriptions.length > 0) {
        subscriptions.forEach((sub) => {
          if (sub.durations && sub.durations.length > 0) {
            initialDurations[sub._id] = sub.durations[0].months;
          }
        });
      }

      if (Object.keys(initialDurations).length > 0) {
        setSelectedDurations(initialDurations);
      }
    } catch (error) {
      console.error("Failed to fetch subscription data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle view button click
  const handleViewClick = (subscription: Subscription) => {
    setSelectedSubscription(subscription);
    // Set the first duration as selected by default
    if (subscription.durations && subscription.durations.length > 0) {
      setSelectedDurations((prev) => ({
        ...prev,
        [subscription._id]: subscription.durations[0].months,
      }));
    }
    setViewModalOpen(true);
  };

  // Handle edit button click
  const handleEditClick = (subscription: Subscription) => {
    setSelectedSubscription(subscription);
    setEditTitle(subscription.title);

    // Initialize durations from subscription or with a default if empty
    const initialDurations =
      subscription.durations?.length > 0
        ? [...subscription.durations]
        : [
            {
              _id: `temp-${Date.now()}`,
              months: 1,
              label: "1 Month",
              totalAmount: 0,
              monthlyEquivalent: 0,
            },
          ];

    setEditDurations(initialDurations);

    // Initialize descriptions
    const initialDescriptions =
      Array.isArray(subscription.descriptions) && subscription.descriptions.length > 0
        ? subscription.descriptions.slice()
        : [""];

    setEditDescriptions(initialDescriptions);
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
      return copy.length > 0 ? copy : [];
    });
  };

  const removeDescriptionAt = (index: number) => {
    setEditDescriptions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDescriptionChange = (index: number, value: string) => {
    setEditDescriptions((prev) => prev.map((d, i) => (i === index ? value : d)));
  };

  // Handle duration price changes
  const handleDurationPriceChange = (index: number, field: keyof SubscriptionDuration, value: string | number) => {
    const newDurations = [...editDurations];
    const newValue = typeof value === "string" ? parseFloat(value) || 0 : value;

    newDurations[index] = {
      ...newDurations[index],
      [field]: field === "months" || field === "totalAmount" ? newValue : value,
    } as SubscriptionDuration;

    // Recalculate monthly equivalent if total amount changes or months changes
    if (field === "totalAmount" || field === "months") {
      const months = newDurations[index].months;
      const total = newDurations[index].totalAmount;
      newDurations[index].monthlyEquivalent = months > 0 ? total / months : 0;

      // Update label if months change
      if (field === "months") {
        newDurations[index].label = `${months} Month${months !== 1 ? "s" : ""}`;
      }
    }

    setEditDurations(newDurations);
  };

  // Add a new duration option
  const addNewDuration = () => {
    const newDuration: SubscriptionDuration = {
      _id: `temp-${Date.now()}`,
      months: 1,
      label: "1 Month",
      totalAmount: 0,
      monthlyEquivalent: 0,
    };
    setEditDurations([...editDurations, newDuration]);
  };

  // Remove a duration option
  const removeDuration = (index: number) => {
    if (editDurations.length <= 1) return; // Keep at least one duration
    const newDurations = [...editDurations];
    newDurations.splice(index, 1);
    setEditDurations(newDurations);
  };

  // Save all changes to the backend
  const handleSaveSubscription = async () => {
    if (!selectedSubscription) return;

    try {
      setSaving(true);

      // Prepare the payload with all editable fields
      const payload = {
        title: editTitle.trim(),
        descriptions: editDescriptions.map((d) => d.trim()).filter((d) => d !== ""),
        durations: editDurations.map((duration) => ({
          ...duration,
          _id: duration._id && String(duration._id).startsWith("temp-") ? undefined : duration._id,
        })),
      };

      await axios.put(`/api/subscription?id=${selectedSubscription._id}`, payload);

      // Update local state to reflect all changes
      setSubscriptions((prev) =>
        prev.map((sub) =>
          sub._id === selectedSubscription._id
            ? {
                ...sub,
                title: payload.title,
                descriptions: payload.descriptions,
                durations: payload.durations.map((d) => ({
                  ...d,
                  _id: d._id || `temp-${Date.now()}`,
                })),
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
    return fee === 0 ? "FREE" : `₹${fee.toLocaleString()}`;
  };

  // Duration selection for view modal
  const handleDurationSelect = (planId: string, months: number) => {
    setSelectedDurations((prev) => ({
      ...prev,
      [planId]: months,
    }));
  };

  const getSelectedDuration = (planId: string) => {
    const selectedMonths = selectedDurations[planId];
    if (!selectedMonths) return null;

    const subscription = subscriptions.find((sub) => sub._id === planId);
    if (!subscription || !subscription.durations) return null;

    return subscription.durations.find((d) => d.months === selectedMonths) || null;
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
                activeTab === "overview" ? "bg-white text-blue-600 shadow-sm" : "text-gray-600 hover:text-gray-800"
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab("all")}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                activeTab === "all" ? "bg-white text-blue-600 shadow-sm" : "text-gray-600 hover:text-gray-800"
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
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <p className="font-medium text-gray-900">{subscription.title}</p>
                              {subscription.isPopular && (
                                <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                                  Popular
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-500">
                              {subscription.isFree ? "Free" : `₹${subscription.baseMonthlyFee.toLocaleString()}/month`}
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
                    <div key={t.transactionId} className="bg-white p-4 rounded-lg border border-gray-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{t.doctorName}</p>
                          <p className="text-sm text-gray-500">
                            {t.plan} -  ₹{t.amount}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${
                            t.status === "completed" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                          }`}
                        >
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
                        <span
                          className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${
                            transaction.plan === "Specialist Plan"
                              ? "bg-purple-100 text-purple-800"
                              : transaction.plan === "General Physcian"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {transaction.plan}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 flex items-center">
                        <FaCalendarAlt className="w-3 h-3 mr-2 text-gray-400" />
                        {new Date(transaction.dateSubscribed).toLocaleDateString()} - {new Date(transaction.dateToExpire).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900"> ₹{transaction.amount}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${
                            transaction.status === "completed" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                          }`}
                        >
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

      {/* View Modal */}
      {viewModalOpen && selectedSubscription && (
        <div className="fixed inset-0 backdrop-blur-md bg-white/30 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 relative">
            <button
              onClick={() => setViewModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <FiX className="w-6 h-6" />
            </button>
            <div className="p-8">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900">{selectedSubscription.title}</h3>
                <p className="text-4xl font-bold text-blue-600 mt-2">
                  {selectedSubscription.isFree ? "Free" : `₹${selectedSubscription.baseMonthlyFee.toLocaleString()}/month`}
                </p>
              </div>

              {/* Duration Options */}
              {!selectedSubscription.isFree && selectedSubscription.durations && selectedSubscription.durations.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Choose a plan:</h4>
                  <div className="flex gap-3">
                    {selectedSubscription.durations.map((duration) => {
                      const isSelected = selectedDurations[selectedSubscription._id] === duration.months;
                      return (
                        <div
                          key={duration._id}
                          onClick={() => handleDurationSelect(selectedSubscription._id, duration.months)}
                          className={`flex-1 border-2 rounded-lg p-3 cursor-pointer transition-all text-center ${
                            isSelected ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-blue-300"
                          }`}
                        >
                          <div className="font-semibold text-gray-900 text-sm">
                            {duration.months} {duration.months === 1 ? "Month" : "Months"}
                          </div>
                          <div className="text-lg font-bold text-gray-900 mt-1">
                            ₹{duration.totalAmount.toLocaleString()}
                          </div>
                          {duration.months > 1 && (
                            <div className="text-xs text-gray-500 mt-1">
                              ₹{duration.monthlyEquivalent.toLocaleString()}/month
                            </div>
                          )}
                          {isSelected && (
                            <div className="flex justify-center mt-2">
                              <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                                <FiCheckIcon className="w-3 h-3 text-white" />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Features List */}
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-gray-700">Features:</h4>
                <ul className="space-y-3">
                  {selectedSubscription.descriptions.map((desc, i) => (
                    <li key={i} className="flex items-start">
                      <FiCheckIcon className="text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                      <span className="text-gray-700 text-sm">{desc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button */}
              <div className="mt-8">
                <button
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                    selectedSubscription.isPopular
                      ? "bg-blue-600 hover:bg-blue-700 text-white"
                      : "bg-gray-100 hover:bg-gray-200 text-gray-800"
                  }`}
                >
                  {selectedSubscription.isFree ? "Get Started" : "Choose Plan"}
                </button>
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
              {/* Plan Title */}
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

              {/* Duration Pricing */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-gray-700">Duration & Pricing</h4>
                  <button
                    type="button"
                    onClick={addNewDuration}
                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    <FiPlus className="mr-1 h-3 w-3" /> Add Duration
                  </button>
                </div>

                {editDurations.map((duration, index) => (
                  <div key={duration._id} className="grid grid-cols-12 gap-3 items-end">
                    <div className="col-span-3">
                      <label className="block text-xs font-medium text-gray-500 mb-1">Months</label>
                      <input
                        type="number"
                        min="1"
                        value={duration.months}
                        onChange={(e) => handleDurationPriceChange(index, "months", e.target.value)}
                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm h-10"
                      />
                    </div>
                    <div className="col-span-6">
                      <label className="block text-xs font-medium text-gray-500 mb-1">Total Price (₹)</label>
                      <div className="flex rounded-md shadow-sm">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={duration.totalAmount}
                          onChange={(e) => handleDurationPriceChange(index, "totalAmount", e.target.value)}
                          className="block w-full min-w-0 rounded-none rounded-l-md border-gray-300 focus:border-blue-500 focus:ring-blue-500 sm:text-sm h-10"
                        />
                        <span className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-gray-500 text-sm">
                          ₹{duration.monthlyEquivalent ? duration.monthlyEquivalent.toFixed(2) : "0.00"}/month
                        </span>
                      </div>
                    </div>
                    <div className="col-span-3 flex items-end h-10">
                      <button
                        type="button"
                        onClick={() => removeDuration(index)}
                        disabled={editDurations.length <= 1}
                        className={`inline-flex items-center justify-center px-3 py-1.5 border text-xs font-medium rounded-md shadow-sm h-full w-full ${
                          editDurations.length <= 1
                            ? "border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed"
                            : "border-red-300 text-red-600 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                        }`}
                      >
                        <FiX className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Features Section */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-sm font-medium text-gray-700">Features</label>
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
                  disabled={saving || !editTitle.trim() || editDurations.some((d) => isNaN(Number(d.totalAmount)))}
                  className={`inline-flex justify-center px-6 py-2.5 text-sm font-medium text-white border border-transparent rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors ${
                    saving || !editTitle.trim() || editDurations.some((d) => isNaN(Number(d.totalAmount)))
                      ? "bg-blue-300 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {saving ? "Saving..." : "Save Changes"}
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
