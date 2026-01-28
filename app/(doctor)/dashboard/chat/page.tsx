"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  FaSearch,
  FaPaperPlane,
  FaPhone,
  FaVideo,
  FaEllipsisV,
  FaSmile,
  FaPaperclip,
} from "react-icons/fa";
import { IoArrowBack, IoCheckmarkDone } from "react-icons/io5";
import { pusherClient } from "@lib/pusher";
import { useDoctorStore } from "@stores/doctorStore";
import { getContacts } from "service/apiService";
import Link from "next/link";

interface Contact {
  id: string;
  name: string;
  specialty: string;
  image: string;
  online: boolean;
  lastMessage?: string;
  time?: string;
  unread?: number;
}

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  status: "sent" | "delivered" | "read";
  createdAt: string;
  readAt?: string;
}



const ChatScreen: React.FC = () => {
  const doctor = useDoctorStore((state) => state.doctor);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const UNREAD_STORAGE_KEY = 'chat_unread_counts';

  useEffect(() => {
    // initial size checking
    const mediaQuery = window.matchMedia("(max-width: 767px)"); //for mobile: 768
    const handleResize = () => {
      setIsMobile(mediaQuery.matches);
    };
    handleResize();
    mediaQuery.addEventListener("change", handleResize);
    return () => mediaQuery.removeEventListener("change", handleResize);
  }, []);

  useEffect(() => {
    if (!doctor?.id) return;

    // Subscribe to all potential chat rooms for this doctor
    const subscriptions: any[] = [];

    contacts.forEach((contact) => {
      const roomId = [doctor.id, contact.id].sort().join("-");
      const channel = pusherClient.subscribe(`chat-${roomId}`);

      channel.bind("new-message", (newMessage: Message) => {
        // Only process if message is NOT from current doctor AND contact is NOT selected
        if (
          newMessage.senderId !== doctor.id &&
          (!selectedContact || selectedContact.id !== newMessage.senderId)
        ) {
          // Increment unread count for this contact
          setContacts((prevContacts) =>
            prevContacts.map((c) =>
              c.id === newMessage.senderId
                ? { ...c, unread: (c.unread || 0) + 1 }
                : c
            )
          );
        }
      });
      subscriptions.push({ roomId, channel });
    });
    return () => {
      subscriptions.forEach(({ roomId, channel }) => {
        channel.unbind("new-message");
        pusherClient.unsubscribe(`chat-${roomId}`);
      });
    };
  }, [doctor?.id, contacts, selectedContact]);


  // useEffect(() => {
  //   if (selectedContact && doctor?.id) {
  //     fetchMessages(doctor.id, selectedContact.id);
  //     setupPusherSubscription(doctor.id, selectedContact.id);

  //     // Clear unread count when contact is selected
  //     setContacts((prevContacts) =>
  //       prevContacts.map((c) =>
  //         c.id === selectedContact.id ? { ...c, unread: 0 } : c
  //       )
  //     );
  //   }

  //   return () => {
  //     if (selectedContact && doctor?.id) {
  //       const roomId = [doctor.id, selectedContact.id].sort().join("-");
  //       pusherClient.unsubscribe(`chat-${roomId}`);
  //     }
  //   };
  // }, [selectedContact, doctor]);

  // useEffect(() => {
  //   if (selectedContact && doctor?.id) {
  //     fetchMessages(doctor.id, selectedContact.id);
  //     setupPusherSubscription(doctor.id, selectedContact.id);

  //     // Clear unread count when contact is selected
  //     setContacts((prevContacts) => {
  //       const updated = prevContacts.map((c) =>
  //         c.id === selectedContact.id ? { ...c, unread: 0 } : c
  //       );
  //       saveUnreadCounts(updated); // Persist the change
  //       return updated;
  //     });
  //   }

  //   return () => {
  //     if (selectedContact && doctor?.id) {
  //       const roomId = [doctor.id, selectedContact.id].sort().join("-");
  //       pusherClient.unsubscribe(`chat-${roomId}`);
  //     }
  //   };
  // }, [selectedContact, doctor]);

  useEffect(() => {
    if (!selectedContact || !doctor?.id) return;

    fetchMessages(doctor.id, selectedContact.id);
    setupPusherSubscription(doctor.id, selectedContact.id);

    setContacts((prev) => {
      const updated = prev.map((c) =>
        c.id === selectedContact.id ? { ...c, unread: 0 } : c
      );
      saveUnreadCounts(updated);
      return updated;
    });

    return () => {
      const roomId = [doctor.id, selectedContact.id].sort().join("-");
      pusherClient.unsubscribe(`chat-${roomId}`);
    };
  }, [selectedContact, doctor]);



  useEffect(() => {
    const fetchContacts = async () => {
      try {
        const response = await getContacts(doctor?.id || "");
        const data = response;
        const filteredContacts = data.filter(
          (contact: any) => contact.id !== doctor?.id
        );
        setContacts(filteredContacts);
      } catch (error) {
        console.error("Error fetching contacts:", error);
      } finally {
        setLoading(false);
      }
    };

    if (doctor?.id) {
      fetchContacts();
    }
  }, [doctor]);



  const fetchMessages = async (doctorId: string, userId: string) => {
    try {
      const response = await fetch(
        `/api/messages?doctorId=${doctorId}&userId=${userId}`
      );
      const data = await response.json();
      const savedUnreadCounts = loadUnreadCounts();
      const contactsWithUnread = filteredContacts.map((contact: Contact) => ({
        ...contact,
        unread: savedUnreadCounts[contact.id] || contact.unread || 0
      }));
      setMessages(data);
      setContacts(contactsWithUnread);
      scrollToBottom();
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  useEffect(() => {
    if (contacts.length > 0) {
      saveUnreadCounts(contacts);
    }
  }, [contacts]);



  const saveUnreadCounts = (contacts: Contact[]) => {
    const unreadMap: { [key: string]: number } = {};
    contacts.forEach(contact => {
      if (contact.unread && contact.unread > 0) {
        unreadMap[contact.id] = contact.unread;
      }
    });
    localStorage.setItem(UNREAD_STORAGE_KEY, JSON.stringify(unreadMap));
  };

  const loadUnreadCounts = (): { [key: string]: number } => {
    try {
      const stored = localStorage.getItem(UNREAD_STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  };

  const setupPusherSubscription = (doctorId: string, userId: string) => {
    const roomId = [doctorId, userId].sort().join("-");
    const channel = pusherClient.subscribe(`chat-${roomId}`);

    channel.bind("new-message", (newMessage: Message) => {
      setMessages((prev) => [...prev, newMessage]);
      scrollToBottom();

      if (newMessage.senderId === doctorId) {
        markAsDelivered(newMessage.id);
      }
    });
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async (
    e:
      | React.MouseEvent<HTMLButtonElement>
      | React.KeyboardEvent<HTMLInputElement>
  ) => {
    e.preventDefault();
    if (message.trim() && selectedContact && doctor?.id) {
      const tempMessage: Message = {
        id: `temp-${Date.now()}`, // temporary ID
        senderId: doctor.id,
        receiverId: selectedContact.id,
        content: message.trim(),
        status: "sent",
        createdAt: new Date().toISOString(),
      };

      // Immediately update UI
      setMessages((prev) => [...prev, tempMessage]);
      setMessage("");
      scrollToBottom();
      try {
        const response = await fetch("/api/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            senderId: doctor.id,
            receiverId: selectedContact.id,
            content: message,
          }),
        });

        if (response.ok) {
          setMessage("");
        } else {
          // If failed, remove the temp message
          setMessages((prev) => prev.filter((m) => m.id !== tempMessage.id));
          setMessage(tempMessage.content); // Restore message in input
        }
      } catch (error) {
        console.error("Error sending message:", error);
        // Remove temp message on error
        setMessages((prev) => prev.filter((m) => m.id !== tempMessage.id));
        setMessage(tempMessage.content); // Restore message in input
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

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSendMessage(e);
    }
  };

  const filteredContacts = contacts.filter((contact) =>
    contact.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-100 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading contacts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-gray-100 ${isMobile ? "h-[90dvh] flex-col" : "flex h-[82dvh]"}`}>
      {/* Contacts Sidebar */}
      <div className={`flex flex-col ${isMobile ? (selectedContact ? "hidden" : "w-full h-full") : "w-1/3"} bg-white border-r border-gray-300`}>
        {/* Search Bar */}
        <div className="p-4 bg-gray-50 border-b border-gray-200">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search contacts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Contacts List */}
        {(!isMobile || !selectedContact) && <div className="flex-1 min-h-0 overflow-y-auto">
          {filteredContacts.map((contact) => (
            <div
              key={contact.id}
              onClick={() => setSelectedContact(contact)}
              className={`flex items-center p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${selectedContact?.id === contact.id
                ? "bg-blue-50 border-r-4 border-r-blue-500"
                : ""
                }`}>
              <div className="relative">
                <img
                  src={contact.image || "/default-avatar.png"}
                  alt={contact.name}
                  className="w-12 h-12 rounded-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "/default-avatar.png";
                  }}
                />
                {/* {contact.online && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                )} */}
              </div>
              <div className="ml-3 flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-medium text-gray-900 truncate">
                    {contact.name}
                  </h3>
                  <span className="text-xs text-gray-500">{contact.time}</span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <p className="text-sm text-gray-600 truncate">
                    {contact.specialty}
                  </p>
                  {(contact.unread ?? 0) > 0 && (
                    <span className="bg-blue-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                      {contact.unread}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>}
      </div>

      {/* Chat Area */}
      {(!isMobile || selectedContact) && <div className={`flex flex-col ${isMobile ? "w-full h-[90dvh] overflow-y-hidden" : "flex-1"}`}>
        {selectedContact ? (
          <>
            {/* Chat Header */}
            <div className="flex-none bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center">
                {isMobile && (
                  <button
                    onClick={() => setSelectedContact(null)}
                    className="mr-3 text-gray-600"
                  >
                    <IoArrowBack size={22} />
                  </button>
                )}
                <Link href={`/doctors/${selectedContact.id}`} className="relative">
                  <img
                    src={selectedContact.image || "/default-avatar.png"}
                    alt={selectedContact.name}
                    className="w-10 h-10 rounded-full object-cover hover:opacity-80 transition-opacity cursor-pointer"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "/default-avatar.png";
                    }}
                  />
                  {/* {selectedContact.online && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                  )} */}
                </Link>
                <div className="ml-3">
                  <Link href={`/doctors/${selectedContact.id}`}>
                    <h3 className="text-lg font-medium text-gray-900 hover:text-blue-600 transition-colors cursor-pointer">
                      {selectedContact.name}
                    </h3>
                  </Link>
                  {/* <p className="text-sm text-gray-500">
                    {selectedContact.online ? (
                      <span className="text-green-500">Online</span>
                    ) : (
                      "Last seen recently"
                    )}
                  </p> */}
                </div>
              </div>
              {/* Uncomment if you want call/video features */}
              {/* <div className="flex items-center space-x-4">
                <FaPhone className="w-5 h-5 text-gray-600 hover:text-blue-500 cursor-pointer" />
                <FaVideo className="w-5 h-5 text-gray-600 hover:text-blue-500 cursor-pointer" />
                <FaEllipsisV className="w-5 h-5 text-gray-600 hover:text-blue-500 cursor-pointer" />
              </div> */}
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
              {messages.map((msg) => (
                <div
                  key={`${msg.id}-${msg.createdAt}`}
                  className={`flex ${msg.senderId === doctor?.id
                    ? "justify-end"
                    : "justify-start"
                    }`}
                >
                  <div
                    className={`max-w-[75%] lg:max-w-md px-4 py-2 rounded-lg ${msg.senderId === doctor?.id
                      ? "bg-blue-500 text-white"
                      : "bg-white text-gray-900 border border-gray-200"
                      }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                    <div className="flex items-center justify-between mt-1">
                      <p
                        className={`text-xs ${msg.senderId === doctor?.id
                          ? "text-blue-100"
                          : "text-gray-500"
                          }`}
                      >
                        {formatTime(msg.createdAt)}
                      </p>
                      {msg.senderId === doctor?.id && (
                        <IoCheckmarkDone
                          className={`ml-2 text-xs ${msg.status === "read"
                            ? "text-blue-200"
                            : "text-blue-300"
                            }`}
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="flex-none bg-white border-t border-gray-200 px-6 py-4 pb-safe">
              <div className="flex items-center space-x-4">
                {/* <FaPaperclip className="w-5 h-5 text-gray-600 hover:text-blue-500 cursor-pointer" /> */}
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    className="w-full px-4 py-2 pr-12 border border-gray-300 rounded-full focus:outline-none focus:border-blue-500"
                  />
                  {/* <FaSmile className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-600 hover:text-blue-500 cursor-pointer" /> */}
                </div>
                <button
                  onClick={handleSendMessage}
                  disabled={!message.trim()}
                  className={`rounded-full p-3 transition-colors ${message.trim()
                    ? "bg-blue-500 hover:bg-blue-600 text-white"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                    }`}
                >
                  <FaPaperPlane className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        ) : (
          /* No Chat Selected */
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaSmile className="w-16 h-16 text-gray-400" />
              </div>
              <h3 className="text-xl font-medium text-gray-600 mb-2">
                Select a contact to start messaging
              </h3>
              <p className="text-gray-500">
                Choose from your existing conversations or start a new one
              </p>
            </div>
          </div>
        )}
      </div>}
    </div>
  );
};

export default ChatScreen;
