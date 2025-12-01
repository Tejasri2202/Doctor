"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import {
  FaSearch,
  FaUserMd,
  FaStethoscope,
  FaMapMarkerAlt,
  FaCheckCircle,
  FaChevronDown,
} from "react-icons/fa";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { getDoctors, getHomePageData } from "service/apiService";

// Specialty options
const specialties = [
  "Allergist/Immunologist",
  "Anesthesiologist",
  "Auryvedic and Homeopathy",
  "Cardiologist",
  "Critical Care Specialist",
  "Dentistry",
  "Dermatologist",
  "Endocrinologist",
  "ENT Specialist (Otolaryngologist)",
  "Gastroenterologist",
  "Gynecologist",
  "Hematologist",
  "Internist (Internal Medicine)",
  "Intensivist",
  "Laparoscopic Surgeon",
  "Medicine",
  "Neonatologist",
  "Nephrologist",
  "Neurologist",
  "Occupational Medicine Specialist",
  "Oncologist",
  "Ophthalmologist",
  "Orthopedic Surgeon",
  "Pathologist",
  "Pediatrician",
  "Physiotherapist",
  "Plastic Surgeon",
  "Psychiatrist",
  "Pulmonologist",
  "Radiologist",
  "Rheumatologist",
  "Surgeon",
  "Urologist",
  "Vascular & Endovascular Surgeon",
] as const;

interface Doctor {
  id: string;
  name: string;
  specialty: string;
}

export default function Hero() {
  const [searchType, setSearchType] = useState<
    "doctor" | "specialty" | "location"
  >("doctor");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [showDoctorSuggestions, setShowDoctorSuggestions] = useState(false);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoadingDoctors(true);
      try {
        const response = await getHomePageData();
        setDoctors(response.doctors || []);
      } catch (error) {
        console.error("Error fetching doctors:", error);
        setDoctors([]);
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, []);

  useEffect(() => {
    if (
      searchQuery.trim() &&
      searchType === "doctor" &&
      Array.isArray(doctors)
    ) {
      const query = searchQuery.toLowerCase();
      const filtered = doctors.filter((doctor) =>
        doctor.name.toLowerCase().includes(query)
      );
      setFilteredDoctors(filtered);
      setShowDoctorSuggestions(true);
    } else {
      setShowDoctorSuggestions(false);
    }
  }, [searchQuery, searchType, doctors]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowDoctorSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSearch = () => {
    if (searchType === "doctor" && searchQuery.trim()) {
      // For doctor search, we only use suggestions - no general search
      // If user presses enter without selecting a suggestion, do nothing
      return;
    } else if (searchType === "specialty" && selectedSpecialty) {
      if (selectedSpecialty === "General") {
        router.push(`/doctors/type/general`);
      } else {
        const slug = selectedSpecialty
          .replace(/[\u2013\u2014]/g, "-") // en/em dashes → hyphen
          .replace(/&/g, "_") // ampersand → underscore
          .replace(/\(/g, "-") // opening parenthesis → hyphen
          .replace(/\)/g, "") // closing parenthesis → removed
          .replace(/\//g, "-") // forward slashes → hyphen
          .replace(/\s+/g, "-") // spaces → hyphen
          .replace(/[^A-Za-z0-9-]/g, "") // remove remaining special chars but keep letters
          .replace(/-+/g, "-") // collapse multiple hyphens
          .replace(/^-|-$/g, ""); // trim hyphens from start/end

        router.push(`/doctors/specialty/${slug}`);
      }
    } else if (searchType === "location" && searchQuery.trim()) {
      router.push(`/doctors/location/${searchQuery.trim()}`);
    }
  };

  const handleSpecialtySelect = (specialty: string) => {
    setSelectedSpecialty(specialty);
    setIsDropdownOpen(false);
  };

  const handleDoctorSelect = (doctor: Doctor) => {
    setSearchQuery(doctor.name);
    setShowDoctorSuggestions(false);
    // Navigate directly to doctor's page
    router.push(`/doctors/${doctor.id}`);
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
              ref={searchRef}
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
                  {searchType === "specialty" ? (
                    // Specialty dropdown
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-left flex items-center justify-between"
                      >
                        <span
                          className={
                            selectedSpecialty
                              ? "text-gray-900"
                              : "text-gray-400"
                          }
                        >
                          {selectedSpecialty || "Select a specialty"}
                        </span>
                        <FaChevronDown
                          className={`text-gray-400 transition-transform ${
                            isDropdownOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {isDropdownOpen && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                          {specialties.map((specialty) => (
                            <button
                              key={specialty}
                              type="button"
                              onClick={() => handleSpecialtySelect(specialty)}
                              className="w-full px-4 py-3 text-left hover:bg-blue-50 hover:text-blue-600 transition-colors"
                            >
                              {specialty}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    // Regular text input for doctor name or location
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaSearch className="text-gray-400" />
                      </div>
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onFocus={() =>
                          searchType === "doctor" &&
                          setShowDoctorSuggestions(true)
                        }
                        placeholder={
                          searchType === "doctor"
                            ? "Search by doctor name"
                            : "Search by location"
                        }
                        className="pl-10 pr-4 py-3 w-full rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                        onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                      />

                      {/* Loading indicator for doctor search */}
                      {loadingDoctors && searchType === "doctor" && (
                        <div className="absolute right-3 top-3.5">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        </div>
                      )}

                      {/* Doctor suggestions dropdown */}
                      {searchType === "doctor" &&
                        showDoctorSuggestions &&
                        filteredDoctors.length > 0 && (
                          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                            {filteredDoctors.map((doctor) => (
                              <button
                                key={doctor.id}
                                type="button"
                                onClick={() => handleDoctorSelect(doctor)}
                                className="w-full px-4 py-3 text-left hover:bg-blue-50 hover:text-blue-600 transition-colors flex items-center gap-2"
                              >
                                <FaUserMd className="text-gray-400" />
                                {doctor.name}
                                {doctor.specialty
                                  ? ` - ${doctor.specialty}`
                                  : ""}
                              </button>
                            ))}
                          </div>
                        )}

                      {/* No results message */}
                      {searchType === "doctor" &&
                        showDoctorSuggestions &&
                        searchQuery.trim() &&
                        filteredDoctors.length === 0 &&
                        !loadingDoctors && (
                          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4">
                            <p className="text-gray-500">
                              No doctors found matching "{searchQuery}"
                            </p>
                          </div>
                        )}
                    </div>
                  )}
                </div>
                <button
                  onClick={handleSearch}
                  disabled={
                    (searchType === "specialty" && !selectedSpecialty) ||
                    (searchType !== "specialty" && !searchQuery.trim())
                  }
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition-colors shadow-lg whitespace-nowrap hover:shadow-xl flex items-center gap-2"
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
                  src="/img/hero-image.jpeg"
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
