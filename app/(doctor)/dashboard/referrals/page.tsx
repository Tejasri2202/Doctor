"use client";

import React, { useState, useEffect } from "react";

const Page = () => {
  const [activeTab, setActiveTab] = useState("sent");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Close modal on ESC key
  useEffect(() => {
    const handleKeyDown = (e: any) => {
      if (e.key === "Escape") {
        setSelectedImage(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const sentReferrals = [
    {
      id: 1,
      doctor: {
        name: "Dr. Sarah Johnson",
        designation: "Cardiologist",
        avatar:
          "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&h=150&fit=crop&crop=face",
      },
      patient: "John Smith",
      details:
        "Patient experiencing chest pain and shortness of breath. Requires cardiac evaluation.",
      attachments: [
        "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=800&h=600&fit=crop",
      ],
    },
    {
      id: 2,
      doctor: {
        name: "Dr. Michael Chen",
        designation: "Neurologist",
        avatar:
          "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&h=150&fit=crop&crop=face",
      },
      patient: "Emma Wilson",
      details:
        "Recurring headaches and dizziness. Neurological consultation needed.",
      attachments: [
        "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=600&fit=crop",
      ],
    },
  ];

  const receivedReferrals = [
    {
      id: 3,
      doctor: {
        name: "Dr. Lisa Rodriguez",
        designation: "General Practitioner",
        avatar:
          "https://images.unsplash.com/photo-1594824502624-c60a0672bb7f?w=150&h=150&fit=crop&crop=face",
      },
      patient: "David Brown",
      details:
        "Patient with chronic back pain. Requires orthopedic assessment and treatment plan.",
      attachments: [
        "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=600&fit=crop",
      ],
    },
    {
      id: 4,
      doctor: {
        name: "Dr. James Parker",
        designation: "Pediatrician",
        avatar:
          "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=150&h=150&fit=crop&crop=face",
      },
      patient: "Sophie Martinez",
      details:
        "8-year-old with persistent cough and fever. Specialist consultation required.",
      attachments: [
        "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=600&fit=crop",
      ],
    },
  ];

  const currentReferrals =
    activeTab === "sent" ? sentReferrals : receivedReferrals;

  return (
    <div className="p-4 bg-white min-h-screen">
      <h1 className="text-xl font-bold text-gray-900 mb-4">Referrals</h1>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-4">
        <button
          onClick={() => setActiveTab("sent")}
          className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "sent"
              ? "border-blue-500 text-blue-600 bg-blue-50"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          Sent Referrals
        </button>
        <button
          onClick={() => setActiveTab("received")}
          className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "received"
              ? "border-blue-500 text-blue-600 bg-blue-50"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          Received Referrals
        </button>
      </div>

      {/* Referrals List */}
      <div className="space-y-4">
        {currentReferrals.map((referral) => (
          <div key={referral.id} className="bg-white rounded-lg shadow-md p-4">
            {/* Doctor Info Row */}
            <div className="flex items-center gap-3 mb-4">
              <img
                src={referral.doctor.avatar}
                alt={referral.doctor.name}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div>
                <h3 className="text-sm font-medium text-gray-900">
                  {referral.doctor.name}
                </h3>
                <p className="text-xs text-gray-600">
                  {referral.doctor.designation}
                </p>
              </div>
            </div>

            {/* Patient and Details Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">Patient</p>
                <p className="text-sm font-medium text-gray-900">
                  {referral.patient}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Details</p>
                <p className="text-sm text-gray-900">{referral.details}</p>
              </div>
            </div>

            {/* Attachments Row */}
            <div>
              <p className="text-xs text-gray-500 mb-2">Attachments</p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {referral.attachments.map((attachment, index) => (
                  <div
                    key={index}
                    className="relative group cursor-pointer overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-all duration-300"
                    onClick={() => setSelectedImage(attachment)}
                  >
                    <img
                      src={attachment}
                      alt={`Attachment ${index + 1}`}
                      className="w-full h-32 object-cover transition-all duration-300 group-hover:scale-110 group-hover:brightness-110"
                    />
                  </div>
                ))}
              </div>

              {/* Accept/Reject Buttons for Received Referrals */}
              {activeTab === "received" && (
                <div className="flex gap-3 mt-4">
                  <button className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                    Accept
                  </button>
                  <button className="bg-transparent border-2 border-gray-300 text-gray-600 hover:border-red-400 hover:text-red-600 px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:shadow-md transform hover:-translate-y-0.5">
                    Reject
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn"
          onClick={() => setSelectedImage(null)}
        >
          <img
            src={selectedImage}
            alt="Enlarged"
            className="max-w-4xl max-h-[90vh] rounded-lg shadow-lg transform scale-95 animate-zoomIn"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes zoomIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
        .animate-zoomIn {
          animation: zoomIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Page;
