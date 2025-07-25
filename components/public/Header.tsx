"use client";
import { useState } from "react";
import Link from "next/link";
import {
  FaUser,
  FaSignInAlt,
  FaBars,
  FaTimes,
  FaStethoscope,
} from "react-icons/fa";
import Image from "next/image";
import DoctorRegistrationModal from "./DoctorRegistrationModal";
import DoctorLoginModal from "./DoctorLoginModal";

export default function Header() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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

  return (
    <>
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center py-4">
            {/* Logo and Brand Name - Left Side */}
            <Link href="/#home" className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <FaStethoscope className="text-white text-xl" />
              </div>
              <h1 className="text-xl font-semibold text-gray-800">DrBridge</h1>
            </Link>

            {/* Desktop Navigation - Middle */}
            <nav className="hidden lg:flex items-center space-x-8">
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
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition duration-200"
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? (
                <FaTimes className="w-6 h-6 text-gray-600" />
              ) : (
                <FaBars className="w-6 h-6 text-gray-600" />
              )}
            </button>
          </div>

          {/* Mobile Menu */}
          <div
            className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out ${
              isMobileMenuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
            }`}
          >
            <nav className="pt-4 pb-2 border-t border-gray-100 mt-3">
              <div className="space-y-1">
                <Link
                  href="/#faq"
                  onClick={closeMobileMenu}
                  className="block px-4 py-3 text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition duration-200 rounded-lg"
                >
                  FAQ's
                </Link>
                <Link
                  href="/#howitworks"
                  onClick={closeMobileMenu}
                  className="block px-4 py-3 text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition duration-200 rounded-lg"
                >
                  About Us
                </Link>
                <Link
                  href="/#contact"
                  onClick={closeMobileMenu}
                  className="block px-4 py-3 text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition duration-200 rounded-lg"
                >
                  Contact Us
                </Link>
              </div>

              {/* Mobile Auth Buttons */}
              <div className="pt-4 mt-4 border-t border-gray-100 space-y-3">
                <button
                  onClick={() => handleModalOpen("register")}
                  className="w-full flex items-center justify-center text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition duration-200 px-4 py-3 rounded-lg border border-blue-200"
                >
                  <FaUser className="mr-2 text-sm" />
                  Register
                </button>
                <button
                  onClick={() => handleModalOpen("login")}
                  className="w-full flex items-center justify-center bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition duration-200 shadow-sm"
                >
                  <FaSignInAlt className="mr-2 text-sm" />
                  Login
                </button>
              </div>
            </nav>
          </div>
        </div>
      </header>

      {/* Overlay for mobile menu */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-25 z-40 lg:hidden"
          onClick={closeMobileMenu}
        />
      )}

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
