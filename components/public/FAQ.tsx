"use client";

import { useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import Image from "next/image";

const faqs = [
  {
    question: "How do I refer a patient to another doctor?",
    answer:
      "You can refer a patient by selecting the 'Refer Patient' option on your dashboard, choosing the appropriate specialty, and selecting an available doctor.",
  },
  {
    question: "Can I track the status of a referral?",
    answer:
      "Yes, each referral includes a status tracker so you can see when it's accepted, scheduled, or completed by the receiving doctor.",
  },
  {
    question: "Do I need to upload patient records?",
    answer:
      "It's recommended. You can securely upload relevant medical records, reports, or notes during the referral process for continuity of care.",
  },
  {
    question: "Can I communicate with the doctor I referred to?",
    answer:
      "Yes, there's a built-in messaging system that lets you share updates, ask questions, or clarify details with the referred doctor.",
  },
  {
    question: "What if the referred doctor is unavailable?",
    answer:
      "If a doctor declines or is unavailable, you can choose an alternative from the suggestions list or waitlist the referral.",
  },
  {
    question: "Is there a way to view past referrals?",
    answer:
      "Absolutely. Your referral history is available in the 'My Referrals' section, where you can filter by date, status, or patient.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="bg-[#ebf5ff] relative py-10">
      {/* Top gradient */}
      <div className="absolute top-0 left-0 w-full h-4 bg-gradient-to-b from-white to-[#ebf5ff] pointer-events-none z-0" />

      <div className="px-4 sm:px-6 md:px-10 max-w-screen-2xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Image Section - reduced width with proper margins */}
          <div className="md:w-[40%] relative ml-4 md:ml-0">
            <div className="relative w-full max-w-2xl aspect-[4/3] min-h-[400px] md:min-h-[500px] lg:min-h-[550px]">
              <Image
                src="/img/faq.jpg"
                alt="Doctor illustration"
                fill
                className="object-contain"
              />
            </div>
          </div>

          {/* FAQ Section - increased width and moved closer to right edge */}
          <div className="flex-1 ml-2 md:ml-0 mr-0 md:mr-2">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              Frequently Asked Questions
            </h2>

            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <div key={index} className="bg-white p-5 rounded-lg shadow-sm">
                  <button
                    onClick={() => toggleFAQ(index)}
                    className="w-full flex justify-between items-start text-left gap-4"
                  >
                    <h3 className="text-lg font-semibold text-gray-800 flex-1 leading-snug">
                      {faq.question}
                    </h3>
                    <FiChevronDown
                      className={`w-5 h-5 text-gray-500 transition-transform duration-300 flex-shrink-0 mt-0.5 ${
                        openIndex === index ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {openIndex === index && (
                    <p className="mt-3 text-gray-700 leading-relaxed">
                      {faq.answer}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 w-full h-4 bg-gradient-to-t from-white to-[#ebf5ff] pointer-events-none z-0" />
    </section>
  );
}
