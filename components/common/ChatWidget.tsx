"use client";
import React, { useState } from "react";
import { FiX, FiMessageSquare } from "react-icons/fi";
import ChatScreen from "./ChatScreen";
import { useDoctorStore } from "@stores/doctorStore";
import { useChatWidgetStore } from "@stores/chatWidgetStore"; // Add this import
import DoctorLoginModal from "@components/public/DoctorLoginModal";

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const doctor = useDoctorStore((state) => state.doctor);
  const isWidgetVisible = useChatWidgetStore((state) => state.isWidgetVisible); // Add this

  const handleOpenChat = () => {
    if (doctor) {
      setIsOpen(true);
    } else {
      setShowLoginModal(true);
    }
  };

  // Don't render the widget if it's not visible
  if (!isWidgetVisible) {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen ? (
        <button
          onClick={handleOpenChat}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-5 rounded-full shadow-lg transition-all hover:shadow-xl"
        >
          <FiMessageSquare className="text-lg" />
          {/* Show text only on medium+ screens */}
          <span className="hidden sm:inline">Send Message</span>
        </button>
      ) : (
        <div className="w-[360px] h-[580px] bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col animate-fade-in">
          <div className="flex justify-between items-center bg-blue-600 text-white p-4">
            <h3 className="font-semibold text-lg">Doctor Chat</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-full hover:bg-blue-700 transition-colors"
            >
              <FiX className="text-xl" />
            </button>
          </div>
          <ChatScreen />
        </div>
      )}
      <DoctorLoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />
    </div>
  );
};

export default ChatWidget;
