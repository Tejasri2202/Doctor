"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import {
  FaSearch,
  FaUserMd,
  FaStethoscope,
  FaMapMarkerAlt,
  FaCheckCircle,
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
      className="relative w-full mb-6 min-h-[600px] lg:min-h-[700px] bg-gray-50"
    >
      <div className="container mx-auto px-4 md:px-6 py-4 md:py-8">
        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12 max-w-7xl mx-auto">
          {/* Left Section */}
          <div className="w-full lg:w-1/2 space-y-6">
            {/* Trust Badge */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-block"
            >
              <div className="bg-blue-50 border border-blue-200 rounded-full px-4 py-2 inline-block">
                <p className="text-blue-600 font-medium text-sm">
                  Trusted by 10,000+ patients
                </p>
              </div>
            </motion.div>

            {/* Hero Text */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="space-y-4"
            >
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-[1.1] mb-2">
                {" "}
                {/* Very tight line spacing */}
                Discover Health:{" "}
                <span className="relative">
                  <span className="bg-gradient-to-r from-blue-900 via-orange-900 to-orange-600 bg-clip-text text-transparent">
                    Find Your Trusted
                  </span>{" "}
                </span>{" "}
                Doctors Today
              </h1>

              <p className="text-lg text-gray-600 leading-relaxed">
                Dr. Bridge connects healthcare professionals and builds patient
                trust through our comprehensive, verified doctor discovery
                platform with advanced matching algorithms.
              </p>
            </motion.div>

            {/* Search Form */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white p-6 rounded-xl shadow-lg border border-gray-200"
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
                  Find Doctor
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
                  By Specialty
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
                  By Location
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
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors shadow-lg whitespace-nowrap hover:shadow-xl flex items-center gap-2"
                >
                  <FaSearch />
                  Search
                </button>
              </div>
            </motion.div>

            {/* Stats Cards */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-wrap gap-4"
            >
              {/* Blue Card */}
              <div className="bg-blue-100 rounded-lg px-4 py-3 flex-1 min-w-[120px]">
                <p className="font-bold text-blue-800 text-lg">500+</p>
                <p className="text-blue-600 text-sm">Verified Doctors</p>
              </div>

              {/* Orange Card */}
              <div className="bg-orange-100 rounded-lg px-4 py-3 flex-1 min-w-[120px]">
                <p className="font-bold text-orange-800 text-lg">25+</p>
                <p className="text-orange-600 text-sm">Medical Specialties</p>
              </div>

              {/* Green Card */}
              <div className="bg-green-100 rounded-lg px-4 py-3 flex-1 min-w-[120px]">
                <p className="font-bold text-green-800 text-lg">98%</p>
                <p className="text-green-600 text-sm">Patient Satisfaction</p>
              </div>
            </motion.div>
          </div>

          {/* Right Section - Modified with higher position and extended height */}
          <div className="w-full lg:w-1/2 relative -mt-6 lg:-mt-12">
            {" "}
            {/* Increased negative margin */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="relative w-full h-full"
            >
              {/* Main Image with Shadow - Extended height */}
              <div className="relative rounded-2xl overflow-hidden shadow-2xl h-[500px] lg:h-[600px]">
                {" "}
                {/* Increased height */}
                <Image
                  src="/img/doctor-banner2.jpg"
                  alt="Doctor with patient"
                  width={600}
                  height={700} // Increased height
                  className="object-cover w-full h-full" // Changed to fill container
                  priority
                />
              </div>

              {/* Floating Card */}
              <div className="absolute bottom-4 right-4 bg-white rounded-xl shadow-xl p-4 border border-gray-100">
                <div className="flex items-center gap-3">
                  {/* Circle Icon */}
                  <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center">
                    <FaCheckCircle className="text-white text-lg" />
                  </div>

                  {/* Text Content */}
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">
                      Verified Professional
                    </p>
                    <p className="text-gray-600 text-xs">Board Certified</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
