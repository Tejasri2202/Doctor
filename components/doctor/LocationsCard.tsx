"use client";

import { useState } from "react";
import { FiPlus, FiMapPin, FiX } from "react-icons/fi";
import { useDoctorStore } from "@stores/doctorStore";

type Location = {
  address: string;
  city: string;
  state: string;
  country: string;
  zipcode: string;
};

export function LocationsCard() {
  const { doctor, updateDoctor } = useDoctorStore();
  const [newLocation, setNewLocation] = useState({
    address: "",
    city: "",
    state: "",
    country: "",
    zipcode: "",
  });
  const [isAdding, setIsAdding] = useState(false);

  if (!doctor) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center py-4">Loading locations...</div>
      </div>
    );
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewLocation((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddLocation = () => {
    if (!newLocation.address.trim()) return;

    const updatedLocations = [...doctor.locations, newLocation];
    updateDoctor({ locations: updatedLocations });

    // Reset form
    setNewLocation({
      address: "",
      city: "",
      state: "",
      country: "",
      zipcode: "",
    });
    setIsAdding(false);
  };

  const handleRemoveLocation = (index: number) => {
    // Don't allow removing the first location
    if (index === 0) return;

    const updatedLocations = doctor.locations.filter((_, i) => i !== index);
    updateDoctor({ locations: updatedLocations });
  };

  const toggleAddForm = () => {
    setIsAdding(!isAdding);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="w-1 h-8 bg-blue-500 mr-3 rounded-full"></div>
          <h2 className="text-xl font-semibold text-gray-800">
            Practice Locations
          </h2>
        </div>
        <button
          onClick={toggleAddForm}
          className="flex items-center text-sm text-cyan-500 hover:text-cyan-600"
        >
          <FiPlus className="mr-1" /> Add Location
        </button>
      </div>

      {isAdding && (
        <div className="mb-6 space-y-3 p-4 bg-gray-50 rounded-md">
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <input
                type="text"
                name="address"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                value={newLocation.address}
                onChange={handleInputChange}
                placeholder="Street address"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  name="city"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  value={newLocation.city}
                  onChange={handleInputChange}
                  placeholder="City"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  State
                </label>
                <input
                  type="text"
                  name="state"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  value={newLocation.state}
                  onChange={handleInputChange}
                  placeholder="State/Province"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Country
                </label>
                <input
                  type="text"
                  name="country"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  value={newLocation.country}
                  onChange={handleInputChange}
                  placeholder="Country"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Zip Code
                </label>
                <input
                  type="text"
                  name="zipcode"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  value={newLocation.zipcode}
                  onChange={handleInputChange}
                  placeholder="Postal/Zip code"
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <button
              onClick={() => setIsAdding(false)}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              onClick={handleAddLocation}
              disabled={!newLocation.address.trim()}
              className={`px-3 py-1 text-sm text-white rounded-md ${
                !newLocation.address.trim()
                  ? "bg-gray-400"
                  : "bg-cyan-500 hover:bg-cyan-600"
              }`}
            >
              Save Location
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {doctor.locations.map((location, index) => (
          <div
            key={index}
            className="flex items-start justify-between p-3 bg-gray-100 rounded-md text-sm text-gray-700"
          >
            <div className="flex items-start flex-1 min-w-0">
              <FiMapPin className="text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline">
                  <strong className="font-medium truncate mr-1">
                    {location.address}
                  </strong>
                  <span className="text-gray-600 whitespace-nowrap">
                    {location.city}, {location.state}
                  </span>
                </div>
                <div className="text-gray-600">
                  {location.country} {location.zipcode}
                </div>
              </div>
            </div>
            {index > 0 && (
              <button
                onClick={() => handleRemoveLocation(index)}
                className="text-red-500 hover:text-red-700 ml-2 flex-shrink-0"
                title="Remove location"
              >
                <FiX />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
