"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  FaUser,
  FaSignInAlt,
  FaBars,
  FaTimes,
  FaStethoscope,
  FaChevronDown,
  FaSignOutAlt,
} from "react-icons/fa";
import Image from "next/image";
import DoctorRegistrationModal from "./DoctorRegistrationModal";
import DoctorLoginModal from "./DoctorLoginModal";
import { useDoctorStore } from "@stores/doctorStore";

export default function Header() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const doctor = useDoctorStore((state) => state.doctor);
  const logout = useDoctorStore((state) => state.resetDoctor);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleModalOpen = (type: "register" | "login") => {
    closeMobileMenu();
    if (type === "register") {
      setIsModalOpen(true);
    } else {
      setIsLoginModalOpen(true);
    }
  };

  const handleLogout = () => {
    logout();
    setIsProfileDropdownOpen(false);
    closeMobileMenu();
  };

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target as Node) &&
        !(event.target as Element).closest(
          'button[aria-label="Toggle mobile menu"]',
        )
      ) {
        closeMobileMenu();
      }
    };

    if (isMobileMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      // Prevent body scroll when mobile menu is open
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "auto";
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center py-4">
            {/* Logo and Brand Name - Left Side */}

            <Link href="/#home" className="flex items-center space-x-3">
              <div className="h-16 flex items-center">
                <Image
                  src="/img/logo.png"
                  alt="Logo"
                  width={120}
                  height={120}
                  priority
                  className="max-h-32 w-32 object-contain"
                />
              </div>
            </Link>

            {/* Desktop Navigation - Middle */}
            <nav className="hidden lg:flex items-center space-x-8">
              <Link
                href="/#team"
                className="text-gray-700 hover:text-blue-600 transition duration-200"
              >
                Doctors
              </Link>
              <Link
                href="/blogs"
                className="text-gray-700 hover:text-blue-600 transition duration-200"
              >
                Blogs
              </Link>
              <Link
                href="/#faq"
                className="text-gray-700 hover:text-blue-600 transition duration-200"
              >
                FAQ's
              </Link>
              <Link
                href="/#howitworks"
                className="text-gray-700 hover:text-blue-600 transition duration-200"
              >
                About Us
              </Link>
              <Link
                href="/#contact"
                className="text-gray-700 hover:text-blue-600 transition duration-200"
              >
                Contact Us
              </Link>
            </nav>

            {/* Auth Buttons - Right Side */}
            <div className="hidden lg:flex items-center space-x-3">
              {doctor ? (
                <div className="relative">
                  <button
                    onClick={() =>
                      setIsProfileDropdownOpen(!isProfileDropdownOpen)
                    }
                    className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-gray-50 transition duration-200"
                  >
                    <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-medium">
                      {doctor.firstName.charAt(0)}
                    </div>
                    <FaChevronDown
                      className={`text-gray-500 text-xs transition-transform ${
                        isProfileDropdownOpen ? "transform rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isProfileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
                      <Link
                        href="/dashboard/account"
                        onClick={() => setIsProfileDropdownOpen(false)}
                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                      >
                        View Profile
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 flex items-center"
                      >
                        <FaSignOutAlt className="mr-2" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center text-blue-600 hover:text-blue-800 transition duration-200 px-3 py-2 rounded-lg hover:bg-blue-50"
                  >
                    <FaUser className="mr-2 text-sm" />
                    Register
                  </button>
                  <button
                    onClick={() => setIsLoginModalOpen(true)}
                    className="flex items-center bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-200 shadow-sm"
                  >
                    <FaSignInAlt className="mr-2 text-sm" />
                    Login
                  </button>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition duration-200 z-50"
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? (
                <FaTimes className="w-6 h-6 text-gray-600" />
              ) : (
                <FaBars className="w-6 h-6 text-gray-600" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          ref={mobileMenuRef}
          className={`lg:hidden fixed inset-0 top-0 left-0 w-full h-screen bg-white transform transition-transform duration-300 ease-in-out z-40 ${
            isMobileMenuOpen ? "translate-y-0" : "-translate-y-full"
          }`}
          style={{ marginTop: "0" }}
        >
          {/* Mobile Menu Header */}
          <div className="flex justify-between items-center p-4 border-b border-gray-100">
            <Link
              href="/#home"
              className="flex items-center space-x-3"
              onClick={closeMobileMenu}
            >
              <div className="h-12 flex items-center">
                <Image
                  src="/img/logo.png"
                  alt="Logo"
                  width={80}
                  height={80}
                  className="h-12 w-auto object-contain"
                />
              </div>
            </Link>
            <button
              onClick={closeMobileMenu}
              className="p-2 rounded-lg hover:bg-gray-100 transition duration-200"
              aria-label="Close mobile menu"
            >
              <FaTimes className="w-6 h-6 text-gray-600" />
            </button>
          </div>

          {/* Mobile Menu Content */}
          <div className="overflow-y-auto h-[calc(100vh-80px)] px-4 py-6">
            <nav>
              <div className="space-y-2">
                <Link
                  href="/#team"
                  onClick={closeMobileMenu}
                  className="block px-4 py-3 text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition duration-200 rounded-lg text-lg"
                >
                  Doctors
                </Link>
                <Link
                  href="/blogs"
                  onClick={closeMobileMenu}
                  className="block px-4 py-3 text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition duration-200 rounded-lg text-lg"
                >
                  Blogs
                </Link>
                <Link
                  href="/#faq"
                  onClick={closeMobileMenu}
                  className="block px-4 py-3 text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition duration-200 rounded-lg text-lg"
                >
                  FAQ's
                </Link>
                <Link
                  href="/#howitworks"
                  onClick={closeMobileMenu}
                  className="block px-4 py-3 text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition duration-200 rounded-lg text-lg"
                >
                  About Us
                </Link>
                <Link
                  href="/#contact"
                  onClick={closeMobileMenu}
                  className="block px-4 py-3 text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition duration-200 rounded-lg text-lg"
                >
                  Contact Us
                </Link>
              </div>

              {/* Mobile Auth Buttons */}
              <div className="pt-6 mt-6 border-t border-gray-100 space-y-4">
                {doctor ? (
                  <>
                    <Link
                      href="/dashboard/account"
                      onClick={closeMobileMenu}
                      className="w-full flex items-center justify-center text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition duration-200 px-4 py-3 rounded-lg border border-blue-200 text-lg"
                    >
                      My Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center justify-center bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition duration-200 shadow-sm text-lg"
                    >
                      <FaSignOutAlt className="mr-2 text-sm" />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => handleModalOpen("register")}
                      className="w-full flex items-center justify-center text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition duration-200 px-4 py-3 rounded-lg border border-blue-200 text-lg"
                    >
                      <FaUser className="mr-2 text-sm" />
                      Register
                    </button>
                    <button
                      onClick={() => handleModalOpen("login")}
                      className="w-full flex items-center justify-center bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition duration-200 shadow-sm text-lg"
                    >
                      <FaSignInAlt className="mr-2 text-sm" />
                      Login
                    </button>
                  </>
                )}
              </div>
            </nav>
          </div>
        </div>
      </header>

      <DoctorRegistrationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      <DoctorLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />
    </>
  );
}
