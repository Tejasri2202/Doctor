"use client";

import React, { useState } from "react";
import {
  FaPaperPlane,
  FaEye,
  FaCheckDouble,
  FaCheck,
  FaClock,
} from "react-icons/fa";

type Message = {
  id: string;
  sender: string;
  receiver: string;
  content: string;
  status: "sent" | "delivered" | "read";
  date: string;
};

interface MessagesPanelProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
}

const MessagesPanel: React.FC<MessagesPanelProps> = ({
  messages,
  onSendMessage,
}) => {
  const [activeTab, setActiveTab] = useState<"all" | "send">("all");
  const [message, setMessage] = useState("");

  const handleSend = () => {
    if (message.trim() === "") return;
    onSendMessage(message);
    setMessage("");
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "read":
        return <FaCheckDouble className="text-green-500" />;
      case "delivered":
        return <FaCheckDouble className="text-blue-500" />;
      case "sent":
        return <FaCheck className="text-gray-400" />;
      default:
        return <FaClock className="text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "read":
        return "bg-green-50 text-green-700 border-green-200";
      case "delivered":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "sent":
        return "bg-gray-50 text-gray-700 border-gray-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Messages</h2>
        <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
              activeTab === "all"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            All Messages
          </button>
          <button
            onClick={() => setActiveTab("send")}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
              activeTab === "send"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            Send Message
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "all" && (
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr className="border-b border-gray-200">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Sender
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Receiver
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Message
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {messages.map((msg) => (
                  <tr
                    key={msg.id}
                    className="hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {msg.sender}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {msg.receiver}
                      </div>
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      <div className="text-sm text-gray-700 line-clamp-2">
                        {msg.content}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(
                            msg.status
                          )}`}
                        >
                          {getStatusIcon(msg.status)}
                          <span className="ml-1">
                            {msg.status.charAt(0).toUpperCase() +
                              msg.status.slice(1)}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{msg.date}</div>
                    </td>
                  </tr>
                ))}

                {messages.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center text-gray-400">
                        <FaEye className="w-12 h-12 mb-3 opacity-50" />
                        <p className="text-sm">No messages available</p>
                        <p className="text-xs mt-1">
                          Messages will appear here once sent
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "send" && (
        <div className="bg-gray-50 rounded-xl p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Broadcast Message
            </label>
            <textarea
              className="w-full border border-gray-300 p-4 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
              rows={4}
              placeholder="Type your message here..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">
              {message.length}/500 characters
            </span>
            <button
              onClick={handleSend}
              disabled={message.trim() === ""}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                message.trim() === ""
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
              }`}
            >
              <FaPaperPlane className="w-4 h-4" />
              Send Message
            </button>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">i</span>
                </div>
              </div>
              <div>
                <p className="text-sm text-blue-800 font-medium">Information</p>
                <p className="text-xs text-blue-700 mt-1">
                  This message will be sent to all recipients. Please ensure the
                  content is appropriate.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessagesPanel;
