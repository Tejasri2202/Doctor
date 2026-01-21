"use client";

import Image from "next/image";
import {
  FaMapMarkerAlt,
  FaArrowRight,
  FaStar,
  FaHeart,
  FaCheck,
} from "react-icons/fa";
import Link from "next/link";
import { useEffect, useState } from "react";
import axios from "axios";
import { getDoctors } from "service/apiService";

interface Specialist {
  id: number;
  name: string;
  specialty: string;
  experience: string;
  location: string;
  image: string;
}

interface GeneralDoctor {
  id: number;
  name: string;
  experience: string;
  location: string;
  image: string;
}

// Skeleton Loader Component
const DoctorCardSkeleton = ({
  isSpecialist = false,
}: {
  isSpecialist?: boolean;
}) => {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden flex flex-col border border-gray-100 animate-pulse">
      {/* Image skeleton */}
      <div className="relative h-60 w-full bg-gray-300"></div>

      {/* Content skeleton */}
      <div className="p-4 flex-grow space-y-3">
        <div className="h-6 bg-gray-300 rounded w-3/4"></div>
        <div className="flex items-center">
          <div className="h-4 bg-gray-300 rounded w-5 mr-2"></div>
          <div className="h-4 bg-gray-300 rounded w-2/3"></div>
        </div>
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <div className="h-4 bg-gray-300 rounded w-4 mr-1"></div>
            <div className="h-4 bg-gray-300 rounded w-8"></div>
          </div>
          <div className="h-5 bg-gray-300 rounded w-16"></div>
        </div>
      </div>

      {/* Button skeleton */}
      <div className="px-4 pb-4">
        <div className="w-full h-10 bg-gray-300 rounded-lg"></div>
      </div>
    </div>
  );
};

export default function DoctorsDisplay() {
  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [generalDoctors, setGeneralDoctors] = useState<GeneralDoctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await getDoctors();
        setSpecialists(response.specialists);
        setGeneralDoctors(response.generalDoctors);
      } catch (error) {
        console.error("Failed to fetch doctors", error);
        setError("Failed to load doctors. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  return (
    <div id="team" className="bg-gradient-to-b from-white to-blue-100">
      {/* Specialists Section */}
      <div className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
            <div className="space-y-2">
              <div className="bg-orange-50 border border-orange-200 rounded-full px-4 py-2 inline-flex items-center gap-2 w-max">
                <FaStar className="text-orange-600" />
                <span className="text-orange-600 font-medium">
                  Top Rated Specialists
                </span>
              </div>
              <h2 className="text-3xl font-bold text-gray-900">
                Meet Our Leading Specialists
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl">
                Connect with board-certified specialists who lead in their
                fields.
              </p>
            </div>
            <Link
              href="/doctors/type/specialist"
              className="border-2 border-blue-600 text-blue-600 px-6 py-2 rounded-lg font-medium hover:bg-blue-50 transition whitespace-nowrap"
            >
              View All Specialists
            </Link>
          </div>

          {error ? (
            <div className="text-center mt-8 bg-white shadow-sm p-8 rounded-lg border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                Unable to load doctors
              </h3>
              <p className="text-gray-500 mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition"
              >
                Try Again
              </button>
            </div>
          ) : isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {[...Array(4)].map((_, index) => (
                <DoctorCardSkeleton key={`specialist-skeleton-${index}`} isSpecialist={true} />
              ))}
            </div>
          ) : specialists.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {specialists.map((specialist) => (
                <div
                  key={specialist.id}
                  className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-all duration-300 flex flex-col border border-gray-100"
                >
                  {/* Image with floating badges */}
                  <div className="relative h-48 sm:h-60 w-full">
                    <Image
                      src={specialist.image}
                      alt={`${specialist.name}, ${specialist.specialty}`}
                      fill
                      unoptimized={true}
                      className="object-cover object-top"
                      sizes="(max-width: 640px) 50vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                    {/* Specialty badge top left */}
                    <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                      {specialist.specialty}
                    </div>
                    {/* Verified check top right */}
                    <div className="absolute top-2 right-2 bg-green-500 text-white p-1.5 rounded-full">
                      <FaCheck className="text-xs" />
                    </div>
                  </div>

                  {/* Card content */}
                  <div className="p-3 sm:p-4 flex-grow space-y-2 sm:space-y-3">
                    {/* Doctor name */}
                    <h3 className="text-base sm:text-lg font-bold text-gray-900 line-clamp-1">
                      {specialist.name}
                    </h3>

                    {/* Location */}
                    <div className="flex items-center text-xs sm:text-sm text-gray-600">
                      <FaMapMarkerAlt className="mr-1 sm:mr-2 text-gray-800 flex-shrink-0" />
                      <span className="line-clamp-1">
                        {specialist.location}
                      </span>
                    </div>

                    {/* Rating and experience badge */}
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        <FaStar className="text-yellow-400 mr-1 text-xs sm:text-sm" />
                        <span className="text-xs sm:text-sm font-medium text-gray-700">
                          4.8
                        </span>
                      </div>
                      <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                        {specialist.experience}+ years
                      </span>
                    </div>
                  </div>

                  {/* Full-width button */}
                  <div className="px-3 sm:px-4 pb-3 sm:pb-4">
                    <Link
                      href={`/doctors/${specialist.id}`}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium flex items-center justify-center transition text-sm sm:text-base"
                    >
                      Know More
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center mt-8 bg-white shadow-sm p-8 rounded-lg border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                No specialists available yet
              </h3>
              <p className="text-gray-500">
                We're working to onboard qualified specialists soon.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* General Doctors Section */}
      <div className="py-12 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
            <div className="space-y-2">
              <div className="bg-green-50 border border-green-200 rounded-full px-4 py-2 inline-flex items-center gap-2 w-max">
                <FaHeart className="text-green-600" />
                <span className="text-green-600 font-medium">
                  Primary Care Physicians
                </span>
              </div>
              <h2 className="text-3xl font-bold text-gray-900">
                Trusted General Practitioners
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl">
                Your first line of defense for comprehensive healthcare needs.
              </p>
            </div>
            <Link
              href="/doctors/type/general"
              className="border-2 border-blue-600 text-blue-600 px-6 py-2 rounded-lg font-medium hover:bg-blue-50 transition whitespace-nowrap"
            >
              View All General Practitioners
            </Link>
          </div>

          {error ? (
            <div className="text-center mt-8 bg-white shadow-sm p-8 rounded-lg border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                Unable to load doctors
              </h3>
              <p className="text-gray-500 mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition"
              >
                Try Again
              </button>
            </div>
          ) : isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {[...Array(4)].map((_, index) => (
                <DoctorCardSkeleton key={`general-skeleton-${index}`} />
              ))}
            </div>
          ) : generalDoctors.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {generalDoctors.map((doctor) => (
                <div
                  key={doctor.id}
                  className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-all duration-300 flex flex-col border border-gray-100"
                >
                  {/* Image with floating badges */}
                  <div className="relative h-48 sm:h-60 w-full">
                    <Image
                      src={doctor.image}
                      alt={doctor.name}
                      fill
                      unoptimized={true}
                      className="object-cover object-top"
                      sizes="(max-width: 640px) 50vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                    {/* General Practice badge top left */}
                    <div className="absolute top-2 left-2 bg-green-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                      General Practice
                    </div>
                    {/* Verified check top right */}
                    <div className="absolute top-2 right-2 bg-green-500 text-white p-1.5 rounded-full">
                      <FaCheck className="text-xs" />
                    </div>
                  </div>

                  {/* Card content */}
                  <div className="p-3 sm:p-4 flex-grow space-y-2 sm:space-y-3">
                    {/* Doctor name */}
                    <h3 className="text-base sm:text-lg font-bold text-gray-900 line-clamp-1">
                      {doctor.name}
                    </h3>

                    {/* Location */}
                    <div className="flex items-center text-xs sm:text-sm text-gray-600">
                      <FaMapMarkerAlt className="mr-1 sm:mr-2 text-gray-800 flex-shrink-0" />
                      <span className="line-clamp-1">{doctor.location}</span>
                    </div>

                    {/* Rating and experience badge */}
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        <FaStar className="text-yellow-400 mr-1 text-xs sm:text-sm" />
                        <span className="text-xs sm:text-sm font-medium text-gray-700">
                          4.8
                        </span>
                      </div>
                      <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                        {doctor.experience}+ years
                      </span>
                    </div>
                  </div>

                  {/* Full-width button */}
                  <div className="px-3 sm:px-4 pb-3 sm:pb-4">
                    <Link
                      href={`/doctors/${doctor.id}`}
                      className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg font-medium flex items-center justify-center transition text-sm sm:text-base"
                    >
                      Know More
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center mt-8 bg-white shadow-sm p-8 rounded-lg border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                No general doctors available yet
              </h3>
              <p className="text-gray-500">
                We're working to bring on board more general physicians.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
