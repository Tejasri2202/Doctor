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
    <section id="home" className="relative w-full bg-blue-200 mb-6">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-250 to-blue-200 z-0" />

      <div className="container mx-auto px-4 md:px-6 relative z-10 py-4 md:py-8">
        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12 max-w-7xl mx-auto">
          {/* Left side - Text and search */}
          <div className="w-full lg:w-1/2 space-y-6 lg:pr-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-800 leading-tight text-center lg:text-left">
                Find the Perfect{" "}
                <span className="text-blue-600">Healthcare Provider</span>
              </h1>
              <p className="text-base sm:text-lg text-gray-700 text-center lg:text-left">
                Connect with trusted doctors and specialists in your area.
                Quality care is just a search away.
              </p>
            </motion.div>

            {/* Search component */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white p-4 sm:p-6 rounded-xl shadow-lg border border-gray-100"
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
                    className="pl-10 pr-4 py-3 w-full rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  />
                </div>
                <button
                  onClick={handleSearch}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors shadow-md whitespace-nowrap"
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
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <FaUserMd className="text-blue-600" />
                </div>
                <div>
                  <p className="font-bold text-gray-800">200+</p>
                  <p className="text-xs sm:text-sm text-gray-600">
                    Verified Doctors
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <FaStethoscope className="text-blue-600" />
                </div>
                <div>
                  <p className="font-bold text-gray-800">50+</p>
                  <p className="text-xs sm:text-sm text-gray-600">
                    Specialties
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right side - Image only (hidden on mobile, shown on larger screens) */}
          <div className="hidden lg:block lg:w-1/2 relative">
            <div className="relative w-full h-[400px] xl:h-[500px]">
              {/* Image container */}
              <div className="w-full h-full overflow-hidden rounded-xl">
                <Image
                  src={"/img/doctor-banner2.png"}
                  alt="Doctor with patient"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
