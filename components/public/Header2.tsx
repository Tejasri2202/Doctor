"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaClinicMedical,
  FaUserMd,
  FaCalendarAlt,
  FaPhoneAlt,
  FaSignInAlt,
} from "react-icons/fa";
import { signIn, signOut, useSession } from "next-auth/react";
import { useState, useEffect, useRef } from "react";

export default function Header() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinks = [
    { name: "Find Doctors", href: "/doctors", icon: <FaUserMd /> },
    { name: "Specialties", href: "/specialties", icon: <FaClinicMedical /> },
    { name: "Book Appointment", href: "/booking", icon: <FaCalendarAlt /> },
    { name: "Contact", href: "/contact", icon: <FaPhoneAlt /> },
  ];

  // Function to truncate long email addresses
  const truncateEmail = (email: string | null | undefined, maxLength = 30) => {
    if (!email) return "";
    if (email.length <= maxLength) return email;
    return `${email.substring(0, maxLength - 3)}...`;
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold">
          <FaClinicMedical className="text-blue-600" />
          <span>MedConnect</span>
        </Link>

        <nav className="hidden md:flex gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center gap-1 ${
                pathname.startsWith(link.href)
                  ? "text-blue-600"
                  : "text-gray-600 hover:text-blue-500"
              }`}
            >
              {link.icon}
              {link.name}
            </Link>
          ))}
        </nav>

        {session ? (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-medium hover:bg-blue-200 transition-colors"
            >
              {session.user?.name?.charAt(0).toUpperCase() || "U"}
            </button>

            {showDropdown && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg py-1 z-10 border border-gray-200">
                <div className="px-4 py-3 text-sm border-b">
                  <p className="font-medium truncate">
                    {session.user?.name || "User"}
                  </p>
                  <p
                    className="text-gray-500 text-xs truncate"
                    title={session.user?.email || ""}
                  >
                    {truncateEmail(session.user?.email)}
                  </p>
                </div>
                <button
                  onClick={() => signOut()}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => signIn("google")}
            className="flex items-center gap-1 text-blue-600 hover:text-blue-800"
          >
            <FaSignInAlt />
            <span className="hidden md:inline">Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
}
