"use client";

import { ContactCard } from "@components/doctor/ContactCard";
import { QualificationsCard } from "@components/doctor/QualificationsCard";
import { LocationsCard } from "@components/doctor/LocationsCard";
import { useState } from "react";
import { SocialMediaCard } from "@components/doctor/SocialMediaCard";

const ProfileComponent = () => {
  const [doctorData, setDoctorData] = useState(() => {
    if (typeof window !== "undefined") {
      const data = localStorage.getItem("doctorData");
      return data ? JSON.parse(data) : null;
    }
    return null;
  });

  const specialties = [
    "Cardiology",
    "Neurology",
    "Pediatrics",
    "Orthopedics",
    "Dermatology",
    "Ophthalmology",
    "Pulmonology",
    "Gastroenterology",
    "General Practice",
  ];

  if (!doctorData)
    return <div className="p-4 text-center">Loading profile...</div>;

  return (
    <div className="space-y-6">
      {/* Basic Information Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {/* Header with cyan accent */}
        <div className="flex items-center mb-6">
          <div className="w-1 h-8 bg-cyan-500 mr-3 rounded-full"></div>
          <h2 className="text-xl font-semibold text-gray-800">
            Basic Information
          </h2>
        </div>

        {/* First Row - Full Name, Plan Type, Specialty */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
              value={`Dr. ${doctorData.firstName} ${doctorData.lastName}`}
              readOnly
            />
          </div>

          {/* Plan Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Plan Type
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
              value={doctorData.planType}
              disabled
            >
              <option value="general">General</option>
              <option value="specialist">Specialist</option>
            </select>
          </div>

          {/* Specialty (Conditional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Specialty
            </label>
            {doctorData.planType === "general" ? (
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 focus:outline-none"
                value="General Practice"
                readOnly
              />
            ) : (
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
                value={doctorData.specialty}
                disabled
              >
                {specialties.map((specialty) => (
                  <option key={specialty} value={specialty}>
                    {specialty}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Second Row - Experience and Location */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Years of Experience */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Years of Experience
            </label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
              value={`${doctorData.experience} years`}
              readOnly
            />
          </div>

          {/* Primary Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Primary Location
            </label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
              value={
                doctorData.locations[0]
                  ? `${doctorData.locations[0].address}, ${doctorData.locations[0].city}`
                  : "No location specified"
              }
              readOnly
            />
          </div>
        </div>

        {/* Professional Bio */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Professional Bio
          </label>
          <textarea
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500 min-h-[120px]"
            value={doctorData.bio}
            readOnly
          />
        </div>
      </div>

      {/* Tell me how you want the next cards styled */}
      <ContactCard email={doctorData.email} phone={doctorData.phone} />
      <QualificationsCard qualification={doctorData.qualification} />
      <LocationsCard locations={doctorData.locations} />
      <SocialMediaCard socials={doctorData.socials} />
    </div>
  );
};

export default ProfileComponent;
