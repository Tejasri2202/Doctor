"use client";

import React, { useState, useEffect, useRef } from "react";
import { useDoctorStore } from "@stores/doctorStore";
import { getDoctorReferral, updateReferralStatus } from "service/apiService";
import { pusherClient } from "@lib/pusher";

const ReferralsPage = () => {
  const [activeTab, setActiveTab] = useState<"sent" | "received">("sent");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [referrals, setReferrals] = useState<{
    sent: any[];
    received: any[];
  }>({ sent: [], received: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [unreadReferralsCount, setUnreadReferralsCount] = useState<number>(() => {
    const UNREAD_REFERRALS_KEY = 'unread_referrals_count';
    try {
      const stored = localStorage.getItem(UNREAD_REFERRALS_KEY);
      console.log('unread referals : ', stored);
      return stored ? parseInt(stored, 10) : 0;
    } catch {
      return 0;
    }
  });
  const doctor = useDoctorStore((state) => state.doctor);
  const UNREAD_REFERRALS_KEY = 'unread_referrals_count';

  const activeTabRef = useRef(activeTab);

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  const saveUnreadReferralsCount = (count: number) => {
    localStorage.setItem(UNREAD_REFERRALS_KEY, count.toString());
  };

  // const loadUnreadReferralsCount = (): number => {
  //   try {
  //     const stored = localStorage.getItem(UNREAD_REFERRALS_KEY);
  //     return stored ? parseInt(stored, 10) : 0;
  //   } catch {
  //     return 0;
  //   }
  // };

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

  // 1. Check if Pusher is connecting
  useEffect(() => {
    if (!doctor?.id) return;

    console.log('Subscribing to channel:', `doctor-${doctor.id}`);
    const channel = pusherClient.subscribe(`doctor-${doctor.id}`);

    // Add connection state logging
    channel.bind('pusher:subscription_succeeded', () => {
      console.log('Successfully subscribed to:', `doctor-${doctor.id}`);
    });

    channel.bind('pusher:subscription_error', (error: any) => {
      console.error('Subscription error:', error);
    });

    channel.bind("new-referral", (data: any) => {
      // console.log("New referral received:", data);
      // console.log("Current activeTab:", activeTabRef.current);
      // console.log("Current doctor ID:", doctor?.id);

      // Use ref instead of state variable
      if (activeTabRef.current !== "received") {
        console.log("Incrementing count...");
        setUnreadReferralsCount((prev) => {
          const newCount = prev + 1;
          saveUnreadReferralsCount(newCount);
          console.log('Saved to localStorage:', newCount);
          console.log('Previous count:', prev, '→ New count:', newCount);
          return newCount;
        });
      } else {
        console.log(" User is on received tab, not incrementing count");
      }
    });

    return () => {
      console.log('Unsubscribing from:', `doctor-${doctor.id}`);
      channel.unbind("new-referral");
      pusherClient.unsubscribe(`doctor-${doctor.id}`);
    };
  }, [doctor?.id]);

  useEffect(() => {
    if (activeTab === "received") {
      setUnreadReferralsCount(0);
      saveUnreadReferralsCount(0);
    }
  }, [activeTab]);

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

  const handleAcceptReferral = async (referralId: string) => {
    if (!doctor?.id) return;

    try {
      setUpdatingId(referralId);
      await updateReferralStatus(referralId, "accepted", doctor.id);

      // Update local state to reflect the change
      setReferrals((prev) => ({
        ...prev,
        received: prev.received.map((ref) =>
          ref.referral._id === referralId
            ? { ...ref, referral: { ...ref.referral, status: "accepted" } }
            : ref
        ),
      }));
    } catch (err: any) {
      console.error("Error accepting referral:", err);
      alert(err.message || "Failed to accept referral");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRejectReferral = async (referralId: string) => {
    if (!doctor?.id) return;

    try {
      setUpdatingId(referralId);
      await updateReferralStatus(referralId, "rejected", doctor.id);

      // Update local state to reflect the change
      setReferrals((prev) => ({
        ...prev,
        received: prev.received.map((ref) =>
          ref.referral._id === referralId
            ? { ...ref, referral: { ...ref.referral, status: "rejected" } }
            : ref
        ),
      }));
    } catch (err: any) {
      console.error("Error rejecting referral:", err);
      alert(err.message || "Failed to reject referral");
    } finally {
      setUpdatingId(null);
    }
  };

  const currentReferrals =
    activeTab === "sent" ? referrals.sent : referrals.received;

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
          className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === "sent"
            ? "border-blue-500 text-blue-600 bg-blue-50"
            : "border-transparent text-gray-400 hover:text-gray-600"
            }`}
        >
          Sent Referrals
        </button>
        <button
          onClick={() => setActiveTab("received")}
          className={`relative px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === "received"
            ? "border-blue-500 text-blue-600 bg-blue-50"
            : "border-transparent text-gray-400 hover:text-gray-600"
            }`}>
          Received Referrals
          {unreadReferralsCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full px-2 py-0.5 min-w-[18px] text-center">
              {unreadReferralsCount}
            </span>
          )}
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
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(referral.referral.createdAt).toLocaleString(
                      "en-US",
                      {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true,
                      }
                    )}
                  </p>
                </div>
              </div>

              {/* Status Display */}
              {referral.referral.status && (
                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-1">Status</p>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${referral.referral.status === "accepted"
                      ? "bg-green-100 text-green-800"
                      : referral.referral.status === "rejected"
                        ? "bg-red-100 text-red-800"
                        : "bg-yellow-100 text-yellow-800"
                      }`}
                  >
                    {referral.referral.status.charAt(0).toUpperCase() +
                      referral.referral.status.slice(1)}
                  </span>
                </div>
              )}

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
              {activeTab === "received" &&
                referral.referral.status === "pending" && (
                  <div className="flex gap-3 mt-4">
                    {doctor?.planType === "specialist" || doctor?.isSubscribed || (doctor as any)?.paymentStatus ? (
                      <>
                        <button
                          onClick={() =>
                            handleAcceptReferral(referral.referral._id)
                          }
                          disabled={updatingId === referral.referral._id}
                          className={`bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 ${updatingId === referral.referral._id
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                            }`}
                        >
                          {updatingId === referral.referral._id ? (
                            <div className="flex items-center">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Processing...
                            </div>
                          ) : (
                            "Accept"
                          )}
                        </button>

                        <button
                          onClick={() =>
                            handleRejectReferral(referral.referral._id)
                          }
                          disabled={updatingId === referral.referral._id}
                          className={`bg-transparent border-2 border-gray-300 text-gray-600 hover:border-red-400 hover:text-red-600 px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:shadow-md transform hover:-translate-y-0.5 ${updatingId === referral.referral._id
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                            }`}
                        >
                          {updatingId === referral.referral._id ? (
                            <div className="flex items-center">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400 mr-2"></div>
                              Processing...
                            </div>
                          ) : (
                            "Reject"
                          )}
                        </button>
                      </>
                    ) : (
                      <div className="w-full border border-dashed border-blue-400 bg-blue-50 text-blue-700 px-4 py-3 rounded-lg text-center shadow-sm">
                        <p className="text-sm font-medium">
                          Please{" "}
                          <a
                            href="/subscription"
                            className="text-blue-600 font-semibold hover:underline"
                          >
                            upgrade your subscription
                          </a>{" "}
                          to manage referrals.
                        </p>
                      </div>
                    )}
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
