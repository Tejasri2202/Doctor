import Link from "next/link";
import Image from "next/image";
import { FaFacebook, FaTwitter, FaLinkedin, FaInstagram } from "react-icons/fa";

export default function Footer() {
  const links = [
    {
      title: "About Us",
      links: [
        { label: "Team", href: "/#team" },
        { label: "FAQ", href: "/#faqs" },
      ],
    },
    {
      title: "Services",
      links: [
        { label: "How it Works", href: "/#howitworks" },
        { label: "Patient Guides", href: "#" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/privacy-policy" },
        { label: "Terms of Service", href: "/terms" },
      ],
    },
  ];

  return (
    <footer className="relative bg-gradient-to-br from-slate-900 to-slate-800 text-white overflow-hidden">
      {/* Subtle medical-themed background */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-20 h-20 bg-blue-500 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-16 h-16 bg-blue-400 rounded-full blur-xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
          {/* Left - Brand */}
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500 rounded-full blur-sm opacity-30"></div>
              <div className="relative bg-gradient-to-br from-blue-100 to-blue-50 p-2 rounded-full">
                <Image
                  src="/img/doctor-logo.png"
                  alt="MedConnect Logo"
                  width={50}
                  height={50}
                  priority
                  className="rounded-full"
                />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                Dr Bridge
              </h3>
              <p className="text-xs text-gray-400">Connecting Healthcare</p>
            </div>
          </div>

          {/* Center - Navigation */}
          <div className="flex flex-wrap gap-8 text-sm">
            <a
              href="/#howitworks"
              className="text-gray-300 hover:text-white transition-colors duration-300 relative group"
            >
              About
              <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-blue-500 group-hover:w-full transition-all duration-300"></span>
            </a>
            <a
              href="/#team"
              className="text-gray-300 hover:text-white transition-colors duration-300 relative group"
            >
              Specialists
              <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-blue-500 group-hover:w-full transition-all duration-300"></span>
            </a>
            <a
              href="/#contact"
              className="text-gray-300 hover:text-white transition-colors duration-300 relative group"
            >
              Contact
              <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-blue-500 group-hover:w-full transition-all duration-300"></span>
            </a>
            <a
              href="#"
              className="text-gray-300 hover:text-white transition-colors duration-300 relative group"
            >
              Privacy
              <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-blue-500 group-hover:w-full transition-all duration-300"></span>
            </a>
          </div>

          {/* Right - Social & Copyright */}
          <div className="flex flex-col lg:items-end gap-4">
            <div className="flex space-x-3">
              <a
                href="#"
                className="p-2 rounded-full bg-slate-800/50 border border-slate-700/50 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all duration-300"
              >
                <svg
                  className="w-4 h-4 text-gray-400 hover:text-blue-400"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                </svg>
              </a>
              <a
                href="#"
                className="p-2 rounded-full bg-slate-800/50 border border-slate-700/50 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all duration-300"
              >
                <svg
                  className="w-4 h-4 text-gray-400 hover:text-blue-400"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
            </div>

            <p className="text-gray-400 text-xs">
              © {new Date().getFullYear()} Dr Bridge. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
