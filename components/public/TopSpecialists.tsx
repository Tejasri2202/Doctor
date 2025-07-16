"use client";

import Image from "next/image";
import { FaMapMarkerAlt, FaArrowRight } from "react-icons/fa";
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
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Meet Our Specialists
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Board-certified professionals providing exceptional care
            </p>
          </div>

          {specialists.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {specialists.map((specialist) => (
                  <div
                    key={specialist.id}
                    className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col"
                  >
                    <div className="relative h-64 w-full">
                      <Image
                        src={specialist.image}
                        alt={`${specialist.name}, ${specialist.specialty}`}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                      />
                      <div className="absolute bottom-4 left-4">
                        <span className="bg-blue-600 text-white text-sm font-semibold px-3 py-1.5 rounded-full shadow-sm">
                          {specialist.specialty}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 flex-grow">
                      <h3 className="text-xl font-bold text-gray-900 mb-1">
                        {specialist.name}
                      </h3>
                      <div className="flex items-center text-gray-600 mb-4">
                        <FaMapMarkerAlt className="mr-2 text-blue-500" />
                        <span>{specialist.location}</span>
                      </div>
                    </div>

                    <div className="px-5 pb-5">
                      <Link
                        href={`/doctors/${specialist.id}`}
                        className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Know More <FaArrowRight className="ml-2" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 text-center">
                <Link
                  href="#"
                  //href="/doctors?type=specialist"
                  className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
                >
                  View All Specialists
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center mt-8 bg-white shadow-md p-8 rounded-lg">
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                No specialists available yet
              </h3>
              <p className="text-gray-500">
                We’re working to onboard qualified specialists soon.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* General Doctors Section */}
      <div className="relative pt-12 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-blue-100 to-transparent z-0"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              General Doctors
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Primary care physicians for your everyday health needs
            </p>
          </div>

          {generalDoctors.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {generalDoctors.map((doctor) => (
                  <div
                    key={doctor.id}
                    className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col"
                  >
                    <div className="relative h-56 w-full">
                      <Image
                        src={doctor.image}
                        alt={doctor.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                      />
                    </div>

                    <div className="p-5 flex-grow">
                      <h3 className="text-xl font-bold text-gray-900 mb-1">
                        {doctor.name}
                      </h3>
                      <div className="flex items-center text-gray-600 mb-4">
                        <FaMapMarkerAlt className="mr-2 text-blue-500" />
                        <span>{doctor.location}</span>
                      </div>
                    </div>

                    <div className="px-5 pb-5">
                      <Link
                        href={`/doctors/${doctor.id}`}
                        className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Know More <FaArrowRight className="ml-2" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 text-center">
                <Link
                  href="#"
                  //href="/doctors?type=general"
                  className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
                >
                  View All General Doctors
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center mt-8 bg-white shadow-md p-8 rounded-lg">
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                No general doctors available yet
              </h3>
              <p className="text-gray-500">
                We’re working to bring on board more general physicians.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
