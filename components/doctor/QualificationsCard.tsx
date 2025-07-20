"use client";

import { useDoctorStore } from "@stores/doctorStore";

export const QualificationsCard = () => {
  const { doctor, updateDoctor } = useDoctorStore();

  if (!doctor) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center py-4">Loading qualifications...</div>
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
        <h2 className="text-xl font-semibold text-gray-800">Qualifications</h2>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Degrees & Certifications
        </label>
        <input
          type="text"
          name="qualification"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
          value={doctor.qualification}
          onChange={handleChange}
        />
      </div>
    </div>
  );
};
