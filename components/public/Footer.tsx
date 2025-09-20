import Link from "next/link";
import Image from "next/image";
import { FaFacebook,  FaTwitter, FaLinkedin, FaInstagram } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import {
  COMPANY_ADDRESS,
  COPYRIGHT,
  SUPPORT_EMAIL,
  SUPPORT_PHONE,
  WEB_CORNER_NAME,
  WEB_CORNER_URL,
} from "@constants/common";

export default function Footer() {
  return (
    <footer className="relative bg-gradient-to-br from-blue-800 via-blue-900 to-blue-900 text-white overflow-hidden">
      {/* Medical-themed background elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-24 h-24 bg-blue-300 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-20 h-20 bg-blue-400 rounded-full blur-xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/3 w-16 h-16 bg-blue-200 rounded-full blur-lg animate-pulse delay-500"></div>
      </div>

      <div className="relative z-10 px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {/* Column 1 - About */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white mb-3">
              About Dr. Bridge
            </h4>
            <p className="text-blue-100 text-sm leading-relaxed">
              Connecting healthcare professionals and patients through
              our comprehensive doctor discovery and referral platform.
            </p>
          </div>

          {/* Column 2 - Quick Links   */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white mb-6">
              Quick Links
            </h4>
            <div className="space-y-3">
              <Link
                href="/#howitworks"
                className="block text-blue-100 hover:text-white transition-colors duration-300 text-sm hover:translate-x-1 transform transition-transform"
              >
                About
              </Link>
              <Link
                href="/#team"
                className="block text-blue-100 hover:text-white transition-colors duration-300 text-sm hover:translate-x-1 transform transition-transform"
              >
                Specialists
              </Link>
              <Link
                href="/terms"
                className="block text-blue-100 hover:text-white transition-colors duration-300 text-sm hover:translate-x-1 transform transition-transform"
              >
                Terms of Service
              </Link>
              <Link
                href="/privacy"
                className="block text-blue-100 hover:text-white transition-colors duration-300 text-sm hover:translate-x-1 transform transition-transform"
              >
                Privacy Policy
              </Link>
              <Link
                href="/subscription"
                className="block text-blue-100 hover:text-white transition-colors duration-300 text-sm hover:translate-x-1 transform transition-transform"
              >
                Susbscription Plans
              </Link>
              <Link
                href="/cancellationandrefund"
                className="block text-blue-100 hover:text-white transition-colors duration-300 text-sm hover:translate-x-1 transform transition-transform"
              >
                Cancellation & Refund Policy
              </Link>
            </div>
          </div>

          {/* Column 3 - Contact Info */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white mb-6">
              Contact Info
            </h4>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <p className="text-blue-100 text-sm">{SUPPORT_PHONE}</p>
              </div>

              <div className="flex items-center space-x-3">
                <p className="text-blue-100 text-sm">{SUPPORT_EMAIL}</p>
              </div>
              <div className="flex items-center space-x-3">
                <div>
                  <p className="text-blue-100 text-sm">{COMPANY_ADDRESS}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Column 4 - Follow Us */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white mb-6">Follow Us</h4>
            <div className="flex space-x-4">
              <a
                href="#"
                className="group p-3 rounded-full bg-blue-800/50 border border-blue-600/30 hover:border-blue-400 hover:bg-blue-600/30 transition-all duration-300 transform hover:scale-110"
              >
                <FaInstagram className="w-5 h-5 text-blue-200 group-hover:text-white transition-colors duration-300" />
              </a>
              <a
                href="#"
                className="group p-3 rounded-full bg-blue-800/50 border border-blue-600/30 hover:border-blue-400 hover:bg-blue-600/30 transition-all duration-300 transform hover:scale-110"
              >
                <FaFacebook className="w-5 h-5 text-blue-200 group-hover:text-white transition-colors duration-300" />
              </a>
              <a
                href="#"
                className="group p-3 rounded-full bg-blue-800/50 border border-blue-600/30 hover:border-blue-400 hover:bg-blue-600/30 transition-all duration-300 transform hover:scale-110"
              >
                <FaLinkedin className="w-5 h-5 text-blue-200 group-hover:text-white transition-colors duration-300" />
              </a>
              <a
                href="#"
                className="group p-3 rounded-full bg-blue-800/50 border border-blue-600/30 hover:border-blue-400 hover:bg-blue-600/30 transition-all duration-300 transform hover:scale-110"
              >
                <FaXTwitter  className="w-5 h-5 text-blue-200 group-hover:text-white transition-colors duration-300" />
              </a>
            </div>
          </div>
        </div>

        {/* Copyright Section */}
        <div className="border-t border-blue-600/30 mt-12 pt-8">
          <div className="text-center">
            <p className="text-blue-200 text-sm flex flex-col sm:flex-row items-center justify-center space-x-1">
              <span>{COPYRIGHT}</span>
              <span className="hidden sm:inline">|</span>
              <a
                href={WEB_CORNER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:underline mt-1 sm:mt-0"
              >
                Made by {WEB_CORNER_NAME}
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
