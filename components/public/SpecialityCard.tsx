"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import {
  FaStethoscope,
  FaHeart,
  FaBrain,
  FaTooth,
  FaEye,
  FaBaby,
  FaLungs,
  FaBone,
  FaAllergies,
  FaSyringe,
  FaClinicMedical,
  FaUserMd,
  FaHospital,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";

const specialties = [
  {
    id: 1,
    name: "Cardiology",
    description: "Heart and cardiovascular system care",
    Icon: FaHeart,
  },
  {
    id: 2,
    name: "Neurology",
    description: "Brain and nervous system specialists",
    Icon: FaBrain,
  },
  {
    id: 3,
    name: "Dentistry",
    description: "Oral health and dental care",
    Icon: FaTooth,
  },
  {
    id: 4,
    name: "Ophthalmology",
    description: "Eye and vision care",
    Icon: FaEye,
  },
  {
    id: 5,
    name: "Pediatrics",
    description: "Child healthcare specialists",
    Icon: FaBaby,
  },
  {
    id: 6,
    name: "Pulmonology",
    description: "Lung and respiratory health",
    Icon: FaLungs,
  },
  {
    id: 7,
    name: "Orthopedics",
    description: "Bone and joint specialists",
    Icon: FaBone,
  },
  {
    id: 8,
    name: "Allergology",
    description: "Allergy and immune system care",
    Icon: FaAllergies,
  },
  {
    id: 9,
    name: "Immunology",
    description: "Immune system specialists",
    Icon: FaSyringe,
  },
  {
    id: 10,
    name: "Surgery",
    description: "Surgical procedure experts",
    Icon: FaClinicMedical,
  },
  {
    id: 11,
    name: "Oncology",
    description: "Cancer care specialists",
    Icon: FaHospital,
  },
  {
    id: 12,
    name: "General",
    description: "Primary healthcare physicians",
    Icon: FaUserMd,
  },
];

export default function SpecialtyGrid() {
  const sliderRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const scrollLeft = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: -300, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: 300, behavior: "smooth" });
    }
  };

  const handleClick = (name: string) => {
    // slugify the name to make it URL-safe
    //    const slug = name.toLowerCase().replace(/\s+/g, "-");
    if (name === "General" || "general") {
      router.push(`/doctors/type/${name}`);
    } else {
      router.push(`/doctors/specialty/${name}`);
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-12">
      {/* Medical Specialities badge */}
      <div className="max-w-7xl mx-auto mb-8 flex justify-center">
        <div className="bg-blue-50 border border-blue-200 rounded-full px-6 py-3 inline-flex items-center gap-2">
          <FaStethoscope className="text-blue-600" />
          <p className="text-blue-600 font-medium text-lg">
            Medical Specialities
          </p>
        </div>
      </div>

      {/* Title and description */}
      <div className="max-w-3xl mx-auto text-center mb-10">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">
          Our Comprehensive Specialities
        </h2>
        <p className="text-lg text-gray-600">
          Explore our wide range of medical specialties with expert doctors
          ready to provide the best care for your specific health needs.
        </p>
      </div>

      {/* Slider container with arrows */}
      <div className="relative max-w-7xl mx-auto group">
        {/* Left arrow */}
        <button
          onClick={scrollLeft}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md hover:bg-blue-50 transition-all opacity-0 group-hover:opacity-100"
        >
          <FaChevronLeft className="text-blue-600 text-xl" />
        </button>

        {/* Slider */}
        <div
          ref={sliderRef}
          className="overflow-x-auto px-4 scrollbar-none"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          <div className="flex space-x-6 w-max py-4 pr-16">
            {specialties.map((specialty) => (
              <div
                key={specialty.id}
                onClick={() => handleClick(specialty.name)}
                className="flex-shrink-0 w-64 bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-md transition-all duration-300 cursor-pointer"
              >
                <div className="p-6 flex flex-col items-center text-center h-full">
                  <div className="bg-blue-50 p-4 rounded-full mb-4">
                    <specialty.Icon className="text-blue-600 text-3xl" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    {specialty.name}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {specialty.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right arrow */}
        <button
          onClick={scrollRight}
          className="absolute right-8 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md hover:bg-blue-50 transition-all opacity-0 group-hover:opacity-100"
        >
          <FaChevronRight className="text-blue-600 text-xl" />
        </button>
      </div>
    </div>
  );
}
