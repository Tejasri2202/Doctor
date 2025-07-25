"use client";

import Image from "next/image";
import { FaMapMarkerAlt, FaArrowRight, FaStar, FaHeart } from "react-icons/fa";
import Link from "next/link";
import { useEffect, useState } from "react";
import axios from "axios";

interface Specialist {
  id: number;
  name: string;
  specialty: string;
  location: string;
  image: string;
}

interface GeneralDoctor {
  id: number;
  name: string;
  location: string;
  image: string;
}

export default function DoctorsDisplay() {
  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [generalDoctors, setGeneralDoctors] = useState<GeneralDoctor[]>([]);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await axios.get("/api/doctors");
        setSpecialists(response.data.specialists);
        setGeneralDoctors(response.data.generalDoctors);
      } catch (error) {
        console.error("Failed to fetch doctors", error);
      }
    };

    fetchDoctors();
  }, []);

  return (
    <div id="team" className="bg-gradient-to-b from-white to-blue-100">
      {/* Specialists Section */}
      <div className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Modified Header with left alignment and right-aligned button */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
            <div className="space-y-2">
              {/* Blue badge */}
              <div className="bg-orange-50 border border-orange-200 rounded-full px-4 py-2 inline-flex items-center gap-2 w-max">
                <FaStar className="text-orange-600" />
                <span className="text-orange-600 font-medium">
                  Top Rated Specialists
                </span>
              </div>
              {/* Title and subtitle */}
              <h2 className="text-3xl font-bold text-gray-900">
                Meet Our Leading Specialists
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl">
                Connect with board-certified specialists who lead in their
                fields.
              </p>
            </div>
            {/* View All button - outline style */}
            <Link
              href="/doctors/type/specialist"
              className="border-2 border-blue-600 text-blue-600 px-6 py-2 rounded-lg font-medium hover:bg-blue-50 transition whitespace-nowrap"
            >
              View All Specialists
            </Link>
          </div>

          {specialists.length > 0 ? (
            <>
              {/* Grid layout - adjust gap and columns as needed */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {specialists.map((specialist) => (
                  <div
                    key={specialist.id}
                    className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-all duration-300 flex flex-col border border-gray-100"
                  >
                    {/* Image with specialty badge */}
                    <div className="relative h-60 w-full">
                      <Image
                        src={specialist.image}
                        alt={`${specialist.name}, ${specialist.specialty}`}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                      <div className="absolute bottom-4 left-4">
                        <span className="bg-blue-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                          {specialist.specialty}
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5 flex-grow space-y-2">
                      <h3 className="text-lg font-bold text-gray-900">
                        {specialist.name}
                      </h3>
                      <div className="flex items-center text-sm text-gray-600">
                        <FaMapMarkerAlt className="mr-2 text-blue-500 text-xs" />
                        <span>{specialist.location}</span>
                      </div>
                    </div>

                    {/* Footer with link */}
                    <div className="px-5 pb-5">
                      <Link
                        href={`/doctors/${specialist.id}`}
                        className="inline-flex items-center text-blue-600 hover:text-blue-800 text-sm font-medium group"
                      >
                        View Profile
                        <FaArrowRight className="ml-2 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </>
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
          {/* Consistent header style */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
            <div className="space-y-2">
              <div className="bg-green-50 border border-green-200 rounded-full px-4 py-2 inline-flex items-center gap-2 w-max">
                <FaHeart className="text-green-600" />
                <span className="text-green-600 font-medium">
                  Primary Care Physicians
                </span>
              </div>
              <h2 className="text-3xl font-bold text-gray-900">
                Trusted General Doctors
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl">
                Your first line of defense for comprehensive healtcare needs.
              </p>
            </div>
            <Link
              href="/doctors/type/general"
              className="border-2 border-blue-600 text-blue-600 px-6 py-2 rounded-lg font-medium hover:bg-blue-50 transition whitespace-nowrap"
            >
              View All General Doctors
            </Link>
          </div>

          {generalDoctors.length > 0 ? (
            <>
              {/* Grid layout - adjust columns as needed */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {generalDoctors.map((doctor) => (
                  <div
                    key={doctor.id}
                    className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-all duration-300 flex flex-col border border-gray-100"
                  >
                    <div className="relative h-60 w-full">
                      <Image
                        src={doctor.image}
                        alt={doctor.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    </div>

                    <div className="p-5 flex-grow space-y-2">
                      <h3 className="text-lg font-bold text-gray-900">
                        {doctor.name}
                      </h3>
                      <div className="flex items-center text-sm text-gray-600">
                        <FaMapMarkerAlt className="mr-2 text-blue-500 text-xs" />
                        <span>{doctor.location}</span>
                      </div>
                    </div>

                    <div className="px-5 pb-5">
                      <Link
                        href={`/doctors/${doctor.id}`}
                        className="inline-flex items-center text-blue-600 hover:text-blue-800 text-sm font-medium group"
                      >
                        View Profile
                        <FaArrowRight className="ml-2 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </>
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
