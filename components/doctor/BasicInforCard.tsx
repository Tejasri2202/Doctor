"use client";

import { useDoctorStore } from "@stores/doctorStore";
import ProfileImageUpload from "@components/ProfileImageUpload";

const specialties = [
  "Allergist/Immunologist",
  "Anesthesiologist",
  "Auryvedic and Homeopathy",
  "Cardiologist",
  "Critical Care Specialist",
  "Dentistry",
  "Dermatologist",
  "Endocrinologist",
  "ENT Specialist (Otolaryngologist)",
  "Gastroenterologist",
  "Gynecologist",
  "Hematologist",
  "Internist (Internal Medicine)",
  "Intensivist",
  "Laparoscopic Surgeon",
  "Medicine",
  "Neonatologist",
  "Nephrologist",
  "Neurologist",
  "Occupational Medicine Specialist",
  "Oncologist",
  "Ophthalmologist",
  "Orthopedic Surgeon",
  "Pathologist",
  "Pediatrician",
  "Physiotherapist",
  "Plastic Surgeon",
  "Psychiatrist",
  "Pulmonologist",
  "Radiologist",
  "Rheumatologist",
  "Surgeon",
  "Urologist",
  "Vascular & Endovascular Surgeon",
];

const formatSpecialty = (value: string) => {
  if (!value) return "";
  return value
    .replace(/\s*&\s*/g, "-") // ampersand with surrounding spaces → single hyphen
    .replace(/_/g, "-") // safety: convert any underscores to hyphens
    .replace(/\(/g, "-") // opening parenthesis → hyphen
    .replace(/\)/g, "") // closing parenthesis → removed
    .replace(/[\/\s]+/g, "-") // forward slashes and remaining spaces → hyphen
    .replace(/-+/g, "-") // collapse multiple hyphens
    .replace(/^-|-$/g, ""); // trim hyphens from start/end
};

export const BasicInfoCard = () => {
  const { doctor, updateDoctor } = useDoctorStore();

  if (!doctor) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center py-4">Loading doctor information...</div>
      </div>
    );
  }

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;

    let formattedValue = value;

    // Format specialty for backend consistency using the helper
    if (name === "specialty" && typeof value === "string") {
      formattedValue = formatSpecialty(value);
    }

    updateDoctor({ [name]: formattedValue });
  };

  const handleLocationChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    const { name, value } = e.target;
    const updatedLocations = [...doctor.locations];
    updatedLocations[index] = { ...updatedLocations[index], [name]: value };
    updateDoctor({ locations: updatedLocations });
  };

  // Handle image update from ProfileImageUpload component
  const handleImageUpdate = (imageUrl: string) => {
    updateDoctor({ image: imageUrl });
  };

  const primaryLocation = doctor.locations?.[0] || {
    address: "",
    state: "",
    country: "",
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center mb-6">
        <div className="w-1 h-8 bg-cyan-500 mr-3 rounded-full"></div>
        <h2 className="text-xl font-semibold text-gray-800">
          Basic Information
        </h2>
      </div>

      {/* Profile Image Section - Below header, above form fields */}
      <div className="flex items-center mb-8">
        <div className="flex-shrink-0">
          <ProfileImageUpload
            doctorId={doctor.id}
            currentImage={doctor.image}
            onImageUpdate={handleImageUpdate}
            independent={false} // Set to false to sync with store
            skipApiUpload={false} // Set to false to enable API calls
          />
        </div>
        <div className="ml-4">
          <span className="text-sm font-medium text-gray-700">
            Profile Photo
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            First Name
          </label>
          <input
            type="text"
            name="firstName"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
            value={doctor.firstName}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Last Name
          </label>
          <input
            type="text"
            name="lastName"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
            value={doctor.lastName}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Expertise
          </label>
          <select
            name="planType"
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed focus:outline-none"
            value={doctor.planType}
            onChange={handleChange}
            disabled
          >
            <option value="general">General</option>
            <option value="specialist">Specialist</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Specialty
          </label>
          {doctor.planType === "general" ? (
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
              value="General Practice"
              readOnly
            />
          ) : (
            <select
              name="specialty"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
              value={doctor.specialty || ""}
              onChange={handleChange}
            >
              <option value="">Select a specialty</option>
              {specialties.map((specialty) => (
                <option key={specialty} value={formatSpecialty(specialty)}>
                  {specialty}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Years of Experience
          </label>
          <input
            type="number"
            name="experience"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
            value={doctor.experience || 0}
            onChange={handleChange}
            min="0"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Primary Location
          </label>
          <div className="space-y-2">
            <input
              type="text"
              name="address"
              placeholder="Address"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
              value={primaryLocation.address}
              onChange={(e) => handleLocationChange(e, 0)}
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Professional Bio
        </label>
        <textarea
          name="bio"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500 min-h-[120px]"
          value={doctor.bio || ""}
          onChange={handleChange}
          placeholder="Enter your professional bio..."
        />
      </div>
    </div>
  );
};
