"use client";

import { FiInstagram, FiFacebook, FiLinkedin } from "react-icons/fi";
import { useDoctorStore } from "@stores/doctorStore";

export const SocialMediaCard = () => {
  const { doctor, updateDoctor } = useDoctorStore();

  if (
    !doctor?.socials ||
    (!doctor.socials.instagram &&
      !doctor.socials.facebook &&
      !doctor.socials.linkedin)
  ) {
    return null;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    updateDoctor({
      socials: {
        ...doctor.socials,
        [name]: value,
      },
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center mb-6">
        <div className="w-1 h-8 bg-orange-500 mr-3 rounded-full"></div>
        <h2 className="text-xl font-semibold text-gray-800">Social Media</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {doctor.socials.instagram && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
              {" "}
              Instagram
            </label>
            <input
              type="text"
              name="instagram"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
              value={doctor.socials.instagram}
              onChange={handleChange}
              placeholder="https://instagram.com/username"
            />
          </div>
        )}

        {doctor.socials.facebook && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
              {" "}
              Facebook
            </label>
            <input
              type="text"
              name="facebook"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
              value={doctor.socials.facebook}
              onChange={handleChange}
              placeholder="https://facebook.com/username"
            />
          </div>
        )}

        {doctor.socials.linkedin && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
              {" "}
              LinkedIn
            </label>
            <input
              type="text"
              name="linkedin"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
              value={doctor.socials.linkedin}
              onChange={handleChange}
              placeholder="https://linkedin.com/in/username"
            />
          </div>
        )}
      </div>
    </div>
  );
};
