"use client";
import { pusherClient } from "@lib/pusher";
import { useDoctorStore } from "@stores/doctorStore";
import React, { useState, useEffect, useRef } from "react";
import { FiSearch, FiSend, FiMessageSquare } from "react-icons/fi";
import { IoCheckmarkDone } from "react-icons/io5";
import { getContacts, getMessages } from "service/apiService";
// Add to your imports
import { messaging } from "@lib/firebase";
import { getToken, onMessage } from "firebase/messaging";
// import Doctor from "@models/DoctorSchema";

interface Contact {
  id: string;
  name: string;
  specialty: string;
  image: string;
  online: boolean;
  unreadCount?: number;
}

interface Message {
  _id: string;
  senderId: string;
  receiverId: string;
  content: string;
  status: "sent" | "delivered" | "read";
  createdAt: string;
  readAt?: string;
}

interface ChatScreenProps {
  doctorId?: string;
  onContactSelect?: (contactData: Contact) => void;
  currentView?: "main" | "chat";
  selectedContactData?: Contact | null;
}

// Helper function to format date for display
const formatDateGroup = (dateString: string): string => {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const messageDate = new Date(dateString);
  const messageDateStr = messageDate.toDateString();

  if (messageDateStr === today.toDateString()) {
    return "Today";
  } else if (messageDateStr === yesterday.toDateString()) {
    return "Yesterday";
  } else {
    // Format as "2nd November 2025"
    const day = messageDate.getDate();
    const month = messageDate.toLocaleString("default", { month: "long" });
    const year = messageDate.getFullYear();

    // Add ordinal suffix to day
    const suffix = ["th", "st", "nd", "rd"][
      day % 10 > 3 ? 0 : (day % 100) - (day % 10) !== 10 ? day % 10 : 0
    ];

    return `${day}${suffix} ${month} ${year}`;
  }
};

// Group messages by date
const groupMessagesByDate = (
  messages: Message[]
): Record<string, Message[]> => {
  const grouped: Record<string, Message[]> = {};

  messages.forEach((message) => {
    const dateKey = new Date(message.createdAt).toISOString().split("T")[0]; // YYYY-MM-DD format

    if (!grouped[dateKey]) {
      grouped[dateKey] = [];
    }

    grouped[dateKey].push(message);
  });

  return grouped;
};

const ChatScreen: React.FC<ChatScreenProps> = ({
  doctorId,
  onContactSelect,
  currentView = "main",
  selectedContactData,
}) => {
  const doctor = useDoctorStore((state) => state.doctor);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [groupedMessages, setGroupedMessages] = useState<
    Record<string, Message[]>
  >({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"messages" | "doctors">("doctors");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Contact[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Add this useEffect to your component for notification setup
  useEffect(() => {
    const setupNotifications = async () => {
      if (!doctor?.id) return;

      try {
        const permission = await Notification.requestPermission();
        if (permission === "granted") {
          console.log("Notification permission granted.");

          // Get the FCM token
          const token = await getToken(messaging!, {
            vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
          });

          if (token) {
            // Send token to your server
            const response = await fetch("/api/push-token", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                userId: doctor.id,
                token: token,
              }),
            });

            if (response.ok) {
              console.log("FCM token saved to server");
            } else {
              console.error("Failed to save token to server");
            }
          } else {
            console.log("No registration token available.");
          }
        } else {
          console.log("Unable to get permission to notify.");
        }
      } catch (error) {
        console.error("Error setting up notifications:", error);
      }
    };

    // Setup listener for foreground messages
    const unsubscribe = onMessage(messaging!, (payload) => {
      console.log("Message received in foreground:", payload);
      // You can display a custom notification UI here if needed
      if (payload.notification) {
        const { title, body } = payload.notification;
        // Show a toast or custom notification
      }
    });

    setupNotifications();

    // Cleanup function
    return () => {
      unsubscribe(); // Remove the message listener
    };
  }, [doctor?.id]);

  useEffect(() => {
    const fetchContacts = async () => {
      try {
        const response = await getContacts(doctor?.id || "");
        const filteredContacts = response.filter(
          (contact: any) => contact.id !== doctor?.id
        );
        setContacts(filteredContacts);

        if (doctorId) {
          const contactToSelect = filteredContacts.find(
            (contact: Contact) => contact.id === doctorId
          );
          if (contactToSelect) {
            setSelectedContact(doctorId);
            setActiveTab("messages");
            if (onContactSelect) {
              onContactSelect(contactToSelect);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching contacts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchContacts();
  }, [doctorId, doctor?.id, onContactSelect]);

  // Update selectedContact when selectedContactData changes
  useEffect(() => {
    if (selectedContactData) {
      setSelectedContact(selectedContactData.id);
      setActiveTab("messages");
    }

  }, [selectedContactData]);

  useEffect(() => {
    if (selectedContact && doctor?.id) {
      fetchMessages(doctor.id, selectedContact);
      setupPusherSubscription(doctor.id, selectedContact);
    }

    return () => {
      if (selectedContact && doctor?.id && pusherClient) {
        const roomId = [doctor.id, selectedContact].sort().join("-");
        pusherClient.unsubscribe(`chat-${roomId}`);
      }
    };
  }, [selectedContact, doctor]);

  useEffect(() => {
    // Group messages whenever messages change
    setGroupedMessages(groupMessagesByDate(messages));
  }, [messages]);

  useEffect(() => {
    if (!searchQuery) {
      setDebouncedQuery("");
      return;
    }
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    async function fetchDoctors() {

      if (!debouncedQuery) {
        setSearchResults([]);
        setIsSearching(false);
        return;
      }
      try {
        console.log('making api call: ', debouncedQuery);
        setIsSearching(true);

        const res = await fetch(`/api/doctor/${debouncedQuery}`);
        if (!res.ok) {
          throw new Error(`Search failed: ${res.status}`);
        }
        const data = await res.json();

        const normalized: Contact[] = data.map((doc: any) => ({
          id: doc.id,
          name: doc.name,
          specialty: doc.specialty,
          image: doc.image,
          online: false,
          unreadCount: 0,
        }));
        console.log('Docotors data: ', normalized);
        setSearchResults(normalized);
      } catch (err) {
        console.error("Search failed", err);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }

    fetchDoctors();
  }, [debouncedQuery]);

  const fetchMessages = async (doctorId: string, userId: string) => {
    try {
      const response = await getMessages(doctorId, userId);
      setMessages(response);
      scrollToBottom();
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const setupPusherSubscription = (doctorId: string, userId: string) => {
    if (!pusherClient) {
      console.warn('Pusher client not initialized. Real-time messaging is disabled.');
      return;
    }

    const roomId = [doctorId, userId].sort().join("-");
    const channel = pusherClient.subscribe(`chat-${roomId}`);

    channel.bind("new-message", (newMessage: Message) => {
      setMessages((prev) => [...prev, newMessage]);
      scrollToBottom();

      if (newMessage.senderId === doctorId) {
        markAsDelivered(newMessage._id);
      }
    });
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleSendMessage = async () => {
    if (message.trim() && selectedContact && doctor?.id) {
      try {
        const response = await fetch("/api/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            senderId: doctor.id,
            receiverId: selectedContact,
            content: message,
          }),
        });

        if (response.ok) {
          setMessage("");
        }
      } catch (error) {
        console.error("Error sending message:", error);
      }
    }
  };

  const markAsDelivered = async (messageId: string) => {
    try {
      await fetch(`/api/messages/${messageId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "delivered",
        }),
      });
    } catch (error) {
      console.error("Error marking message as delivered:", error);
    }
  };

  const markAsRead = async (messageId: string) => {
    try {
      await fetch(`/api/messages/${messageId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "read",
          readAt: new Date().toISOString(),
        }),
      });
    } catch (error) {
      console.error("Error marking message as read:", error);
    }
  };

  const handleContactSelect = (contactId: string) => {
    const contact = contacts.find((c) => c.id === contactId);
    if (contact) {
      setSelectedContact(contactId);
      setActiveTab("messages");
      if (onContactSelect) {
        onContactSelect(contact);
      }
    }
    setSearchQuery("");
    setDebouncedQuery("");
    setSearchResults([]);
  };


  if (loading) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-gray-500">Loading chat...</p>
          </div>
        </div>
      </div>
    );
  }

  const doctorsToRender: Contact[] = debouncedQuery.trim().length > 0 ? searchResults : contacts;


  // Render messages with date groups
  const renderMessages = () => {
    return Object.entries(groupedMessages).map(([date, dateMessages]) => (
      <div key={date} className="space-y-3">
        {/* Date separator */}
        <div className="flex justify-center my-4">
          <div className="bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">
            {formatDateGroup(date)}
          </div>
        </div>

        {/* Messages for this date */}
        {dateMessages.map((msg) => (
          <div
            key={msg._id}
            className={`flex ${msg.senderId === doctor?.id ? "justify-end" : "justify-start"
              }`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-4 py-2 ${msg.senderId === doctor?.id
                ? "bg-blue-600 text-white rounded-br-none"
                : "bg-white text-gray-800 rounded-bl-none shadow-sm"
                }`}
            >
              <p>{msg.content}</p>
              <div
                className={`flex items-center justify-end mt-1 space-x-1 text-xs ${msg.senderId === doctor?.id
                  ? "text-blue-200"
                  : "text-gray-400"
                  }`}
              >
                <span>
                  {new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                {msg.senderId === doctor?.id && (
                  <IoCheckmarkDone
                    className={msg.status === "read" ? "text-blue-300" : ""}
                  />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    ));
  };

  // If we're in chat view (currentView === 'chat'), show the chat interface without header
  if (currentView === "chat" && selectedContact && selectedContactData) {
    return (
      <div className="flex flex-col h-full">
        {/* Online status indicator */}
        {/* <div className="px-4 py-2 bg-gray-50 border-b text-center text-sm">
          {selectedContactData.online ? (
            <span className="text-green-500">● Online</span>
          ) : (
            <span className="text-gray-500">● Offline</span>
          )}
        </div> */}

        {/* Messages with date grouping */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
          {messages.length > 0 ? (
            renderMessages()
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              No messages yet. Start a conversation!
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <div className="p-3 border-t bg-white">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder="Type your message..."
              className="flex-1 border-0 bg-gray-100 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleSendMessage}
              disabled={!message.trim()}
              className={`p-2 rounded-full ${message.trim()
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "text-gray-400"
                }`}
            >
              <FiSend className="text-lg" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Main view - show tabs and contact list
  return (
    <div className="flex flex-col h-full">
      {/* Header Tabs */}
      <div className="flex border-b">
        <button
          className={`flex-1 py-3 font-medium ${activeTab === "messages"
            ? "text-blue-600 border-b-2 border-blue-600"
            : "text-gray-500"
            }`}
          onClick={() => setActiveTab("messages")}
        >
          Messages
        </button>
        <button
          className={`flex-1 py-3 font-medium ${activeTab === "doctors"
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
          {/* Search bar */}
          <div className="p-3 sticky top-0 bg-white z-10">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search doctors by Name or Speciality"
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {/* {contacts.map((contact) => (
              <div
                key={contact.id}
                className={`flex items-center p-3 cursor-pointer hover:bg-gray-50 ${selectedContact === contact.id ? "bg-blue-50" : ""
                  }`}
                onClick={() => handleContactSelect(contact.id)}
              >
                <div className="relative mr-3">
                  <img
                    src={contact.image || "/default-avatar.png"}
                    className="w-12 h-12 rounded-full object-cover"
                    alt={contact.name}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "/default-avatar.png";
                    }}
                  />
                  {/* {contact.online && (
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
                </div>
                {(contact.unreadCount ?? 0) > 0 && (
                  <div className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {contact.unreadCount}
                  </div>
                )}
              </div>
            ))} */}

            {isSearching ? (
              <div className="flex items-center justify-center py-6">
                <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 shadow-sm">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                  <p className="text-sm text-gray-600">Searching doctors…</p>
                </div>
              </div>
            ) : doctorsToRender.length === 0 ? (
              <div className="p-4 text-center text-sm text-gray-500">
                No results found
              </div>
            ) : (
              doctorsToRender.map((contact) => (
                <div
                  key={contact.id}
                  className={`flex items-center p-3 cursor-pointer hover:bg-gray-50 ${selectedContact === contact.id ? "bg-blue-50" : ""
                    }`}
                  onClick={() => handleContactSelect(contact.id)}
                >
                  <div className="relative mr-3">
                    <img
                      src={contact.image || "/default-avatar.png"}
                      className="w-12 h-12 rounded-full object-cover"
                      alt={contact.image}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "/default-avatar.png";
                      }}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 truncate">
                      {contact.name}
                    </h4>
                    <p className="text-sm text-gray-500 truncate">
                      {contact.specialty}
                    </p>
                  </div>

                  {(contact.unreadCount ?? 0) > 0 && (
                    <div className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {contact.unreadCount}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      ) : selectedContact ? (
        <>
          {/* Messages with date grouping */}
          <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
            {messages.length > 0 ? (
              renderMessages()
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                No messages yet. Start a conversation!
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="p-3 border-t bg-white">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder="Type your message..."
                className="flex-1 border-0 bg-gray-100 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleSendMessage}
                disabled={!message.trim()}
                className={`p-2 rounded-full ${message.trim()
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "text-gray-400"
                  }`}
              >
                <FiSend className="text-lg" />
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
