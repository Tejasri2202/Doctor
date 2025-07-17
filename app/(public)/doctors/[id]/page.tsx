"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import {
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
  FaStethoscope,
  FaArrowLeft,
  FaCalendarAlt,
  FaGraduationCap,
  FaBriefcase,
  FaInstagram,
  FaFacebook,
  FaLinkedin,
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
  _id: string;
  firstName: string;
  lastName: string;
  gender: string;
  email: string;
  phone: string;
  specialty: string;
  bio?: string;
  image: string;
  locations: Location[];
  qualification?: string;
  experience?: number;
  socials?: {
    instagram?: string;
    facebook?: string;
    linkedin?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export default function DoctorProfilePage() {
  const params = useParams();
  const router = useRouter();
  const doctorId = params.id as string;

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/doctors/${doctorId}`);
        setDoctor(response.data);
      } catch (err) {
        console.error("Error fetching doctor:", err);
        setError("Failed to load doctor profile");
      } finally {
        setLoading(false);
      }
    };

    if (doctorId) {
      fetchDoctor();
    }
  }, [doctorId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading doctor profile...</p>
        </div>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Doctor Not Found
          </h2>
          <p className="text-gray-600 mb-6">
            {error || "The doctor profile you're looking for doesn't exist."}
          </p>
          <Link
            href="/"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-200"
          >
            <FaArrowLeft className="mr-2" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white px-2 py-6 sm:px-4 lg:px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8 p-6 md:flex md:items-stretch">
          {/* Image */}
          <div className="md:w-1/3 mb-6 md:mb-0 flex-shrink-0">
            <div className="relative w-full h-full min-h-[320px] rounded-xl overflow-hidden">
              <Image
                src={doctor.image}
                alt={doctor.firstName}
                fill
                className="object-cover"
              />
            </div>
          </div>

          {/* Info Section */}
          <div className="md:w-2/3 md:pl-10 flex flex-col justify-between">
            <div className="space-y-4">
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <FaStethoscope className="mr-2 text-blue-600" />
                Dr. {doctor.firstName} {doctor.lastName}
              </h1>

              <div className="flex items-center text-blue-600 text-lg font-medium">
                <FaStethoscope className="mr-2" />
                {doctor.specialty?.trim() || "General Doctor"}
              </div>

              <div className="flex items-center text-gray-700">
                <FaMapMarkerAlt className="mr-2 text-blue-600" />
                {doctor.locations?.[0]
                  ? `${doctor.locations[0].city}, ${doctor.locations[0].state}`
                  : "Location not available"}
              </div>

              <div className="flex items-center text-gray-700">
                <FaPhone className="mr-2 text-blue-600" />
                {doctor.phone}
              </div>

              <div className="flex items-center text-gray-700">
                <FaEnvelope className="mr-2 text-blue-600" />
                {doctor.email}
              </div>

              {/* Optional Qualification and Experience */}
              {doctor.qualification && (
                <div className="flex items-center text-gray-700">
                  <FaGraduationCap className="mr-2 text-blue-600" />
                  {doctor.qualification}
                </div>
              )}

              {doctor.experience !== undefined &&
                doctor.experience !== null && (
                  <div className="flex items-center text-gray-700">
                    <FaBriefcase className="mr-2 text-blue-600" />
                    {doctor.experience}{" "}
                    {doctor.experience === 1 ? "year" : "years"} of experience
                  </div>
                )}

              {/* Social Media Links */}
              {doctor.socials && (
                <div className="flex flex-col space-y-2 mt-2">
                  {doctor.socials.instagram && (
                    <a
                      href={doctor.socials.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-pink-600 hover:underline flex items-center"
                    >
                      <FaInstagram className="mr-1" /> Instagram
                    </a>
                  )}
                  {doctor.socials.facebook && (
                    <a
                      href={doctor.socials.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline flex items-center"
                    >
                      <FaFacebook className="mr-1" /> Facebook
                    </a>
                  )}
                  {doctor.socials.linkedin && (
                    <a
                      href={doctor.socials.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-800 hover:underline flex items-center"
                    >
                      <FaLinkedin className="mr-1" /> LinkedIn
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Refer Button */}
            <div className="mt-6">
              <button
                disabled={true}
                className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition duration-200 flex items-center justify-center"
              >
                <FaCalendarAlt className="mr-2" />
                Refer Patient
              </button>
              <p className="text-sm text-gray-500 mt-2 text-center">
                You can refer a patient to this doctor for further treatment
              </p>
            </div>
          </div>
        </div>

        {/* Bio & Locations Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Bio */}
          {doctor.bio && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                About Dr. {doctor.firstName} {doctor.lastName}
              </h3>
              <p className="text-gray-600 leading-relaxed">{doctor.bio}</p>
            </div>
          )}

          {/* Practice Locations */}
          {doctor.locations && doctor.locations.length > 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <FaMapMarkerAlt className="mr-2" />
                Practice Locations
              </h3>
              <div className="space-y-4">
                {doctor.locations.map((location, index) => (
                  <div
                    key={location._id}
                    className="border border-gray-200 rounded-lg p-4"
                  >
                    <h4 className="font-medium text-gray-900 mb-2">
                      Location {index + 1}
                    </h4>
                    <p className="text-gray-600">{location.address}</p>
                    <p className="text-gray-600">
                      {location.city}, {location.state} {location.zipcode}
                    </p>
                    <p className="text-gray-600">{location.country}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
