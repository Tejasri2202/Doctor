"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import {
  FaSearch,
  FaUserMd,
  FaStethoscope,
  FaMapMarkerAlt,
} from "react-icons/fa";
import { useState } from "react";

export default function Hero() {
  const [searchType, setSearchType] = useState("doctor");
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = () => {
    console.log(`Searching ${searchType}: ${searchQuery}`);
  };

  return (
    <section
      id="home"
      className="relative w-full mb-6 min-h-[600px] lg:min-h-[700px]"
    >
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/img/doctor-banner2.jpeg"
          alt="Doctor with patient"
          fill
          className="object-cover"
          priority
        />
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 via-blue-800/70 to-blue-700/60" />
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-10 py-8 md:py-16">
        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12 max-w-7xl mx-auto">
          {/* Left side - Text and search */}
          <div className="w-full lg:w-3/5 space-y-6 lg:pr-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              <h3 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-tight text-center lg:text-left drop-shadow-lg">
                Discover Health: Find Your Trusted{" "}
                <span className="text-blue-300">Doctors </span> Today{" "}
              </h3>
              <p className="text-sm sm:text-base lg:text-lg text-blue-50 text-center lg:text-left drop-shadow-md">
                Collaborate, exchange insights, and stay ahead in the field with
                verified peers across specialties. DrBridge makes it easy to
                build lasting professional relationships, share clinical
                experiences, and enhance patient outcomes through collaboration.
              </p>
            </motion.div>

            {/* Search component */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white/95 backdrop-blur-sm p-4 sm:p-6 rounded-xl shadow-2xl border border-white/20"
            >
              {/* Search type tabs */}
              <div className="flex mb-4 border-b border-gray-200">
                <button
                  onClick={() => setSearchType("doctor")}
                  className={`flex-1 py-3 px-2 font-medium text-sm flex items-center justify-center gap-2 border-b-2 transition-colors ${
                    searchType === "doctor"
                      ? "text-blue-600 border-blue-600"
                      : "text-gray-500 border-transparent hover:text-gray-700"
                  }`}
                >
                  <FaUserMd />
                  Doctor
                </button>
                <button
                  onClick={() => setSearchType("specialty")}
                  className={`flex-1 py-3 px-2 font-medium text-sm flex items-center justify-center gap-2 border-b-2 transition-colors ${
                    searchType === "specialty"
                      ? "text-blue-600 border-blue-600"
                      : "text-gray-500 border-transparent hover:text-gray-700"
                  }`}
                >
                  <FaStethoscope />
                  Specialty
                </button>
                <button
                  onClick={() => setSearchType("location")}
                  className={`flex-1 py-3 px-2 font-medium text-sm flex items-center justify-center gap-2 border-b-2 transition-colors ${
                    searchType === "location"
                      ? "text-blue-600 border-blue-600"
                      : "text-gray-500 border-transparent hover:text-gray-700"
                  }`}
                >
                  <FaMapMarkerAlt />
                  Location
                </button>
              </div>

              {/* Search input */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaSearch className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      searchType === "doctor"
                        ? "Search by doctor name"
                        : searchType === "specialty"
                        ? "Search by medical specialty"
                        : "Search by city or zip code"
                    }
                    className="pl-10 pr-4 py-3 w-full rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  />
                </div>
                <button
                  onClick={handleSearch}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors shadow-lg whitespace-nowrap hover:shadow-xl"
                >
                  Search
                </button>
              </div>
            </motion.div>

            {/* Quick stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-wrap justify-center lg:justify-start gap-4 sm:gap-6"
            >
              <div className="flex items-center gap-3 bg-white/20 backdrop-blur-sm rounded-lg px-4 py-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <FaUserMd className="text-blue-600" />
                </div>
                <div>
                  <p className="font-bold text-white text-lg">100+</p>
                  <p className="text-xs sm:text-sm text-blue-100">
                    Verified Doctors
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-white/20 backdrop-blur-sm rounded-lg px-4 py-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <FaStethoscope className="text-blue-600" />
                </div>
                <div>
                  <p className="font-bold text-white text-lg">20+</p>
                  <p className="text-xs sm:text-sm text-blue-100">
                    Specialties
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
