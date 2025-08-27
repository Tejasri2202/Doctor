"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { useDoctorStore } from "@stores/doctorStore";
import { getDoctorReferral } from "service/apiService";

const ReferralsPage = () => {
  const [activeTab, setActiveTab] = useState<"sent" | "received">("sent");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [referrals, setReferrals] = useState<{
    sent: any[];
    received: any[];
  }>({ sent: [], received: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const doctor = useDoctorStore((state) => state.doctor);

  // Fetch referrals data
  useEffect(() => {
    const fetchReferrals = async () => {
      if (!doctor?.id) return;

      try {
        setLoading(true);
        const response = await getDoctorReferral(doctor.id);
        setReferrals({
          sent: response.data.data.sentReferrals || [],
          received: response.data.data.receivedReferrals || [],
        });
      } catch (err) {
        console.error("Error fetching referrals:", err);
        setError("Failed to load referrals");
      } finally {
        setLoading(false);
      }
    };

    fetchReferrals();
  }, [doctor?.id]);

  // Close modal on ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedImage(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const currentReferrals =
    activeTab === "sent" ? referrals.sent : referrals.received;

  const handleAcceptReferral = async (referralId: string) => {
    try {
      // Implement your accept referral logic here
      console.log("Accepting referral:", referralId);
      // await axios.put(`/api/referrals/${referralId}/accept`);
    } catch (err) {
      console.error("Error accepting referral:", err);
    }
  };

  const handleRejectReferral = async (referralId: string) => {
    try {
      // Implement your reject referral logic here
      console.log("Rejecting referral:", referralId);
      // await axios.put(`/api/referrals/${referralId}/reject`);
    } catch (err) {
      console.error("Error rejecting referral:", err);
    }
  };

  if (loading) {
    return (
      <div className="p-4 bg-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading referrals...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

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
        {currentReferrals.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No {activeTab === "sent" ? "sent" : "received"} referrals found
          </div>
        ) : (
          currentReferrals.map((referral) => (
            <div
              key={referral.referral._id}
              className="bg-white rounded-lg shadow-md p-4"
            >
              {/* Doctor/Sender Info Row */}
              <div className="flex items-center gap-3 mb-4">
                <img
                  src={
                    activeTab === "sent"
                      ? referral.recipient?.image
                      : referral.sender?.image
                  }
                  alt={
                    activeTab === "sent"
                      ? referral.recipient?.name
                      : referral.sender?.name
                  }
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <h3 className="text-sm font-medium text-gray-900">
                    {activeTab === "sent"
                      ? referral.recipient?.name
                      : referral.sender?.name}
                  </h3>
                  <p className="text-xs text-gray-600">
                    {activeTab === "sent"
                      ? referral.recipient?.specialty
                      : referral.sender?.specialty}
                  </p>
                </div>
              </div>

              {/* Patient and Details Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Patient</p>
                  <p className="text-sm font-medium text-gray-900">
                    {referral.referral.patientFullName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Details</p>
                  <p className="text-sm text-gray-900">
                    {referral.referral.description}
                  </p>
                </div>
              </div>

              {/* Attachments Row */}
              {referral.referral.images?.length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 mb-2">Attachments</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {referral.referral.images.map(
                      (image: string, index: number) => (
                        <div
                          key={index}
                          className="relative group cursor-pointer overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-all duration-300"
                          onClick={() => setSelectedImage(image)}
                        >
                          <img
                            src={image}
                            alt={`Attachment ${index + 1}`}
                            className="w-full h-32 object-cover transition-all duration-300 group-hover:scale-110 group-hover:brightness-110"
                          />
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Accept/Reject Buttons for Received Referrals */}
              {activeTab === "received" && (
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => handleAcceptReferral(referral.referral._id)}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleRejectReferral(referral.referral._id)}
                    className="bg-transparent border-2 border-gray-300 text-gray-600 hover:border-red-400 hover:text-red-600 px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:shadow-md transform hover:-translate-y-0.5"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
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
    </div>
  );
};

export default ReferralsPage;
