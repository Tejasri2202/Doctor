"use client";
import React, { useEffect, useState } from "react";
import { FiX, FiMessageSquare, FiArrowLeft } from "react-icons/fi";
import ChatScreen from "./ChatScreen";
import { useDoctorStore } from "@stores/doctorStore";
import { useChatWidgetStore } from "@stores/chatWidgetStore";
import DoctorLoginModal from "@components/public/DoctorLoginModal";
import { useRouter } from "next/navigation";
import UpgradeModal from "./UpgradeModal";

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false); // ✅ new state
  const [currentView, setCurrentView] = useState<"main" | "chat">("main");
  const [selectedContactData, setSelectedContactData] = useState<any>(null);
  const doctor = useDoctorStore((state) => state.doctor);
  const isWidgetVisible = useChatWidgetStore((state) => state.isWidgetVisible);
  const router = useRouter();


  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, [])

  const handleOpenChat = () => {

    if (!doctor) {
      setShowLoginModal(true);
      return;
    }

    // Specialist subscription check (applies everywhere)
    if (doctor.planType === "specialist" && !doctor.isSubscribed) {
      setShowUpgradeModal(true);
      return;
    }

    // Mobile → full page
    if (isMobile) {
      console.log("mobile → redirecting to full chat");
      router.push("/dashboard/chat");
      return;
    }

    clearAllUnreadCounts();

    // Tablet / Desktop → widget
    setIsOpen(true);
    setCurrentView("main");

  };

  const clearAllUnreadCounts = () => {
    localStorage.removeItem("chat_unread_counts");
  };


  const handleCloseWidget = () => {
    setIsOpen(false);
    setCurrentView("main");
    setSelectedContactData(null);
  };

  const handleContactSelect = (contactData: any) => {
    setSelectedContactData(contactData);
    setCurrentView("chat");
  };

  const handleBackToMain = () => {
    setCurrentView("main");
    setSelectedContactData(null);
  };

  if (!isWidgetVisible) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen ? (
        <button
          onClick={handleOpenChat}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-5 rounded-full shadow-lg transition-all hover:shadow-xl"
        >
          <FiMessageSquare className="text-lg" />
          <span className="hidden sm:inline">Send Message</span>
        </button>
      ) : (
        <div className="w-[360px] h-[580px] bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col animate-fade-in">
          <div className="flex justify-between items-center bg-blue-600 text-white p-4 relative z-10">
            <div className="flex items-center gap-2">
              {currentView === "chat" && (
                <button
                  onClick={handleBackToMain}
                  className="p-1 rounded-full hover:bg-blue-700 transition-colors mr-2"
                >
                  <FiArrowLeft className="text-lg" />
                </button>
              )}
              <h3 className="font-semibold text-lg">
                {currentView === "chat" && selectedContactData
                  ? selectedContactData.name
                  : "Doctor Chat"}
              </h3>
            </div>
            <button
              onClick={handleCloseWidget}
              className="p-1 rounded-full hover:bg-blue-700 transition-colors"
            >
              <FiX className="text-xl" />
            </button>
          </div>
          <div className="flex-1 overflow-hidden">
            <ChatScreen
              onContactSelect={handleContactSelect}
              currentView={currentView}
              selectedContactData={selectedContactData}
            />
          </div>
        </div>
      )}

      {/* Existing Modals */}
      {showLoginModal && (
        <DoctorLoginModal
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
        />
      )}

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
      />
    </div>
  );
};

export default ChatWidget;
