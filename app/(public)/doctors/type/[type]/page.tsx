"use client";
import { useEffect, useState, use } from "react";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaMapMarkerAlt, FaArrowRight } from "react-icons/fa";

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
  location: Location[]; // This is actually an array of location objects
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
  // const type = params.type;
  const { type } = use(params);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchName, setSearchName] = useState("");
  const [searchSpecialty, setSearchSpecialty] = useState("");
  const [searchGender, setSearchGender] = useState("");
  const [searchLocation, setSearchLocation] = useState("");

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

  // Helper function to search in locations array
  const searchInLocations = (doctor: Doctor, searchTerm: string): boolean => {
    const lowerSearchTerm = searchTerm.toLowerCase();

    // Search in the locations array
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
        // Fix: Ensure both values are lowercase for comparison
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

  // Helper function to display location
  const getDisplayLocation = (doctor: Doctor): string => {
    if (doctor.location && doctor.location.length > 0) {
      const loc = doctor.location[0]; // Show first location
      return `${loc.address}, ${loc.country}`;
    }
    return "Location not specified";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-5xl font-extrabold text-gray-900">
            {type === "specialist" ? "Specialists" : "General Doctors"}
          </h1>
          <p className="text-lg text-gray-600 mt-3">
            {type === "specialist"
              ? "Browse our certified medical specialists"
              : "Find trusted general practitioners near you"}
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          <input
            type="text"
            placeholder="Search by name"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            className="px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white w-64"
          />

          {type === "specialist" && (
            <input
              type="text"
              placeholder="Search by specialty"
              value={searchSpecialty}
              onChange={(e) => setSearchSpecialty(e.target.value)}
              className="px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white w-64"
            />
          )}

          <input
            type="text"
            placeholder="Search by location (address, city, country)"
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
            className="px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white w-72"
          />

          <select
            value={searchGender}
            onChange={(e) => setSearchGender(e.target.value)}
            className="px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white w-48"
          >
            <option value="">All Genders</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* Doctor Cards */}
        {loading ? (
          <p className="text-center text-gray-600 text-lg">Loading...</p>
        ) : filteredDoctors.length === 0 ? (
          <div className="text-center text-gray-500 text-lg">
            No doctors found matching your filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {currentDoctors.map((doc) => (
              <div
                key={doc.id}
                className="bg-white rounded-2xl shadow-md hover:shadow-lg transition duration-300 overflow-hidden"
              >
                <div className="relative h-56 w-full">
                  <Image
                    src={doc.image}
                    alt={doc.name}
                    fill
                    className="object-cover"
                  />
                  {type === "specialist" && doc.specialty && (
                    <span className="absolute bottom-3 left-3 bg-blue-600 text-white text-sm px-3 py-1 rounded-full shadow-md">
                      {doc.specialty}
                    </span>
                  )}
                </div>

                <div className="p-5">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {doc.name}
                  </h3>
                  <div className="flex items-center text-gray-600 text-sm mb-4">
                    <FaMapMarkerAlt className="mr-1 text-blue-500" />
                    {getDisplayLocation(doc)}
                  </div>
                  <Link
                    href={`/doctors/${doc.id}`}
                    className="inline-flex items-center text-blue-600 hover:underline font-medium"
                  >
                    Know More
                    <FaArrowRight className="ml-2" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-12 space-x-2">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-4 py-2 text-sm font-medium rounded-full transition duration-200 border ${
                  currentPage === i + 1
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-blue-600 border-blue-300 hover:bg-blue-50"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AllDoctorsPageContent() {}
