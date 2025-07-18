"use client";

import { useState } from "react";
import Link from "next/link";
import { FaUser, FaSignInAlt } from "react-icons/fa";
import Image from "next/image";
import DoctorRegistrationModal from "./DoctorRegistrationModal";
import DoctorLoginModal from "./DoctorLoginModal";

export default function Header() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  return (
    <>
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          {/* Logo */}
          <Link href="/#home" className="flex items-center space-x-3">
            <div className="bg-blue-100 p-1.5 rounded-full shadow-md">
              <Image
                src="/img/doctor-logo.png"
                alt="MedConnect Logo"
                width={50}
                height={50}
                priority
                className="rounded-full"
              />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
              {<span className="text-blue-600">Dr</span>}
              <span className="ml-1 text-gray-900 font-extrabold">Bridge</span>
            </h1>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link
              href="/#faqs"
              className="text-gray-700 hover:text-blue-600 transition"
            >
              FAQ's
            </Link>
            <Link
              href="/#howitworks"
              className="text-gray-700 hover:text-blue-600 transition"
            >
              About Us
            </Link>
            <Link
              href="/#contact"
              className="text-gray-700 hover:text-blue-600 transition"
            >
              Contact Us
            </Link>
            <div className="flex items-center space-x-4 ml-6">
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center text-blue-600 hover:text-blue-800 transition"
              >
                <FaUser className="mr-1" />
                Register
              </button>
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="flex items-center bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                <FaSignInAlt className="mr-2" />
                Login
              </button>
            </div>
          </nav>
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
