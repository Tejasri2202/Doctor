"use client";

import {
  FaCheck,
  FaUserPlus,
  FaUsers,
  FaFileAlt,
  FaArrowRight,
  FaSpinner,
  FaExclamationTriangle,
  FaCalendarAlt,
} from "react-icons/fa";
import { useEffect, useState } from "react";
import { getSubscriptions } from "service/apiService";
import axios from "axios";
import { useDoctorStore } from "@stores/doctorStore";
import DoctorLoginModal from "@components/public/DoctorLoginModal";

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

// Razorpay utility functions
const loadRazorpay = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && (window as any).Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id?: string;
  handler: (response: any) => void;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color: string;
  };
  modal?: {
    ondismiss: () => void;
  };
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

const openRazorpay = (options: RazorpayOptions) => {
  const rzp = new (window as any).Razorpay(options);
  rzp.open();
};
export default function SubscriptionPage() {
  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [selectedDurations, setSelectedDurations] = useState<{
    [key: string]: number;
  }>({});
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "success" | "failed">("idle");

  const doctor = useDoctorStore((state) => state.doctor);

  useEffect(() => {
    const fetchSubscriptionPlans = async () => {
      try {
        setLoading(true);
        setError(null);
        const plans = await getSubscriptions();
        setSubscriptionPlans(plans);

        // Initialize selected durations for paid plans
        const initialDurations: { [key: string]: number } = {};
        plans.forEach((plan: SubscriptionPlan) => {
          if (!plan.isFree && plan.durations && plan.durations.length > 0) {
            // Default to the first duration option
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

  const handleSubscription = async (
    plan: SubscriptionPlan,
    durationMonths: number = 1
  ) => {
    if (plan.isFree) {
      return;
    }

    // Check if user is logged in
    if (!doctor || !doctor.id) {
      setSelectedPlan(plan);
      setShowLoginModal(true);
      return;
    }

    setSelectedPlan(plan);
    initiatePayment(plan, durationMonths);
  };

  const getSelectedDuration = (planId: string): SubscriptionDuration | null => {
    const plan = subscriptionPlans.find((p) => p._id === planId);
    if (!plan || !plan.durations || plan.durations.length === 0) return null;

    return (
      plan.durations.find((d) => d.months === selectedDurations[planId]) ||
      plan.durations[0]
    );
  };

  const calculateSavings = (
    plan: SubscriptionPlan,
    duration: SubscriptionDuration
  ) => {
    if (!plan.baseMonthlyFee) return 0;
    const standardPrice = plan.baseMonthlyFee * duration.months;
    return standardPrice - duration.totalAmount;
  };

  const initiatePayment = async (
    plan: SubscriptionPlan,
    durationMonths: number
  ) => {
    if (!plan || !doctor) return;

    setProcessingPayment(true);

    try {
      // Load Razorpay script if not already loaded
      const razorpayLoaded = await loadRazorpay();
      if (!razorpayLoaded) {
        throw new Error("Failed to load payment gateway");
      }

      const duration = plan.durations?.find((d) => d.months === durationMonths);
      if (!duration) {
        throw new Error("Selected duration not found");
      }

      const amount = duration.totalAmount;

      // Create order on server using axios
      const orderResponse = await axios.post("/api/create-order", {
        amount: amount,
        currency: "INR",
        doctorId: doctor.id,
      });

      const order = orderResponse.data;

      // Open Razorpay checkout
      openRazorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY!,
        amount: order.amount,
        currency: order.currency,
        name: "Dr Bridge",
        description: `Payment for ${plan.title} - ${duration.months} ${
          duration.months === 1 ? "Month" : "Months"
        }`,
        order_id: order.id,
        handler: async function (response: any) {
          try {
            // Verify payment with backend
            const verificationResponse = await axios.post(
              "/api/verify-payment",
              {
                orderId: order.id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                planId: plan._id,
                doctorId: doctor.id,
                receipt: order.receipt,
                amount: amount,
                currency: order.currency,
                durationMonths: duration.months,
                totalAmount: amount,
                monthlyEquivalent: duration.monthlyEquivalent,
              }
            );

            if (verificationResponse.data.success) {
              setPaymentStatus("success");
              setProcessingPayment(false);
              console.log("Payment verified successfully");
            } else {
              throw new Error("Payment verification failed");
            }
          } catch (error) {
            console.error("Payment verification error:", error);
            setPaymentStatus("failed");
            setProcessingPayment(false);
          }
        },
        prefill: {
          name: `${doctor.firstName} ${doctor.lastName}`,
          email: doctor.email,
          contact: doctor.phone,
        },
        theme: {
          color: "#4361EE",
        },
        modal: {
          ondismiss: function () {
            setProcessingPayment(false);
          },
        },
      });
    } catch (error) {
      console.error("Payment error:", error);
      setPaymentStatus("failed");
      setProcessingPayment(false);
    }
  };

  const handleLoginSuccess = () => {
    setShowLoginModal(false);
    if (selectedPlan) {
      const duration = selectedDurations[selectedPlan._id] || 1;
      initiatePayment(selectedPlan, duration);
    }
  };

  const DurationOption = ({
    planId,
    duration,
    isSubscribed = false,
  }: {
    planId: string;
    duration: SubscriptionDuration;
    isSubscribed?: boolean;
  }) => {
    const isSelected = selectedDurations[planId] === duration.months;

    return (
      <div
        className={`flex-1 border-2 rounded-lg p-2 cursor-pointer transition-all text-center relative overflow-hidden ${
          isSelected
            ? "border-blue-500 bg-blue-50"
            : "border-gray-200 hover:border-blue-300"
        } ${isSubscribed ? 'ring-2 ring-green-500' : ''}`}
        onClick={() =>
          setSelectedDurations((prev) => ({
            ...prev,
            [planId]: duration.months,
          }))
        }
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

    if (subscriptionPlans.length === 0) {
      return (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            No subscription plans available at the moment. Please check back
            later.
          </p>
        </div>
      );
    }

    return (
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {subscriptionPlans.map((plan) => {
          const isFree = plan.baseMonthlyFee === 0;
          const isPopular = plan.isPopular;
          const selectedDuration = getSelectedDuration(plan._id);
          // Check if this plan is the current user's subscription
          const isSubscribed = false; // You'll need to implement this check based on your auth state

          return (
            <div
              key={plan._id}
              className={`bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-300 relative ${
                isPopular 
                  ? 'ring-2 ring-blue-500 transform hover:scale-105' 
                  : 'border border-gray-200 hover:shadow-xl'
              }`}
            >
              {isPopular && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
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
                                isSubscribed={isSubscribed}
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
                                  ₹{selectedDuration?.totalAmount.toLocaleString()}
                                </span>
                                {selectedDuration && selectedDuration.months > 1 && (
                                  <span className="block text-xs text-gray-500">
                                    ₹{selectedDuration?.monthlyEquivalent.toLocaleString()}/month
                                  </span>
                                )}
                              </div>
                            </div>
                            {selectedDuration?.discount && selectedDuration.discount > 0 && (
                              <div className="text-xs text-green-600 font-medium text-center mt-2">
                                Save {selectedDuration.discount}% with this plan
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
                      <span className="text-gray-700 text-sm">{description}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto">
                  {isFree ? (
                    <button
                      onClick={() => handleSubscription(plan)}
                      className="w-full bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 py-3 px-6 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2"
                    >
                      <span>Get Started for Free</span>
                      <FaArrowRight className="w-3 h-3" />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleSubscription(plan, selectedDurations[plan._id])}
                      disabled={processingPayment || isSubscribed}
                      className={`w-full py-3 px-6 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2 ${
                        isSubscribed
                          ? 'bg-green-50 text-green-700 border border-green-200 cursor-not-allowed'
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                    >
                      {processingPayment ? (
                        <>
                          <FaSpinner className="animate-spin mr-2" />
                          Processing...
                        </>
                      ) : isSubscribed ? (
                        <>
                          <FaCheck className="w-4 h-4 mr-2" />
                          Current Plan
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
      {/* Login Modal */}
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
            grow your practice, connect with peers, and provide better patient
            care through our comprehensive platform.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="flex items-start space-x-3">
            <FaCheck className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
            <p className="text-gray-700 font-medium">
              Verified specialist only.
            </p>
          </div>
          <div className="flex items-start space-x-3">
            <FaCheck className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
            <p className="text-gray-700 font-medium">
              Secure & HIPAA compliant.
            </p>
          </div>
          <div className="flex items-start space-x-3">
            <FaCheck className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
            <p className="text-gray-700 font-medium">24/7 support.</p>
          </div>
        </div>

        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Everything You Need to Succeed
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Our specialist subscription provides you with all the tools and
            features necessary to build your reputation and expand your
            practice.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white rounded-lg p-8 shadow-lg text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <FaFileAlt className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              Personal Blog
            </h3>
            <p className="text-gray-600">
              Create and manage your professional blog to share insights and
              establish thought leadership.
            </p>
          </div>

          <div className="bg-white rounded-lg p-8 shadow-lg text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <FaUserPlus className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              Register as Specialist
            </h3>
            <p className="text-gray-600">
              Get verified as a medical specialist with enhanced profile
              visibility and credibility.
            </p>
          </div>

          <div className="bg-white rounded-lg p-8 shadow-lg text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <FaUsers className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              Get Referrals
            </h3>
            <p className="text-gray-600">
              Receive patient referrals from other doctors and expand your
              practice network.
            </p>
          </div>
        </div>

        {/* Pricing Cards Section with Loading/Error States */}
        {renderPricingCards()}

        <div className="bg-gray-100 rounded-lg p-12 mt-16">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold text-gray-900">
              Ready to Transform Your Practice?
            </h2>
          </div>

          <div className="text-center mb-12 max-w-3xl mx-auto">
            <p className="text-lg text-gray-700 leading-relaxed">
              Join thousands of specialists who have already elevated their
              practice with our comprehensive platform. Start your journey
              today.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="flex items-start space-x-3">
              <FaCheck className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
              <p className="text-gray-700 font-medium">Save up to 37%</p>
            </div>
            <div className="flex items-start space-x-3">
              <FaCheck className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
              <p className="text-gray-700 font-medium">Cancel anytime.</p>
            </div>
            <div className="flex items-start space-x-3">
              <FaCheck className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
              <p className="text-gray-700 font-medium">Instant activation.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}