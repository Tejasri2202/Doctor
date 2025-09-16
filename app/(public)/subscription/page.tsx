"use client";

import {
  FaCheck,
  FaUserPlus,
  FaUsers,
  FaFileAlt,
  FaArrowRight,
  FaSpinner,
  FaExclamationTriangle,
  FaTimes,
  FaCalendarAlt,
} from "react-icons/fa";
import { useEffect, useState } from "react";
import { getSubscriptions } from "service/apiService";
import axios from "axios";
import { useDoctorStore } from "@stores/doctorStore";
import DoctorLoginModal from "@components/public/DoctorLoginModal";

interface SubscriptionPlan {
  _id: string;
  title: string;
  fee: number;
  descriptions: string[];
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface SubscriptionDuration {
  months: number;
  label: string;
  discount?: number;
  totalAmount: number;
  monthlyEquivalent: number;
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
  const [subscriptionPlans, setSubscriptionPlans] = useState<
    SubscriptionPlan[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(
    null
  );
  const [selectedDuration, setSelectedDuration] = useState<number>(1); // Default to 1 month
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<
    "idle" | "success" | "failed"
  >("idle");

  const doctor = useDoctorStore((state) => state.doctor);

  // Subscription duration options
  const subscriptionDurations: SubscriptionDuration[] = [
    {
      months: 1,
      label: "1 Month",
      totalAmount: 2000,
      monthlyEquivalent: 2000,
    },
    {
      months: 6,
      label: "6 Months",
      discount: 17,
      totalAmount: 10000,
      monthlyEquivalent: 1667,
    },
    {
      months: 12,
      label: "12 Months",
      discount: 37,
      totalAmount: 15000,
      monthlyEquivalent: 1250,
    },
  ];

  useEffect(() => {
    const fetchSubscriptionPlans = async () => {
      try {
        setLoading(true);
        setError(null);
        const plans = await getSubscriptions();
        setSubscriptionPlans(plans);
      } catch (err) {
        console.error("Error fetching subscription plans:", err);
        setError("Failed to load subscription plans. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchSubscriptionPlans();
  }, []);

  const handleSubscription = async (plan: SubscriptionPlan) => {
    if (plan.fee === 0) {
      // Handle free plan registration
      // You can redirect to registration page or show a form
      return;
    }

    // Check if user is logged in
    if (!doctor || !doctor.id) {
      setSelectedPlan(plan);
      setShowLoginModal(true);
      return;
    }

    setSelectedPlan(plan);
    setShowPaymentModal(true);
    setPaymentStatus("idle");
  };

  const getSelectedDuration = () => {
    return (
      subscriptionDurations.find((d) => d.months === selectedDuration) ||
      subscriptionDurations[0]
    );
  };

  const calculateSavings = (duration: SubscriptionDuration) => {
    const standardPrice = 2000 * duration.months;
    return standardPrice - duration.totalAmount;
  };

  const initiatePayment = async () => {
    if (!selectedPlan || !doctor) return;

    setProcessingPayment(true);

    try {
      // Load Razorpay script if not already loaded
      const razorpayLoaded = await loadRazorpay();
      if (!razorpayLoaded) {
        throw new Error("Failed to load payment gateway");
      }

      const duration = getSelectedDuration();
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
        description: `Payment for ${selectedPlan.title} - ${duration.label}`,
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
                planId: selectedPlan._id,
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
            setShowPaymentModal(false);
          },
        },
      });
    } catch (error) {
      console.error("Payment error:", error);
      setPaymentStatus("failed");
      setProcessingPayment(false);
    }
  };

  const closeModal = () => {
    setShowPaymentModal(false);
    setProcessingPayment(false);
    setPaymentStatus("idle");
    setSelectedDuration(1); // Reset to default
  };

  const handleLoginSuccess = () => {
    setShowLoginModal(false);
    if (selectedPlan) {
      setShowPaymentModal(true);
    }
  };

  const DurationOption = ({ duration }: { duration: SubscriptionDuration }) => {
    const isSelected = selectedDuration === duration.months;
    const savings = calculateSavings(duration);

    return (
      <div
        className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
          isSelected
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 hover:border-blue-300"
        }`}
        onClick={() => setSelectedDuration(duration.months)}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="font-semibold text-gray-900">{duration.label}</span>
          {isSelected && (
            <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
              <FaCheck className="w-3 h-3 text-white" />
            </div>
          )}
        </div>

        <div className="flex items-baseline mb-1">
          <span className="text-2xl font-bold text-gray-900">
            ₹{duration.totalAmount.toLocaleString()}
          </span>
          {duration.months > 1 && (
            <span className="text-sm text-gray-500 ml-2">
              ₹{duration.monthlyEquivalent.toLocaleString()}/mo
            </span>
          )}
        </div>

        {duration.discount && (
          <div className="flex items-center text-sm text-green-600">
            <span>Save {duration.discount}%</span>
            {savings > 0 && (
              <span className="ml-2">(₹{savings.toLocaleString()})</span>
            )}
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
        {subscriptionPlans.map((plan, index) => {
          const isFree = plan.fee === 0;
          const isSpecialist = plan.title === "Specialist Plan";

          return (
            <div
              key={plan._id}
              className={`bg-white rounded-lg p-8 shadow-lg ${
                isSpecialist
                  ? "border-2 border-blue-500 relative"
                  : "border border-gray-200"
              } flex flex-col`}
            >
              {isSpecialist && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <span className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  {plan.title}
                </h3>
                <div className="mb-2">
                  {isFree ? (
                    <span className="text-4xl font-bold text-green-600">
                      FREE
                    </span>
                  ) : (
                    <>
                      <span className="text-4xl font-bold text-blue-600">
                        ₹{plan.fee}
                      </span>
                      <span className="text-lg text-gray-600">/month</span>
                    </>
                  )}
                </div>
                <p className="text-sm text-gray-500">
                  {isFree
                    ? "No credit card required."
                    : "Choose duration for better savings."}
                </p>
              </div>

              <ul className="space-y-4 mb-8">
                {plan.descriptions?.map((description, descIndex) => (
                  <li key={descIndex} className="flex items-center space-x-3">
                    <FaCheck className="w-5 h-5 text-green-500" />
                    <span className="text-gray-700">{description}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto">
                {isFree ? (
                  <button
                    onClick={() => handleSubscription(plan)}
                    className="w-full text-green-600 border border-green-600 bg-green-50/40 py-3 px-4 rounded-lg font-semibold hover:bg-green-100 transition-colors flex items-center justify-center space-x-2"
                  >
                    <span>Register for Free</span>
                    <FaArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <button
                      onClick={() => handleSubscription(plan)}
                      className="w-full md:w-auto bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                    >
                      <span className="whitespace-nowrap">Choose Plan</span>
                      <FaArrowRight className="w-4 h-4 hidden md:block" />
                    </button>
                    <p className="text-xs text-gray-500 text-center md:text-left">
                      Save up to 37% with longer plans
                    </p>
                  </div>
                )}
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

      {/* Payment Modal */}
      {showPaymentModal && selectedPlan && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 relative">
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
            >
              <FaTimes className="w-5 h-5" />
            </button>

            {paymentStatus === "idle" && (
              <>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Choose Subscription Duration
                </h3>
                <p className="text-gray-600 mb-4 text-sm">
                  Select your preferred duration for the{" "}
                  <strong>{selectedPlan.title}</strong> plan.
                </p>

                {/* Compact horizontal duration options */}
                <div className="flex flex-row gap-2 mb-6">
                  {subscriptionDurations.map((duration) => {
                    const isSelected = selectedDuration === duration.months;

                    return (
                      <div
                        key={duration.months}
                        className={`flex-1 border-2 rounded-lg p-2 cursor-pointer transition-all text-center ${
                          isSelected
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-blue-300"
                        }`}
                        onClick={() => setSelectedDuration(duration.months)}
                      >
                        <div className="font-semibold text-gray-900 text-sm mb-1">
                          {duration.months}{" "}
                          {duration.months === 1 ? "Mo" : "Mos"}
                        </div>
                        <div className="text-xs font-bold text-gray-900">
                          ₹{duration.totalAmount.toLocaleString()}
                        </div>
                        {duration.months > 1 && (
                          <div className="text-[10px] text-gray-500 mt-1">
                            ₹{duration.monthlyEquivalent.toLocaleString()}/mo
                          </div>
                        )}
                        {isSelected && (
                          <div className="w-3 h-3 bg-blue-500 rounded-full flex items-center justify-center mx-auto mt-1">
                            <FaCheck className="w-2 h-2 text-white" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Selected plan summary */}
                <div className="bg-blue-50 rounded-lg p-3 mb-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <FaCalendarAlt className="w-4 h-4 text-blue-600 mr-2" />
                      <span className="font-medium text-sm">
                        {getSelectedDuration().months}-Month Plan
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-900">
                        ₹{getSelectedDuration().totalAmount.toLocaleString()}
                      </div>
                      {getSelectedDuration().months > 1 && (
                        <div className="text-xs text-gray-600">
                          ₹
                          {getSelectedDuration().monthlyEquivalent.toLocaleString()}
                          /mo
                        </div>
                      )}
                    </div>
                  </div>
                  {getSelectedDuration().discount && (
                    <div className="text-xs text-green-600 mt-1 text-center">
                      You save {getSelectedDuration().discount}% with this plan
                    </div>
                  )}
                </div>

                <div className="bg-gray-50 p-3 rounded-lg mb-4">
                  <h4 className="font-semibold text-gray-900 mb-2 text-sm">
                    Plan Includes:
                  </h4>
                  <ul className="space-y-1">
                    {selectedPlan.descriptions.map((desc, index) => (
                      <li key={index} className="flex items-start">
                        <FaCheck className="w-3 h-3 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                        <span className="text-gray-700 text-xs">{desc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={initiatePayment}
                  disabled={processingPayment}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center text-sm"
                >
                  {processingPayment ? (
                    <>
                      <FaSpinner className="animate-spin mr-2" />
                      Processing...
                    </>
                  ) : (
                    `Pay ₹${getSelectedDuration().totalAmount.toLocaleString()}`
                  )}
                </button>
              </>
            )}

            {paymentStatus === "success" && (
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FaCheck className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Payment Successful!
                </h3>
                <p className="text-gray-600 mb-6">
                  Your {getSelectedDuration().label.toLowerCase()} subscription
                  to {selectedPlan.title} has been activated.
                </p>
                <button
                  onClick={closeModal}
                  className="bg-blue-600 text-white py-2 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Continue
                </button>
              </div>
            )}

            {paymentStatus === "failed" && (
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FaExclamationTriangle className="w-8 h-8 text-red-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Payment Failed
                </h3>
                <p className="text-gray-600 mb-6">
                  There was an issue processing your payment. Please try again.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={closeModal}
                    className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={initiatePayment}
                    className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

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
