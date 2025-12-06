"use client";
import { useEffect, useState, use } from "react";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaMapMarkerAlt,
  FaArrowRight,
  FaSearch,
  FaFilter,
  FaUserMd,
  FaStethoscope,
  FaArrowLeft,
} from "react-icons/fa";
import { specialties } from "@constants/common";


interface Location {
  address: string;
  city: string;
  country: string;
  state: string;
  zipcode: string;
  createdAt: string;
  _id: string;
}

interface Doctor {
  id: string;
  firstName: string;
  lastName: string;
  locations: Location[];
  image: string;
  specialty?: string;
  gender?: string;
}

export default function SpecialtyDoctorsPage({
  params,
}: {
  params: Promise<{ specialty: string }>;
}) {
  const router = useRouter();
  const { specialty } = use(params);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchName, setSearchName] = useState("");
  const [searchGender, setSearchGender] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const doctorsPerPage = 8;

  useEffect(() => {
    const fetchDoctorsBySpecialty = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/api/doctor-specialty/${specialty}`);
        setDoctors(res.data || []);
        setFilteredDoctors(res.data || []);
      } catch (err) {
        console.error("Error fetching doctors by specialty", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctorsBySpecialty();
  }, [specialty]);

  // Get full name by combining firstName and lastName
  const getFullName = (doctor: Doctor): string => {
    return `${doctor.firstName} ${doctor.lastName}`;
  };

  const searchInLocations = (doctor: Doctor, searchTerm: string): boolean => {
    const lowerSearchTerm = searchTerm.toLowerCase();

    if (doctor.locations && doctor.locations.length > 0) {
      return doctor.locations.some(
        (loc) =>
          loc.address?.toLowerCase().includes(lowerSearchTerm) ||
          loc.city?.toLowerCase().includes(lowerSearchTerm) ||
          loc.country?.toLowerCase().includes(lowerSearchTerm) ||
          loc.state?.toLowerCase().includes(lowerSearchTerm)
      );
    }

    return false;
  };

  useEffect(() => {
    let filtered = [...doctors];

    if (searchName.trim()) {
      filtered = filtered.filter((doc) => {
        const fullName = getFullName(doc).toLowerCase();
        return fullName.includes(searchName.toLowerCase());
      });
    }

    if (searchGender) {
      filtered = filtered.filter((doc) => {
        const docGender = doc.gender?.toLowerCase() || "";
        const selectedGender = searchGender.toLowerCase();
        return docGender === selectedGender;
      });
    }

    if (searchLocation.trim()) {
      filtered = filtered.filter((doc) =>
        searchInLocations(doc, searchLocation)
      );
    }

    setFilteredDoctors(filtered);
    setCurrentPage(1);
  }, [searchName, searchGender, searchLocation, doctors]);

  const indexOfLast = currentPage * doctorsPerPage;
  const indexOfFirst = indexOfLast - doctorsPerPage;
  const currentDoctors = filteredDoctors.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredDoctors.length / doctorsPerPage);

  const getDisplayLocation = (doctor: Doctor): string => {
    if (doctor.locations && doctor.locations.length > 0) {
      const loc = doctor.locations[0];
      // Display address and state as requested
      return `${loc.address}, ${loc.state}`;
    }
    return "Location not specified";
  };

  const clearFilters = () => {
    setSearchName("");
    setSearchGender("");
    setSearchLocation("");
  };

  const hasActiveFilters = searchName || searchGender || searchLocation;

  // Function to format specialty slug back to readable display format
  // Converts "ENT-Specialist-Otolaryngologist" → "ENT Specialist (Otolaryngologist)"
  const formatSpecialtyForDisplay = (specialtySlug: string): string => {
    if (!specialtySlug) return "";

    // Try to find the original specialty from the constants
    const originalSpecialty = specialties.find(s => {
      // Convert source specialty to slug format for comparison
      const slug = s
        .replace(/[\u2013\u2014]/g, "-") // en/em dashes → hyphen
        .replace(/&/g, "_") // ampersand → underscore
        .replace(/\(/g, "-") // opening parenthesis → hyphen
        .replace(/\)/g, "") // closing parenthesis → removed
        .replace(/\//g, "-") // forward slashes → hyphen
        .replace(/\s+/g, "-") // spaces → hyphen
        .replace(/[^A-Za-z0-9-]/g, "") // remove remaining special chars but keep letters
        .replace(/-+/g, "-") // collapse multiple hyphens
        .replace(/^-|-$/g, ""); // trim hyphens from start/end

      return slug === specialtySlug;
    });

    // If found in constants, return the original readable format
    if (originalSpecialty) {
      return originalSpecialty;
    }

    // Fallback: Basic formatting if not found in constants
    // This shouldn't happen in normal cases, but provides a safety net
    return specialtySlug
      .replace(/_/g, " & ") // underscore → ampersand with spaces
      .replace(/-/g, " ") // hyphens → spaces
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // Look up the original specialty name from the constants
  const originalSpecialty = specialties.find(s => {
    // Convert source specialty to slug format for comparison
    const slug = s
      .replace(/[\u2013\u2014]/g, "-") // en/em dashes → hyphen
      .replace(/&/g, "_") // ampersand → underscore
      .replace(/\(/g, "-") // opening parenthesis → hyphen
      .replace(/\)/g, "") // closing parenthesis → removed
      .replace(/\//g, "-") // forward slashes → hyphen
      .replace(/\s+/g, "-") // spaces → hyphen
      .replace(/[^A-Za-z0-9-]/g, "") // remove remaining special chars but keep letters
      .replace(/-+/g, "-") // collapse multiple hyphens
      .replace(/^-|-$/g, ""); // trim hyphens from start/end

    return slug === specialty;
  });

  // Use the original name if found, otherwise fall back to the formatted version
  const formattedSpecialty = originalSpecialty || decodeURIComponent(specialty)
    .replace(/-/g, " ")
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 py-2 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-4">
          <p className="text-4xl mt-3 md:text-3xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-800 bg-clip-text text-transparent mb-4">
            {formattedSpecialty}
          </p>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Main Searrrh */}
            <div className="flex-1">
              <div className="relative">
                <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder={`Search ${formattedSpecialty.toLowerCase()} doctors by name...`}
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center justify-center px-6 py-3 rounded-xl font-medium transition-all duration-200 ${showFilters || hasActiveFilters
                ? "bg-blue-600 text-white shadow-lg"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
            >
              <FaFilter className="mr-2" />
              Filters
              {hasActiveFilters && (
                <span className="ml-2 bg-white text-blue-600 text-xs rounded-full px-2 py-1 font-bold">
                  {
                    [searchName, searchGender, searchLocation].filter(Boolean)
                      .length
                  }
                </span>
              )}
            </button>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <input
                    type="text"
                    placeholder="Address, city, state, or country"
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Gender
                  </label>
                  <select
                    value={searchGender}
                    onChange={(e) => setSearchGender(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  >
                    <option value="">All Genders</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              {hasActiveFilters && (
                <div className="mt-4 flex justify-between items-center">
                  <p className="text-sm text-gray-600">
                    {filteredDoctors.length} {formattedSpecialty.toLowerCase()}{" "}
                    specialist
                    {filteredDoctors.length !== 1 ? "s" : ""} found
                  </p>
                  <button
                    onClick={clearFilters}
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-4">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <p className="text-gray-600 text-lg">
              Finding the best {formattedSpecialty.toLowerCase()} specialists...
            </p>
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-6">
              <FaStethoscope className="text-gray-400 text-2xl" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No {formattedSpecialty.toLowerCase()} specialists found
            </h3>
            <p className="text-gray-600 mb-6">
              We couldn't find any {formattedSpecialty.toLowerCase()}{" "}
              specialists matching your search criteria.
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-200"
              >
                Clear filters and show all specialists
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {currentDoctors.map((doc) => (
                <div
                  key={doc.id}
                  className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-blue-200 hover:-translate-y-1"
                >
                  <div className="relative h-56 overflow-hidden">
                    <Image
                      src={doc.image || "/img/doctor-default-avatar.png"}
                      alt={getFullName(doc)}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    {doc.specialty && (
                      <div className="absolute top-4 left-4">
                        <span className="bg-blue-600 text-white text-sm font-medium px-3 py-1.5 rounded-full shadow-lg backdrop-blur-sm">
                          {formatSpecialtyForDisplay(doc.specialty)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors duration-200">
                      {getFullName(doc)}
                    </h3>

                    <div className="flex items-start text-gray-600 text-sm mb-4">
                      <FaMapMarkerAlt className="mr-2 mt-0.5 text-blue-500 flex-shrink-0" />
                      <span className="line-clamp-2">
                        {getDisplayLocation(doc)}
                      </span>
                    </div>

                    <Link
                      href={`/doctors/${doc.id}`}
                      className="inline-flex items-center text-blue-600 hover:text-blue-800 font-semibold group/link transition-colors duration-200"
                    >
                      View Profile
                      <FaArrowRight className="ml-2 group-hover/link:translate-x-1 transition-transform duration-200" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center mt-12 space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  Previous
                </button>

                <div className="flex space-x-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${currentPage === pageNum
                          ? "bg-blue-600 text-white shadow-lg"
                          : "bg-white text-gray-700 border border-gray-300 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300"
                          }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() =>
                    setCurrentPage(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
