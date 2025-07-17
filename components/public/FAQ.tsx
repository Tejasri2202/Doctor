"use client";

import { useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import Image from "next/image";

const faqs = [
  {
    question: "How do I book an appointment?",
    answer:
      "You can book appointments directly through our portal after creating an account. Simply find your preferred doctor and select an available time slot.",
  },
  {
    question: "Do you accept insurance?",
    answer:
      "Most of our doctors accept major insurance providers. Check individual doctor profiles for specific insurance information.",
  },
  {
    question: "Can I get a same-day appointment?",
    answer:
      "Many doctors offer same-day appointments for urgent cases. Availability is shown in real-time when you search for doctors.",
  },
  {
    question: "What should I bring to my appointment?",
    answer:
      "Bring a valid ID, insurance details if applicable, and any prior medical reports or prescriptions.",
  },
  {
    question: "Is there a cancellation policy?",
    answer:
      "Yes, cancellations made 24 hours in advance are free. Late cancellations may incur a small fee.",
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
        <div className="flex flex-col md:flex-row gap-10">
          {/* Image Section - slightly pushed right */}
          <div className="md:w-1/2 relative h-64 md:h-auto min-h-[300px] -ml-14 md:-ml-20">
            <Image
              src="/img/doctor-image.png"
              alt="Doctor illustration"
              fill
              className="object-contain"
            />
          </div>

          {/* FAQ Section - slightly pushed right */}
          <div className="md:w-1/2 ml-4 md:ml-8 lg:ml-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              Frequently Asked Questions
            </h2>

            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <div key={index} className="bg-white p-5 rounded-lg shadow-sm">
                  <button
                    onClick={() => toggleFAQ(index)}
                    className="w-full flex justify-between items-center text-left"
                  >
                    <h3 className="text-lg font-semibold text-gray-800">
                      {faq.question}
                    </h3>
                    <FiChevronDown
                      className={`w-5 h-5 text-gray-500 transition-transform duration-300 ${
                        openIndex === index ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {openIndex === index && (
                    <p className="mt-3 text-gray-700">{faq.answer}</p>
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
