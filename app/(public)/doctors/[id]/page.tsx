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

interface Review {
  patientName: string;
  rating: number;
  comment: string;
  date: string;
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Doctor Header */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
          <div className="md:flex">
            <div className="md:w-1/3">
              <div className="relative h-80 md:h-full">
                <Image
                  src={doctor.image}
                  alt={doctor.firstName}
                  fill
                  className="object-cover"
                />
              </div>
            </div>
            <div className="md:w-2/3 p-8">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-gray-900">
                  Dr. {doctor.firstName} {doctor.lastName}
                </h1>
              </div>

              <div className="flex items-center text-blue-600 mb-4">
                <FaStethoscope className="mr-2" />
                <span className="text-lg font-medium">
                  {doctor.specialty?.trim() || "General Doctor"}
                </span>
              </div>

              <div className="flex items-center text-gray-600 mb-4">
                <span className="capitalize">{doctor.gender}</span>
              </div>

              {doctor.locations && doctor.locations.length > 0 && (
                <div className="flex items-start text-gray-600 mb-4">
                  <FaMapMarkerAlt className="mr-2 mt-1" />
                  <div>
                    {doctor.locations.map((loc, index) => (
                      <div key={loc._id} className="mb-1">
                        {loc.address}, {loc.city}, {loc.state}, {loc.country}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-6 mt-6">
                <div className="flex items-center text-gray-600">
                  <FaPhone className="mr-2" />
                  <span>{doctor.phone}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <FaEnvelope className="mr-2" />
                  <span>{doctor.email}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Biography */}
            {doctor.bio && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  About Dr. {doctor.firstName} {doctor.lastName}
                </h3>
                <p className="text-gray-600 leading-relaxed">{doctor.bio}</p>
              </div>
            )}

            {/* Contact Information */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Contact Information
              </h3>
              <div className="space-y-4">
                <div className="flex items-center">
                  <FaPhone className="mr-3 text-blue-500" />
                  <span className="text-gray-700">{doctor.phone}</span>
                </div>
                <div className="flex items-center">
                  <FaEnvelope className="mr-3 text-blue-500" />
                  <span className="text-gray-700">{doctor.email}</span>
                </div>
              </div>
            </div>

            {/* Locations */}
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

          {/* Right Column */}
          <div className="space-y-8">
            {/* Doctor Info */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Doctor Information
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Specialty:</span>
                  <span className="font-medium text-gray-900">
                    {doctor.specialty?.trim() || "General Doctor"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Gender:</span>
                  <span className="font-medium text-gray-900 capitalize">
                    {doctor.gender}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Member since:</span>
                  <span className="font-medium text-gray-900">
                    {new Date(doctor.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Book Appointment Button */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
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
      </div>
    </div>
  );
}
