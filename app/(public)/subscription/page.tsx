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

interface SubscriptionPlan {
  _id: string;
  title: string;
  fee: number;
  descriptions: string[];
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
                        ${plan.fee}
                      </span>
                      <span className="text-lg text-gray-600">/month</span>
                    </>
                  )}
                </div>
                <p className="text-sm text-gray-500">
                  {isFree
                    ? "No credit card required."
                    : "Billed monthly. Cancel anytime."}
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
                  <button className="w-full text-green-600 border border-green-600 bg-green-50/40 py-3 px-4 rounded-lg font-semibold hover:bg-green-100 transition-colors flex items-center justify-center space-x-2">
                    <span>Register for Free</span>
                    <FaArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <button className="w-full md:w-auto bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2">
                      <span className="whitespace-nowrap">
                        Start Your Subscription
                      </span>
                      <FaArrowRight className="w-4 h-4 hidden md:block" />
                    </button>
                    <p className="text-xs text-gray-500 text-center md:text-left">
                      30-day money back guarantee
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
              <p className="text-gray-700 font-medium">No setup fees.</p>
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
