"use client";

import {
  FaCheck,
  FaUserPlus,
  FaUsers,
  FaFileAlt,
  FaArrowRight,
  FaSpinner,
  FaExclamationTriangle,
} from "react-icons/fa";
import { useEffect, useState } from "react";
import { getSubscriptions } from "service/apiService";
import { useDoctorStore } from "@stores/doctorStore";
import DoctorLoginModal from "@components/public/DoctorLoginModal";
import { useSearchParams } from "next/navigation";

interface SubscriptionDuration {
  months: number;
  label: string;
  discount?: number;
  totalAmount: number;
  monthlyEquivalent: number;
}

interface SubscriptionPlan {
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

export default function SubscriptionPage() {
  const [subscriptionPlans, setSubscriptionPlans] = useState<
    SubscriptionPlan[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingPayment, setProcessingPayment] = useState<string | null>(
    null
  );
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(
    null
  );
  const [selectedDurations, setSelectedDurations] = useState<{
    [key: string]: number;
  }>({});
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<
    "idle" | "success" | "failed" | "cancelled"
  >("idle");

  const doctor = useDoctorStore((state) => state.doctor);

  // Handle payment status from return URL
  useEffect(() => {
    const checkPaymentStatusFromURL = async () => {
      const searchParams = new URLSearchParams(window.location.search);
      const orderId = searchParams.get("order_id");

      if (orderId) {
        try {
          const response = await fetch("/api/update-transaction", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId }),
          });

          const result = await response.json();

          if (result.status === "completed") {
            setPaymentStatus("success");
            alert("Payment completed successfully!");
          } else {
            setPaymentStatus("failed");
            alert("Payment failed. Please try again.");
          }

          // Clear URL parameters
          window.history.replaceState({}, "", window.location.pathname);
        } catch (error) {
          console.error("Payment verification failed:", error);
          setPaymentStatus("failed");
          alert("Payment verification failed.");
          window.history.replaceState({}, "", window.location.pathname);
        }
      }
    };

    // checkPaymentStatusFromURL();
  }, []);

  useEffect(() => {
    const fetchSubscriptionPlans = async () => {
      try {
        setLoading(true);
        setError(null);
        const plans = await getSubscriptions();
        setSubscriptionPlans(plans);

        const initialDurations: { [key: string]: number } = {};
        plans.forEach((plan: SubscriptionPlan) => {
          if (!plan.isFree && plan.durations && plan.durations.length > 0) {
            initialDurations[plan._id] = plan.durations[0].months;
          }
        });
        setSelectedDurations(initialDurations);
      } catch (err) {
        console.error("Error fetching subscription plans:", err);
        setError("Failed to load subscription plans. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchSubscriptionPlans();
  }, []);

  // Handle when doctor logs in
  useEffect(() => {
    if (doctor && selectedPlan && showLoginModal) {
      // Doctor just logged in, proceed with payment
      setShowLoginModal(false);
      const duration = selectedDurations[selectedPlan._id] || 1;
      initiateCashfreePayment(selectedPlan, duration);
    }
  }, [doctor, selectedPlan, showLoginModal]);

  useEffect(() => {
    if (paymentStatus === "success") {
      alert("Payment completed successfully!");
      setPaymentStatus("idle");
    } else if (paymentStatus === "failed") {
      alert("Payment failed. Please try again.");
      setPaymentStatus("idle");
    } else if (paymentStatus === "cancelled") {
      alert("Payment was cancelled.");
      setPaymentStatus("idle");
    }
  }, [paymentStatus]);

  const initiateCashfreePayment = async (
    plan: SubscriptionPlan,
    durationMonths: number
  ) => {
    if (!plan || !doctor) return;

    setProcessingPayment(plan._id);

    try {
      const duration = plan.durations?.find((d) => d.months === durationMonths);
      if (!duration) throw new Error("Selected duration not found");

      // Generate unique order ID
      const orderId = `order_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`;

      const response = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: duration.totalAmount,
          doctorId: doctor.id,
          planId: plan._id,
          durationMonths: duration.months,
          monthlyEquivalent: duration.monthlyEquivalent,
          customerName: `${doctor.firstName} ${doctor.lastName}`,
          customerEmail: doctor.email,
          customerPhone: doctor.phone,
          orderId: orderId, // Pass custom order ID
        }),
      });

      const data = await response.json();

      if (!data.payment_session_id) {
        throw new Error(data.error || "Payment failed");
      }

      // Dynamically import and use Cashfree library
      // @ts-ignore - module does not provide TypeScript declarations
      const cashfree = (await import("@cashfreepayments/cashfree-js")) as any;

      const cf = await cashfree.load({
        mode: process.env.NEXT_PUBLIC_CASHFREE_MODE || "production",
      });

      // Enhanced return URL with parameters
      const returnUrl = `${window.location.origin}/subscription?order_id=${orderId}`;

      cf.checkout({
        paymentSessionId: data.payment_session_id,
        returnUrl: returnUrl,

        // Keep callbacks as fallback
        // onSuccess: function (data: any) {
        //   console.log("Payment Success (Callback):", data);
        //   setPaymentStatus("success");
        //   setProcessingPayment(null);
        //   updateTransactionStatus(data.orderId || orderId, "completed");
        // },

        // onFailure: function (data: any) {
        //   console.log("Payment Failed (Callback):", data);
        //   setPaymentStatus("failed");
        //   setProcessingPayment(null);
        //   updateTransactionStatus(data.orderId || orderId, "failed");
        // },

        // onClose: function () {
        //   console.log("Checkout closed by user");
        //   if (processingPayment) {
        //     setPaymentStatus("cancelled");
        //     setProcessingPayment(null);
        //   }
        // },
      });
    } catch (error) {
      console.error("Payment error:", error);
      setPaymentStatus("failed");
      setProcessingPayment(null);
    }
  };

  const updateTransactionStatus = async (
    orderId: string,
    status: "completed" | "failed",
    message?: string
  ) => {
    try {
      const response = await fetch("/api/update-transaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          status,
          message,
          timestamp: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update transaction");
      }

      console.log(`Transaction ${orderId} updated to: ${status}`);
    } catch (error) {
      console.error("Failed to update transaction status:", error);
    }
  };

  const handleSubscription = async (
    plan: SubscriptionPlan,
    durationMonths: number = 1
  ) => {
    // For free plans, do nothing when clicked
    if (plan.isFree) {
      return;
    }

    if (!doctor || !doctor.id) {
      setSelectedPlan(plan);
      setShowLoginModal(true);
      return;
    }

    await initiateCashfreePayment(plan, durationMonths);
  };

  const getSelectedDuration = (planId: string): SubscriptionDuration | null => {
    const plan = subscriptionPlans.find((p) => p._id === planId);
    if (!plan?.durations?.length) return null;
    return (
      plan.durations.find((d) => d.months === selectedDurations[planId]) ||
      plan.durations[0]
    );
  };

  const DurationOption = ({
    planId,
    duration,
  }: {
    planId: string;
    duration: SubscriptionDuration;
  }) => {
    const isSelected = selectedDurations[planId] === duration.months;

    return (
      <div
        className={`flex-1 border-2 rounded-lg p-2 cursor-pointer transition-all text-center ${
          isSelected
            ? "border-blue-500 bg-blue-50"
            : "border-gray-200 hover:border-blue-300"
        }`}
        onClick={() =>
          setSelectedDurations((prev) => ({
            ...prev,
            [planId]: duration.months,
          }))
        }
      >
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
        {isSelected && (
          <div className="w-3 h-3 bg-blue-500 rounded-full flex items-center justify-center mx-auto mt-1">
            <FaCheck className="w-2 h-2 text-white" />
          </div>
        )}
      </div>
    );
  };

  const renderPricingCards = () => {
    if (loading) {
      return (
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="bg-white rounded-lg p-8 shadow-lg border border-gray-200 animate-pulse"
            >
              <div className="h-8 bg-gray-200 rounded mb-6"></div>
              <div className="h-12 bg-gray-200 rounded mb-4"></div>
              <div className="h-4 bg-gray-200 rounded mb-8"></div>
              <div className="space-y-4 mb-8">
                {[1, 2, 3, 4, 5].map((desc) => (
                  <div key={desc} className="flex items-center space-x-3">
                    <div className="w-5 h-5 bg-gray-200 rounded"></div>
                    <div className="h-4 bg-gray-200 rounded flex-1"></div>
                  </div>
                ))}
              </div>
              <div className="h-12 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center py-12 max-w-4xl mx-auto">
          <FaExclamationTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Unable to load plans
          </h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      );
    }

    return (
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {subscriptionPlans.map((plan) => {
          const isFree = plan.isFree;
          const selectedDuration = getSelectedDuration(plan._id);

          return (
            <div
              key={plan._id}
              className={`bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-300 relative ${
                plan.isPopular
                  ? "ring-2 ring-blue-500 transform hover:scale-105"
                  : "border border-gray-200 hover:shadow-xl"
              }`}
            >
              {plan.isPopular && (
                <div className="mt-4 absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <span className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-semibold shadow-md">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="p-8">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {plan.title}
                  </h3>

                  {isFree ? (
                    <div className="mb-4">
                      <span className="text-4xl font-bold text-green-600">
                        FREE
                      </span>
                      <p className="text-sm text-gray-500 mt-2">
                        No credit card required
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {plan.durations && plan.durations.length > 0 && (
                        <div className="space-y-4">
                          <div className="flex justify-center gap-2">
                            {plan.durations.map((duration) => (
                              <DurationOption
                                key={duration.months}
                                planId={plan._id}
                                duration={duration}
                              />
                            ))}
                          </div>

                          <div className="bg-blue-50 rounded-xl p-4">
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-sm font-medium text-gray-700">
                                {selectedDuration?.months}-Month Plan
                              </span>
                              <div className="text-right">
                                <span className="text-xl font-bold text-gray-900">
                                  ₹
                                  {selectedDuration?.totalAmount.toLocaleString()}
                                </span>
                                {selectedDuration &&
                                  selectedDuration.months > 1 && (
                                    <span className="block text-xs text-gray-500">
                                      ₹
                                      {selectedDuration?.monthlyEquivalent.toLocaleString()}
                                      /month
                                    </span>
                                  )}
                              </div>
                            </div>
                            {selectedDuration?.discount &&
                              selectedDuration.discount > 0 && (
                                <div className="text-xs text-green-600 font-medium text-center mt-2">
                                  Save {selectedDuration.discount}% with this
                                  plan
                                </div>
                              )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.descriptions?.map((description, descIndex) => (
                    <li key={descIndex} className="flex items-start space-x-3">
                      <FaCheck className="w-4 h-4 text-green-500 flex-shrink-0 mt-1" />
                      <span className="text-gray-700 text-sm">
                        {description}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto">
                  {isFree ? (
                    <button
                      onClick={() => handleSubscription(plan)}
                      className="w-full bg-green-50 text-green-700 border border-green-200 py-3 px-6 rounded-xl font-medium flex items-center justify-center space-x-2 cursor-not-allowed opacity-70"
                    >
                      <span>Get Started for Free</span>
                      <FaArrowRight className="w-3 h-3" />
                    </button>
                  ) : (
                    <button
                      onClick={() =>
                        handleSubscription(plan, selectedDurations[plan._id])
                      }
                      disabled={processingPayment === plan._id}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
                    >
                      {processingPayment === plan._id ? (
                        <>
                          <FaSpinner className="animate-spin mr-2" />
                          Processing...
                        </>
                      ) : (
                        `Subscribe for ₹${selectedDuration?.totalAmount.toLocaleString()}`
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-blue-50 py-12 px-4">
      <DoctorLoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />

      <div className="max-w-6xl mx-auto">
        <div className="flex justify-center mb-8">
          <span className="bg-blue-600 text-white px-6 py-2 rounded-full text-sm font-semibold uppercase tracking-wide">
            Specialist Subscription
          </span>
        </div>

        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Elevate Your Medical <span className="text-blue-600">PRACTICE</span>
          </h1>
        </div>

        <div className="text-center mb-12 max-w-4xl mx-auto">
          <p className="text-lg text-gray-700 leading-relaxed">
            Join our premium specialist network and unlock powerful tools to
            grow your practice.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {[
            "Verified specialist only",
            "Secure & HIPAA compliant",
            "24/7 support",
          ].map((feature, index) => (
            <div key={index} className="flex items-start space-x-3">
              <FaCheck className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
              <p className="text-gray-700 font-medium">{feature}</p>
            </div>
          ))}
        </div>

        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Everything You Need to Succeed
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {[
            {
              icon: FaFileAlt,
              title: "Personal Blog",
              desc: "Create and manage your professional blog",
            },
            {
              icon: FaUserPlus,
              title: "Register as Specialist",
              desc: "Get verified as a medical specialist",
            },
            {
              icon: FaUsers,
              title: "Get Referrals",
              desc: "Receive patient referrals from other doctors",
            },
          ].map((item, index) => (
            <div
              key={index}
              className="bg-white rounded-lg p-8 shadow-lg text-center"
            >
              <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <item.icon className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {item.title}
              </h3>
              <p className="text-gray-600">{item.desc}</p>
            </div>
          ))}
        </div>

        {renderPricingCards()}

        <div className="bg-gray-100 rounded-lg p-12 mt-16">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold text-gray-900">
              Ready to Transform Your Practice?
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {["Save up to 37%", "Cancel anytime", "Instant activation"].map(
              (feature, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <FaCheck className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                  <p className="text-gray-700 font-medium">{feature}</p>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
