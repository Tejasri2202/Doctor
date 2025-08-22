import {
  FaCheck,
  FaUser,
  FaUserPlus,
  FaUsers,
  FaFileAlt,
  FaArrowRight,
} from "react-icons/fa";

export default function SubscriptionPage() {
  return (
    <div className="min-h-screen bg-blue-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Specialist Subscription Badge */}
        <div className="flex justify-center mb-8">
          <span className="bg-blue-600 text-white px-6 py-2 rounded-full text-sm font-semibold uppercase tracking-wide">
            Specialist Subscription
          </span>
        </div>

        {/* Main Heading */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Elevate Your Medical <span className="text-blue-600">PRACTICE</span>
          </h1>
        </div>

        {/* Description Text */}
        <div className="text-center mb-12 max-w-4xl mx-auto">
          <p className="text-lg text-gray-700 leading-relaxed">
            Join our premium specialist network and unlock powerful tools to
            grow your practice, connect with peers, and provide better patient
            care through our comprehensive platform.
          </p>
        </div>

        {/* Three Benefits with Green Ticks */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="flex items-start space-x-3">
            <FaCheck className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
            <p className="text-gray-700 font-medium">
              Verfied specialist only.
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

        {/* Section Heading and Text */}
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

        {/* Three Feature Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {/* Personal Blog Card */}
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

          {/* Register as Specialist Card */}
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

          {/* Get Referrals Card */}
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

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Free Plan */}
          <div className="bg-white rounded-lg p-8 shadow-lg border border-gray-200 flex flex-col">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                General Physician
              </h3>
              <div className="mb-2">
                <span className="text-4xl font-bold text-green-600">FREE</span>
              </div>
              <p className="text-sm text-gray-500">No credit card required.</p>
            </div>
            <ul className="space-y-4 mb-8">
              <li className="flex items-center space-x-3">
                <FaCheck className="w-5 h-5 text-green-500" />
                <span className="text-gray-700">
                  Create professional profile
                </span>
              </li>
              <li className="flex items-center space-x-3">
                <FaCheck className="w-5 h-5 text-green-500" />
                <span className="text-gray-700">Connect with patients</span>
              </li>
              <li className="flex items-center space-x-3">
                <FaCheck className="w-5 h-5 text-green-500" />
                <span className="text-gray-700">Basic referral system</span>
              </li>
              <li className="flex items-center space-x-3">
                <FaCheck className="w-5 h-5 text-green-500" />
                <span className="text-gray-700">Standard Support</span>
              </li>
              <li className="flex items-center space-x-3">
                <FaCheck className="w-5 h-5 text-green-500" />
                <span className="text-gray-700">Community access</span>
              </li>
            </ul>
            {/* Button at bottom */}
            <div className="mt-auto">
              <button className="w-full text-green-600 border border-green-600 bg-green-50/40 py-3 px-4 rounded-lg font-semibold hover:bg-green-100 transition-colors flex items-center justify-center space-x-2">
                <span>Register for Free</span>
                <FaArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Specialist Plan */}
          <div className="bg-white rounded-lg p-8 shadow-lg border-2 border-blue-500 relative flex flex-col">
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <span className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                Most Popular
              </span>
            </div>
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Specialist Plan
              </h3>
              <div className="mb-2">
                <span className="text-4xl font-bold text-blue-600">$199</span>
                <span className="text-lg text-gray-600">/month</span>
              </div>
              <p className="text-sm text-gray-500">
                Billed monthly. Cancel anytime.
              </p>
            </div>
            <ul className="space-y-4 mb-8">
              <li className="flex items-center space-x-3">
                <FaCheck className="w-5 h-5 text-green-500" />
                <span className="text-gray-700">
                  Create and manage personal blog
                </span>
              </li>
              <li className="flex items-center space-x-3">
                <FaCheck className="w-5 h-5 text-green-500" />
                <span className="text-gray-700">
                  Advanced analytics dashboard
                </span>
              </li>
              <li className="flex items-center space-x-3">
                <FaCheck className="w-5 h-5 text-green-500" />
                <span className="text-gray-700">Receive patient referrals</span>
              </li>
              <li className="flex items-center space-x-3">
                <FaCheck className="w-5 h-5 text-green-500" />
                <span className="text-gray-700">
                  Verified Specialist Registration
                </span>
              </li>
              <li className="flex items-center space-x-3">
                <FaCheck className="w-5 h-5 text-green-500" />
                <span className="text-gray-700">
                  Enhanced profile visibility
                </span>
              </li>
              <li className="flex items-center space-x-3">
                <FaCheck className="w-5 h-5 text-green-500" />
                <span className="text-gray-700">24/7 dedicated support</span>
              </li>
            </ul>
            {/* Button at bottom */}
            <div className="mt-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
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
          </div>
        </div>

        {/* Additional Information Section */}
        <div className="bg-gray-100 rounded-lg p-12 mt-16">
          {/* Heading */}
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold text-gray-900">
              Ready to Transform Your Practice?
            </h2>
          </div>

          {/* Description */}
          <div className="text-center mb-12 max-w-3xl mx-auto">
            <p className="text-lg text-gray-700 leading-relaxed">
              Join thousands of specialists who have already elevated their
              practice with our comprehensive platform.Start your journey today.
            </p>
          </div>

          {/* Three Benefits with Green Ticks */}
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
