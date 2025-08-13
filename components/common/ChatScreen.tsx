"use client";
import React, { useState } from "react";
import {
  FiSearch,
  FiSend,
  FiSmile,
  FiPaperclip,
  FiMessageSquare,
} from "react-icons/fi";
import { IoCheckmarkDone } from "react-icons/io5";

interface Contact {
  id: number;
  name: string;
  specialty: string;
  lastMessage: string;
  time: string;
  avatar: string;
  online: boolean;
  unread: number;
}

interface Message {
  id: number;
  text: string;
  sender: "me" | "them";
  time: string;
  status: "sent" | "delivered" | "read";
}

const ChatScreen = () => {
  const [selectedContact, setSelectedContact] = useState<number | null>(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState<"messages" | "doctors">(
    "messages"
  );

  const contacts: Contact[] = [
    {
      id: 1,
      name: "Dr. Sarah Johnson",
      specialty: "Cardiology",
      lastMessage: "The test results look normal",
      time: "2:30 PM",
      avatar: "https://randomuser.me/api/portraits/women/44.jpg",
      online: true,
      unread: 2,
    },
    {
      id: 2,
      name: "Dr. Michael Chen",
      specialty: "Neurology",
      lastMessage: "Let's discuss the treatment plan",
      time: "Yesterday",
      avatar: "https://randomuser.me/api/portraits/men/32.jpg",
      online: false,
      unread: 0,
    },
    {
      id: 3,
      name: "Dr. Emily Wilson",
      specialty: "Pediatrics",
      lastMessage: "The prescription is ready",
      time: "Monday",
      avatar: "https://randomuser.me/api/portraits/women/68.jpg",
      online: true,
      unread: 5,
    },
  ];

  const messages: Record<number, Message[]> = {
    1: [
      {
        id: 1,
        text: "Hello Dr. Johnson, I had some questions about my test results.",
        sender: "me",
        time: "10:30 AM",
        status: "read",
      },
      {
        id: 2,
        text: "Hello! Yes, I have your results here. Everything looks normal.",
        sender: "them",
        time: "10:32 AM",
        status: "sent",
      },
      {
        id: 3,
        text: "That's great to hear. Should I still come in for the follow-up?",
        sender: "me",
        time: "10:35 AM",
        status: "delivered",
      },
      {
        id: 4,
        text: "Yes, let's keep the appointment to discuss prevention strategies.",
        sender: "them",
        time: "10:38 AM",
        status: "sent",
      },
    ],
    2: [
      {
        id: 1,
        text: "Dr. Chen, about the MRI results...",
        sender: "me",
        time: "9:15 AM",
        status: "read",
      },
      {
        id: 2,
        text: "We should discuss them in person. Can you come tomorrow?",
        sender: "them",
        time: "9:20 AM",
        status: "sent",
      },
    ],
    3: [
      {
        id: 1,
        text: "The medicine you prescribed worked great!",
        sender: "me",
        time: "3:45 PM",
        status: "read",
      },
    ],
  };

  const handleSendMessage = () => {
    if (message.trim() && selectedContact) {
      // In a real app, you would send this to your backend
      console.log("Sending message:", message);
      setMessage("");
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header Tabs */}
      <div className="flex border-b">
        <button
          className={`flex-1 py-3 font-medium ${
            activeTab === "messages"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-500"
          }`}
          onClick={() => setActiveTab("messages")}
        >
          Messages
        </button>
        <button
          className={`flex-1 py-3 font-medium ${
            activeTab === "doctors"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-500"
          }`}
          onClick={() => setActiveTab("doctors")}
        >
          Doctors
        </button>
      </div>

      {activeTab === "doctors" ? (
        <div className="flex-1 overflow-y-auto">
          <div className="p-3 sticky top-0 bg-white z-10">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search doctors..."
                className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="divide-y">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                className={`flex items-center p-3 cursor-pointer hover:bg-gray-50 ${
                  selectedContact === contact.id ? "bg-blue-50" : ""
                }`}
                onClick={() => {
                  setSelectedContact(contact.id);
                  setActiveTab("messages");
                }}
              >
                <div className="relative mr-3">
                  <img
                    src={contact.avatar}
                    className="w-12 h-12 rounded-full object-cover"
                    alt={contact.name}
                  />
                  {contact.online && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 truncate">
                    {contact.name}
                  </h4>
                  <p className="text-sm text-gray-500 truncate">
                    {contact.specialty}
                  </p>
                  <p className="text-xs text-gray-400 mt-1 truncate">
                    {contact.lastMessage}
                  </p>
                </div>
                <div className="flex flex-col items-end ml-2">
                  <span className="text-xs text-gray-400">{contact.time}</span>
                  {contact.unread > 0 && (
                    <span className="bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center mt-1">
                      {contact.unread}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : selectedContact ? (
        <>
          {/* Chat Header */}
          <div className="flex items-center p-3 border-b">
            <div className="relative mr-3">
              <img
                src={
                  contacts.find((c) => c.id === selectedContact)?.avatar || ""
                }
                className="w-10 h-10 rounded-full object-cover"
                alt="Doctor"
              />
              {contacts.find((c) => c.id === selectedContact)?.online && (
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white"></div>
              )}
            </div>
            <div>
              <h4 className="font-medium">
                {contacts.find((c) => c.id === selectedContact)?.name}
              </h4>
              <p className="text-xs text-gray-500">
                {contacts.find((c) => c.id === selectedContact)?.online
                  ? "Online"
                  : "Offline"}
              </p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
            <div className="space-y-3">
              {messages[selectedContact]?.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.sender === "me" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg px-4 py-2 ${
                      msg.sender === "me"
                        ? "bg-blue-600 text-white rounded-br-none"
                        : "bg-white text-gray-800 rounded-bl-none shadow-sm"
                    }`}
                  >
                    <p>{msg.text}</p>
                    <div
                      className={`flex items-center justify-end mt-1 space-x-1 text-xs ${
                        msg.sender === "me" ? "text-blue-200" : "text-gray-400"
                      }`}
                    >
                      <span>{msg.time}</span>
                      {msg.sender === "me" && (
                        <IoCheckmarkDone
                          className={
                            msg.status === "read" ? "text-blue-300" : ""
                          }
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Message Input */}
          <div className="p-3 border-t bg-white">
            <div className="flex items-center">
              <button className="p-2 text-gray-500 hover:text-gray-700 rounded-full">
                <FiPaperclip />
              </button>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder="Type your message..."
                className="flex-1 border-0 bg-gray-100 rounded-full px-4 py-2 mx-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleSendMessage}
                disabled={!message.trim()}
                className={`p-2 rounded-full ${
                  message.trim()
                    ? "text-blue-600 hover:text-blue-700"
                    : "text-gray-400"
                }`}
              >
                <FiSend />
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-gray-50">
          <div className="w-16 h-16 bg-gray-200 rounded-full mb-4 flex items-center justify-center text-gray-400">
            <FiMessageSquare className="text-2xl" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No conversation selected
          </h3>
          <p className="text-gray-500 mb-4">
            Select a doctor to start chatting
          </p>
          <button
            onClick={() => setActiveTab("doctors")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Browse Doctors
          </button>
        </div>
      )}
    </div>
  );
};

export default ChatScreen;
