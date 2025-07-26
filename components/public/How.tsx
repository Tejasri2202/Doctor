import React from "react";
import { FaSearch, FaChartLine, FaRegBell, FaRegFileAlt } from "react-icons/fa";

export default function HowItWorksSection() {
  const steps = [
    {
      icon: <FaSearch className="w-8 h-8 text-blue-600" />,
      title: "Search for Specialists",
      subtitle: "Browe our verifiednetwork of healthcare professionals",
    },
    {
      icon: <FaRegFileAlt className="w-8 h-8 text-blue-600" />,
      title: "Submit a Referral",
      subtitle: "Send your referral request directly to the specailist",
    },
    {
      icon: <FaRegBell className="w-8 h-8 text-blue-600" />,
      title: "Receive Confirmation",
      subtitle: "Get notified when your referral is recevied and processed",
    },
    {
      icon: <FaChartLine className="w-8 h-8 text-blue-600" />,
      title: "Track Progress",
      subtitle: "Monitor the statsus of your referral in real-time",
    },
  ];

  return (
    <section id="howitworks" className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            How It Works
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            A simple and efficient process for doctors to refer patients to
            trusted specialists. Connect with the right healthcare professionals
            in just a few easy steps.
          </p>
        </div>

        {/* Steps Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div
              key={index}
              className="bg-white rounded-xl p-8 text-center shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100"
            >
              {/* Icon */}
              <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                {step.icon}
              </div>

              {/* Title */}
              <h2 className="font-semibold text-gray-900 mb-3">{step.title}</h2>

              {/* Subtitle */}
              <p className="text-gray-600 text-sm leading-relaxed">
                {step.subtitle}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
