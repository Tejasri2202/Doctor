"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import {
  FaHeartbeat,
  FaBrain,
  FaTooth,
  FaEye,
  FaBaby,
  FaLungs,
  FaBone,
  FaAllergies,
  FaSyringe,
  FaProcedures,
  FaUserMd,
  FaHospital,
} from "react-icons/fa";

const specialties = [
  { id: 1, name: "Cardiology", icon: <FaHeartbeat className="text-red-500" /> },
  { id: 2, name: "Neurology", icon: <FaBrain className="text-blue-500" /> },
  { id: 3, name: "Dentistry", icon: <FaTooth className="text-teal-500" /> },
  { id: 4, name: "Ophthalmology", icon: <FaEye className="text-purple-500" /> },
  { id: 5, name: "Pediatrics", icon: <FaBaby className="text-pink-500" /> },
  { id: 6, name: "Pulmonology", icon: <FaLungs className="text-green-500" /> },
  { id: 7, name: "Orthopedics", icon: <FaBone className="text-orange-500" /> },
  {
    id: 8,
    name: "Allergology",
    icon: <FaAllergies className="text-yellow-500" />,
  },
  {
    id: 9,
    name: "Immunology",
    icon: <FaSyringe className="text-indigo-500" />,
  },
  { id: 10, name: "Surgery", icon: <FaProcedures className="text-red-600" /> },
  { id: 11, name: "General", icon: <FaUserMd className="text-gray-600" /> },
  { id: 12, name: "Oncology", icon: <FaHospital className="text-blue-600" /> },
];

export default function SpecialtySlider() {
  const [currentGroup, setCurrentGroup] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const totalGroups = Math.ceil(specialties.length / 6);

  // Auto-advance every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isPaused) {
        setCurrentGroup((prev) => (prev + 1) % totalGroups);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [isPaused, totalGroups]);

  const nextGroup = () => {
    setCurrentGroup((prev) => (prev + 1) % totalGroups);
  };

  const prevGroup = () => {
    setCurrentGroup((prev) => (prev - 1 + totalGroups) % totalGroups);
  };

  const visibleSpecialties = specialties.slice(
    currentGroup * 6,
    currentGroup * 6 + 6
  );

  // Pad with empty items if needed to maintain 6 items
  while (visibleSpecialties.length < 6) {
    visibleSpecialties.push({ id: -1, name: "", icon: <></> });
  }

  return (
    <div
      className="bg-blue-50 py-6 px-4 rounded-lg"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <h2 className="text-xl font-bold text-gray-800 mb-4 text-center">
        Our Specialties
      </h2>

      <div className="relative max-w-4xl mx-auto">
        {/* Navigation arrows */}
        <button
          onClick={prevGroup}
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-6 bg-white p-2 rounded-full shadow-sm hover:bg-gray-100 z-10"
          aria-label="Previous specialties"
        >
          <FaChevronLeft className="text-gray-600 text-lg" />
        </button>

        <button
          onClick={nextGroup}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-6 bg-white p-2 rounded-full shadow-sm hover:bg-gray-100 z-10"
          aria-label="Next specialties"
        >
          <FaChevronRight className="text-gray-600 text-lg" />
        </button>

        {/* Specialty cards */}
        <div className="grid grid-cols-6 gap-3">
          {visibleSpecialties.map((specialty) => (
            <div key={specialty.id} className="h-full">
              {specialty.icon ? (
                <Link
                  href={`/doctors/${specialty.name.toLowerCase()}`}
                  className="flex flex-col items-center p-3 rounded-md hover:bg-white transition-colors h-full"
                >
                  <div className="text-3xl mb-2">{specialty.icon}</div>
                  <span className="text-sm font-medium text-center text-gray-700">
                    {specialty.name}
                  </span>
                </Link>
              ) : (
                <div className="h-full" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
