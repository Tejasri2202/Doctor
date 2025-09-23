"use client";

import { useDoctorStore } from "@stores/doctorStore";

export const ContactCard = () => {
  const { doctor, updateDoctor } = useDoctorStore();

  if (!doctor) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center py-4">Loading contact information...</div>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    updateDoctor({ [name]: value });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center mb-6">
        <div className="w-1 h-8 bg-green-500 mr-3 rounded-full"></div>
        <h2 className="text-xl font-semibold text-gray-800">
          Contact Information
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            name="email"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500 disabled:bg-gray-100 disabled:text-gray-500"
            value={doctor.email || ""}
            onChange={handleChange}
            disabled={!doctor.email}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone
          </label>
          <input
            type="tel"
            name="phone"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500 disabled:bg-gray-100 disabled:text-gray-500"
            value={doctor.phone || ""}
            onChange={handleChange}
            disabled={!doctor.phone}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Clinic Phone
          </label>
          <input
            type="tel"
            name="clinicPhone"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500 disabled:bg-gray-100 disabled:text-gray-500"
            value={doctor.clinicPhone || ""}
            onChange={handleChange}
            disabled={doctor.planType !== "specialist"}
            placeholder={doctor.planType === "specialist" ? "Enter clinic phone number" : "Available for specialists only"}
          />
        </div>
      </div>
    </div>
  );
};
