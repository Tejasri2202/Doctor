"use client";
import React, { useState, useEffect } from "react";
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
  image: string;
  online: boolean;
}

interface Message {
  id: number;
  text: string;
  sender: "me" | "them";
  time: string;
  status: "sent" | "delivered" | "read";
}

const ChatScreen = () => {
  const [selectedContact, setSelectedContact] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState<"messages" | "doctors">("doctors");
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mock messages data - you'll want to replace this with real API calls too
  const messages: Record<number, Message[]> = {
    // This would be populated from your messages API
  };

  // Fetch contacts from API
  useEffect(() => {
    const fetchContacts = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/contacts");

        if (!response.ok) {
          throw new Error("Failed to fetch contacts");
        }

        const data = await response.json();

        // Transform the data to match our Contact interface
        const transformedContacts: Contact[] = data.map((doc: any) => ({
          id: doc.id,
          name: doc.name,
          specialty: doc.specialty,
          image: doc.image,
          online: true, // Set all doctors as online
        }));

        setContacts(transformedContacts);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
        console.error("Error fetching contacts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchContacts();
  }, []);

  // Filter contacts based on search term
  const filteredContacts = contacts.filter(
    (contact) =>
      contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.specialty.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSendMessage = () => {
    if (message.trim() && selectedContact) {
      // In a real app, you would send this to your backend
      console.log("Sending message:", message);
      setMessage("");
    }
  };

  const handleContactSelect = (contactId: number) => {
    setSelectedContact(contactId);
    setActiveTab("messages");
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex border-b">
          <div className="flex-1 py-3 font-medium text-gray-500 text-center">
            Messages
          </div>
          <div className="flex-1 py-3 font-medium text-blue-600 border-b-2 border-blue-600 text-center">
            Doctors
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-gray-500">Loading doctors...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex border-b">
          <div className="flex-1 py-3 font-medium text-gray-500 text-center">
            Messages
          </div>
          <div className="flex-1 py-3 font-medium text-blue-600 border-b-2 border-blue-600 text-center">
            Doctors
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-500 mb-2">Error loading doctors</p>
            <p className="text-gray-500 text-sm">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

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

          {filteredContacts.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-6 text-center">
              <FiMessageSquare className="text-4xl text-gray-300 mb-4" />
              <p className="text-gray-500">
                {searchTerm
                  ? "No doctors found matching your search"
                  : "No doctors available"}
              </p>
            </div>
          ) : (
            <div className="divide-y max-h-96 overflow-y-auto">
              {filteredContacts.map((contact) => (
                <div
                  key={contact.id}
                  className={`flex items-center p-3 cursor-pointer hover:bg-gray-50 ${
                    selectedContact === contact.id ? "bg-blue-50" : ""
                  }`}
                  onClick={() => handleContactSelect(contact.id)}
                >
                  <div className="relative mr-3">
                    <img
                      src={contact.image || "/default-doctor-avatar.png"} // Fallback image
                      className="w-12 h-12 rounded-full object-cover bg-gray-200"
                      alt={contact.name}
                      onError={(e) => {
                        // Handle broken images
                        const target = e.target as HTMLImageElement;
                        target.src = "/default-doctor-avatar.png";
                      }}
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
                      {contact.specialty || "General Practice"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : selectedContact ? (
        <>
          {/* Chat Header */}
          <div className="flex items-center p-3 border-b">
            <div className="relative mr-3">
              <img
                src={
                  contacts.find((c) => c.id === selectedContact)?.image ||
                  "/default-doctor-avatar.png"
                }
                className="w-10 h-10 rounded-full object-cover bg-gray-200"
                alt="Doctor"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = "/default-doctor-avatar.png";
                }}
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
            {messages[selectedContact]?.length ? (
              <div className="space-y-3">
                {messages[selectedContact].map((msg) => (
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
                          msg.sender === "me"
                            ? "text-blue-200"
                            : "text-gray-400"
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
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <FiMessageSquare className="text-4xl text-gray-300 mb-4" />
                <p className="text-gray-500 mb-2">Start a conversation</p>
                <p className="text-sm text-gray-400">
                  Send a message to{" "}
                  {contacts.find((c) => c.id === selectedContact)?.name}
                </p>
              </div>
            )}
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
