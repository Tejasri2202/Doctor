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
} from "react-icons/fa";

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
  name: string;
  location: Location[];
  image: string;
  specialty?: string;
  gender?: string;
}

export default function AllDoctorsPage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const router = useRouter();
  const { type } = use(params);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchName, setSearchName] = useState("");
  const [searchSpecialty, setSearchSpecialty] = useState("");
  const [searchGender, setSearchGender] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const doctorsPerPage = 8;

  useEffect(() => {
    if (type !== "general" && type !== "specialist") {
      router.replace("/");
      return;
    }

    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const res = await axios.get("/api/doctors", {
          params: { type },
        });
        setDoctors(res.data || []);
        setFilteredDoctors(res.data || []);
      } catch (err) {
        console.error("Error fetching doctors", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, [type, router]);

  const searchInLocations = (doctor: Doctor, searchTerm: string): boolean => {
    const lowerSearchTerm = searchTerm.toLowerCase();

    if (doctor.location && doctor.location.length > 0) {
      return doctor.location.some(
        (loc) =>
          loc.address?.toLowerCase().includes(lowerSearchTerm) ||
          loc.city?.toLowerCase().includes(lowerSearchTerm) ||
          loc.country?.toLowerCase().includes(lowerSearchTerm)
      );
    }

    return false;
  };

  useEffect(() => {
    let filtered = [...doctors];

    if (searchName.trim()) {
      filtered = filtered.filter((doc) =>
        doc.name.toLowerCase().includes(searchName.toLowerCase())
      );
    }

    if (type === "specialist" && searchSpecialty.trim()) {
      filtered = filtered.filter((doc) =>
        doc.specialty?.toLowerCase().includes(searchSpecialty.toLowerCase())
      );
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
  }, [
    searchName,
    searchSpecialty,
    searchGender,
    searchLocation,
    doctors,
    type,
  ]);

  const indexOfLast = currentPage * doctorsPerPage;
  const indexOfFirst = indexOfLast - doctorsPerPage;
  const currentDoctors = filteredDoctors.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredDoctors.length / doctorsPerPage);

  const getDisplayLocation = (doctor: Doctor): string => {
    if (doctor.location && doctor.location.length > 0) {
      const loc = doctor.location[0];
      return `${loc.address}, ${loc.country}`;
    }
    return "Location not specified";
  };

  const clearFilters = () => {
    setSearchName("");
    setSearchSpecialty("");
    setSearchGender("");
    setSearchLocation("");
  };

  const hasActiveFilters =
    searchName || searchSpecialty || searchGender || searchLocation;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full mb-6">
            {type === "specialist" ? (
              <FaStethoscope className="text-white text-2xl" />
            ) : (
              <FaUserMd className="text-white text-2xl" />
            )}
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-800 bg-clip-text text-transparent mb-4">
            {type === "specialist"
              ? "Medical Specialists"
              : "General Practitioners"}
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            {type === "specialist"
              ? "Connect with certified medical specialists for expert care tailored to your specific health needs"
              : "Find experienced general practitioners providing comprehensive healthcare services in your area"}
          </p>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Main Search */}
            <div className="flex-1">
              <div className="relative">
                <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search doctors by name..."
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center justify-center px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                showFilters || hasActiveFilters
                  ? "bg-blue-600 text-white shadow-lg"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              <FaFilter className="mr-2" />
              Filters
              {hasActiveFilters && (
                <span className="ml-2 bg-white text-blue-600 text-xs rounded-full px-2 py-1 font-bold">
                  {
                    [
                      searchName,
                      searchSpecialty,
                      searchGender,
                      searchLocation,
                    ].filter(Boolean).length
                  }
                </span>
              )}
            </button>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {type === "specialist" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Specialty
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Cardiology, Dermatology"
                      value={searchSpecialty}
                      onChange={(e) => setSearchSpecialty(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <input
                    type="text"
                    placeholder="Address, city, or country"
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
                    {filteredDoctors.length} doctor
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
              Finding the best doctors for you...
            </p>
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-6">
              <FaUserMd className="text-gray-400 text-2xl" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No doctors found
            </h3>
            <p className="text-gray-600 mb-6">
              We couldn't find any doctors matching your search criteria.
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-200"
              >
                Clear filters and show all doctors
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
                      src={doc.image}
                      alt={doc.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    {type === "specialist" && doc.specialty && (
                      <div className="absolute top-4 left-4">
                        <span className="bg-blue-600 text-white text-sm font-medium px-3 py-1.5 rounded-full shadow-lg backdrop-blur-sm">
                          {doc.specialty}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors duration-200">
                      {doc.name}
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
                        className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                          currentPage === pageNum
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
