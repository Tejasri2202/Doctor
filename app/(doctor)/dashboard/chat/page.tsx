"use client";

import React, { useState } from "react";
import {
  FaSearch,
  FaPaperPlane,
  FaPhone,
  FaVideo,
  FaEllipsisV,
  FaSmile,
  FaPaperclip,
} from "react-icons/fa";

interface Contact {
  id: number;
  name: string;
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
}

const ChatScreen: React.FC = () => {
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  // Sample contacts data
  const contacts: Contact[] = [
    {
      id: 1,
      name: "Dr. Sarah Johnson",
      lastMessage: "The patient's report looks good",
      time: "2:30 PM",
      avatar:
        "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&h=150&fit=crop&crop=face",
      online: true,
      unread: 2,
    },
    {
      id: 2,
      name: "Dr. Michael Chen",
      lastMessage: "Can we schedule a consultation?",
      time: "1:45 PM",
      avatar:
        "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&h=150&fit=crop&crop=face",
      online: false,
      unread: 0,
    },
    {
      id: 3,
      name: "Dr. Lisa Rodriguez",
      lastMessage: "Patient update attached",
      time: "12:20 PM",
      avatar:
        "https://images.unsplash.com/photo-1594824502624-c60a0672bb7f?w=150&h=150&fit=crop&crop=face",
      online: true,
      unread: 1,
    },
    {
      id: 4,
      name: "Dr. James Parker",
      lastMessage: "Thanks for the referral",
      time: "11:30 AM",
      avatar:
        "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=150&h=150&fit=crop&crop=face",
      online: false,
      unread: 0,
    },
    {
      id: 5,
      name: "Dr. Emily Watson",
      lastMessage: "Lab results are ready",
      time: "10:15 AM",
      avatar:
        "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=150&h=150&fit=crop&crop=face",
      online: true,
      unread: 3,
    },
  ];

  // Sample messages for selected contact
  const sampleMessages: Message[] = [
    {
      id: 1,
      text: "Hello! How are you doing today?",
      sender: "them",
      time: "10:30 AM",
    },
    {
      id: 2,
      text: "Hi there! I'm doing well, thanks for asking.",
      sender: "me",
      time: "10:32 AM",
    },
    {
      id: 3,
      text: "I wanted to discuss the patient case we talked about yesterday.",
      sender: "them",
      time: "10:35 AM",
    },
    {
      id: 4,
      text: "Of course! I have the reports ready. Should I send them over?",
      sender: "me",
      time: "10:37 AM",
    },
    {
      id: 5,
      text: "Yes, that would be great. Also, can we schedule a follow-up meeting?",
      sender: "them",
      time: "10:40 AM",
    },
  ];

  const filteredContacts = contacts.filter((contact) =>
    contact.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSendMessage = (
    e:
      | React.MouseEvent<HTMLButtonElement>
      | React.KeyboardEvent<HTMLInputElement>
  ) => {
    e.preventDefault();
    if (message.trim()) {
      console.log("Sending message:", message);
      setMessage("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSendMessage(e);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Contacts Sidebar */}
      <div className="w-1/3 bg-white border-r border-gray-300 flex flex-col">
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
        <div className="flex-1 overflow-y-auto">
          {filteredContacts.map((contact) => (
            <div
              key={contact.id}
              onClick={() => setSelectedContact(contact)}
              className={`flex items-center p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                selectedContact?.id === contact.id
                  ? "bg-blue-50 border-r-4 border-r-blue-500"
                  : ""
              }`}
            >
              <div className="relative">
                <img
                  src={contact.avatar}
                  alt={contact.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                {contact.online && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                )}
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
                    {contact.lastMessage}
                  </p>
                  {contact.unread > 0 && (
                    <span className="bg-blue-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                      {contact.unread}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedContact ? (
          <>
            {/* Chat Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center">
                <div className="relative">
                  <img
                    src={selectedContact.avatar}
                    alt={selectedContact.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  {selectedContact.online && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                  )}
                </div>
                <div className="ml-3">
                  <h3 className="text-lg font-medium text-gray-900">
                    {selectedContact.name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {selectedContact.online ? "Online" : "Last seen recently"}
                  </p>
                </div>
              </div>
              {/* <div className="flex items-center space-x-4">
                <FaPhone className="w-5 h-5 text-gray-600 hover:text-blue-500 cursor-pointer" />
                <FaVideo className="w-5 h-5 text-gray-600 hover:text-blue-500 cursor-pointer" />
                <FaEllipsisV className="w-5 h-5 text-gray-600 hover:text-blue-500 cursor-pointer" />
              </div> */}
            </div>

            {/* Messages Area */}
            {/* <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
              {sampleMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.sender === "me" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      msg.sender === "me"
                        ? "bg-blue-500 text-white"
                        : "bg-white text-gray-900 border border-gray-200"
                    }`}
                  >
                    <p className="text-sm">{msg.text}</p>
                    <p
                      className={`text-xs mt-1 ${
                        msg.sender === "me" ? "text-blue-100" : "text-gray-500"
                      }`}
                    >
                      {msg.time}
                    </p>
                  </div>
                </div>
              ))}
            </div> */}

            {/* Message Input */}
            {/* <div className="bg-white border-t border-gray-200 px-6 py-4">
              <div className="flex items-center space-x-4">
                <FaPaperclip className="w-5 h-5 text-gray-600 hover:text-blue-500 cursor-pointer" />
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={(e) =>
                      e.key === "Enter" && handleSendMessage(e)
                    }
                    placeholder="Type a message..."
                    className="w-full px-4 py-2 pr-12 border border-gray-300 rounded-full focus:outline-none focus:border-blue-500"
                  />
                  <FaSmile className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-600 hover:text-blue-500 cursor-pointer" />
                </div>
                <button
                  onClick={handleSendMessage}
                  className="bg-blue-500 hover:bg-blue-600 text-white rounded-full p-3 transition-colors"
                >
                  <FaPaperPlane className="w-4 h-4" />
                </button>
              </div>
            </div> */}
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
      </div>
    </div>
  );
};

export default ChatScreen;
