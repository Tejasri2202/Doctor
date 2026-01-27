"use client";

import { useRef } from "react";
import Link from "next/link";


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
  FaBandAid,
  FaVial,
  FaUserNurse,
  FaNotesMedical,
  FaMicroscope,
  FaBriefcaseMedical,
  FaRadiation,
  FaXRay,
  FaCapsules,
  FaFlask,
  FaHeartbeat,
  FaUserInjured,
  FaUserShield,
  FaBabyCarriage,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";





const specialties = [
  {
    id: 1,
    name: "Allergist/Immunologist",
    description: "Allergy and immune system care",
    Icon: FaAllergies,
  },
  {
    id: 2,
    name: "Anesthesiologist",
    description: "Pain management and surgical anesthesia",
    Icon: FaStethoscope,
  },
  {
    id: 3,
    name: "Auryvedic and Homeopathy",
    description: "Acient indian and european remedies",
    Icon: FaUserMd,
  },
  {
    id: 4,
    name: "Cardiologist",
    description: "Heart and cardiovascular system care",
    Icon: FaHeart,
  },
  {
    id: 5,
    name: "Critical Care Specialist",
    description: "Specialists in intensive and emergency care",
    Icon: FaUserNurse,
  },
  {
    id: 6,
    name: "Dentistry",
    description: "Oral health and dental care",
    Icon: FaTooth,
  },
  {
    id: 7,
    name: "Dermatologist",
    description: "Skin, hair, and nail health",
    Icon: FaBandAid,
  },
  {
    id: 8,
    name: "Endocrinologist",
    description: "Hormonal and metabolic disorders",
    Icon: FaVial,
  },
  {
    id: 9,
    name: "ENT Specialist (Otolaryngologist)",
    description: "Ear, nose, and throat care (ENT)",
    Icon: FaNotesMedical,
  },
  {
    id: 10,
    name: "Gastroenterologist",
    description: "Digestive system and gastrointestinal care",
    Icon: FaMicroscope,
  },
  {
    id: 11,
    name: "Gynecologist",
    description: "Female reproductive health",
    Icon: FaUserInjured,
  },
  {
    id: 12,
    name: "Hematologist",
    description: "Blood disorders and diseases",
    Icon: FaFlask,
  },
  {
    id: 13,
    name: "Infectious Disease Specialist",
    description: "Prevention and treatment of infections",
    Icon: FaRadiation,
  },
  {
    id: 14,
    name: "Intensivist",
    description: "Doctors specializing in ICU patient care",
    Icon: FaUserNurse,
  },
  {
    id: 15,
    name: "Internist (Internal Medicine)",
    description: "Comprehensive adult care (Internist)",
    Icon: FaUserShield,
  },
  {
    id: 16,
    name: "Laparoscopic Surgeon",
    description: "Minimally invasive surgical specialists",
    Icon: FaHeartbeat,
  },
  {
    id: 17,
    name: "Medicine",
    description: "Immune system specialists",
    Icon: FaSyringe,
  },
  {
    id: 18,
    name: "Neonatologist",
    description: "Care for newborns and premature babies",
    Icon: FaBabyCarriage,
  },
  {
    id: 19,
    name: "Nephrologist",
    description: "Kidney and renal system specialists",
    Icon: FaCapsules,
  },
  {
    id: 20,
    name: "Neurologist",
    description: "Brain and nervous system specialists",
    Icon: FaBrain,
  },
  {
    id: 21,
    name: "Occupational Medicine Specialist",
    description: "Workplace health and safety specialists",
    Icon: FaUserShield,
  },
  {
    id: 22,
    name: "Oncologist",
    description: "Cancer care specialists",
    Icon: FaHospital,
  },
  {
    id: 23,
    name: "Ophthalmologist",
    description: "Eye and vision care",
    Icon: FaEye,
  },
  {
    id: 24,
    name: "Orthopedic Surgeon",
    description: "Bone and joint specialists",
    Icon: FaBone,
  },
  {
    id: 25,
    name: "Pathologist",
    description: "Laboratory testing and diagnosis",
    Icon: FaMicroscope,
  },
  {
    id: 26,
    name: "Pediatrician",
    description: "Child healthcare specialists",
    Icon: FaBaby,
  },
  {
    id: 27,
    name: "Physiotherapist",
    description: "Physical rehabilitation and therapy",
    Icon: FaUserInjured,
  },
  {
    id: 28,
    name: "Plastic Surgeon",
    description: "Reconstructive and cosmetic surgery",
    Icon: FaBriefcaseMedical,
  },
  {
    id: 29,
    name: "Psychiatrist",
    description: "Mental health and emotional wellbeing",
    Icon: FaBrain,
  },
  {
    id: 30,
    name: "Pulmonologist",
    description: "Lung and respiratory health",
    Icon: FaLungs,
  },
  {
    id: 31,
    name: "Radiologist",
    description: "Imaging and diagnostic specialists",
    Icon: FaXRay,
  },
  {
    id: 32,
    name: "Rheumatologist",
    description: "Joint, muscle, and autoimmune conditions",
    Icon: FaStethoscope,
  },
  {
    id: 33,
    name: "Surgeon",
    description: "Surgical procedure experts",
    Icon: FaClinicMedical,
  },
  {
    id: 34,
    name: "Urologist",
    description: "Urinary tract and male reproductive system",
    Icon: FaUserMd,
  },
  //   {
  //   id: 34,
  //   name: "Vascular & Endovascular Surgeon",
  //   description: "Blood vessel and circulatory system specialists",
  //   Icon: FaHeartbeat,
  // }

];


export default function SpecialtyGrid() {
  const sliderRef = useRef<HTMLDivElement>(null);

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

  const getHref = (title: string) => {
    const slug = title
      .replace(/[\u2013\u2014]/g, "-") // en/em dashes → hyphen
      .replace(/&/g, "_") // ampersand → underscore
      .replace(/\(/g, "-") // opening parenthesis → hyphen
      .replace(/\)/g, "") // closing parenthesis → removed
      .replace(/\//g, "-") // forward slashes → hyphen
      .replace(/\s+/g, "-") // spaces → hyphen
      .replace(/[^A-Za-z0-9-]/g, "") // remove remaining special chars but keep letters
      .replace(/-+/g, "-") // collapse multiple hyphens
      .replace(/^-|-$/g, ""); // trim hyphens from start/end

    return `/doctors/specialty/${slug}`;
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
        {/* Left arrow - only show if there are more than 4 categories */}
        {specialties.length > 4 && (
          <button
            onClick={scrollLeft}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md hover:bg-blue-50 transition-all opacity-0 group-hover:opacity-100"
          >
            <FaChevronLeft className="text-blue-600 text-xl" />
          </button>
        )}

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
            {specialties.map((specialty) => {
              const IconComponent = specialty.Icon;
              // console.log('find 34: ',specialties.map(s => s.id));
              return (
                <Link
                  key={specialty.id}
                  href={getHref(specialty.name)}
                  className="flex-shrink-0 w-64 bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-md transition-all duration-300 cursor-pointer group/card"
                >
                  <div className="p-6 flex flex-col items-center text-center h-full">
                    {/* Category Icon */}
                    <div className="w-16 h-16 rounded-full mb-4 bg-blue-50 flex items-center justify-center border-2 border-blue-100 group-hover/card:border-blue-200 transition-all">
                      <IconComponent className="text-blue-600 text-2xl" />
                    </div>

                    <h3 className="text-lg font-semibold text-gray-800 mb-2 group-hover/card:text-blue-600 transition-colors">
                      {specialty.name}
                    </h3>
                    <p className="text-sm text-gray-600 line-clamp-3">
                      {specialty.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right arrow - only show if there are more than 4 categories */}
        {specialties.length > 4 && (
          <button
            onClick={scrollRight}
            className="absolute right-8 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md hover:bg-blue-50 transition-all opacity-0 group-hover:opacity-100"
          >
            <FaChevronRight className="text-blue-600 text-xl" />
          </button>
        )}
      </div>

      {/* Categories count indicator */}
      <div className="max-w-7xl mx-auto mt-8 text-center">
        <p className="text-sm text-gray-500">
          {specialties.length} medical specialt
          {specialties.length === 1 ? "y" : "ies"} available
        </p>
      </div>
    </div>
  );
}





