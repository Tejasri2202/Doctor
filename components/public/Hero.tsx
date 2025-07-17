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
    <section id="home" className="relative w-full bg-white">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-white z-0" />

      <div className="container mx-auto px-2 pt-16 pb-4 md:py-24 lg:py-32 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          {/* Left side - Text and search */}
          <div className="lg:w-1/2 space-y-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                Find the Perfect{" "}
                <span className="text-blue-600">Healthcare Provider</span>
              </h1>
              <p className="text-lg text-gray-600">
                Connect with trusted doctors and specialists in your area.
                Quality care is just a search away.
              </p>
            </motion.div>

            {/* Search component */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
            >
              {/* Search type tabs */}
              <div className="flex mb-4">
                <button
                  onClick={() => setSearchType("doctor")}
                  className={`flex-1 py-2 font-medium text-sm flex items-center justify-center gap-2 ${
                    searchType === "doctor" ? "text-blue-600" : "text-gray-500"
                  }`}
                >
                  <FaUserMd />
                  Doctor
                </button>
                <button
                  onClick={() => setSearchType("specialty")}
                  className={`flex-1 py-2 font-medium text-sm flex items-center justify-center gap-2 ${
                    searchType === "specialty"
                      ? "text-blue-600"
                      : "text-gray-500"
                  }`}
                >
                  <FaStethoscope />
                  Specialty
                </button>
                <button
                  onClick={() => setSearchType("location")}
                  className={`flex-1 py-2 font-medium text-sm flex items-center justify-center gap-2 ${
                    searchType === "location"
                      ? "text-blue-600"
                      : "text-gray-500"
                  }`}
                >
                  <FaMapMarkerAlt />
                  Location
                </button>
              </div>

              {/* Search input */}
              <div className="flex flex-col sm:flex-row gap-4">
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
              className="flex flex-wrap gap-6 pt-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <FaUserMd className="text-blue-600" />
                </div>
                <div>
                  <p className="font-bold text-gray-900">200+</p>
                  <p className="text-sm text-gray-500">Verified Doctors</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <FaStethoscope className="text-blue-600" />
                </div>
                <div>
                  <p className="font-bold text-gray-900">50+</p>
                  <p className="text-sm text-gray-500">Specialties</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right side - Image with blue background */}
          <div className="lg:w-1/2 relative">
            <div className="relative w-full h-full min-h-[400px]">
              {/* Blue background shape */}
              <div className="absolute inset-0 bg-blue-600 rounded-tl-[100px] rounded-br-[100px] -rotate-2 transform scale-105" />

              {/* Image container */}
              <div className="absolute inset-0 overflow-hidden rounded-tl-[100px] rounded-br-[100px] rotate-2 transform scale-95 shadow-xl">
                <Image
                  src={"/img/doctor-banner3.jpeg"}
                  //src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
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
