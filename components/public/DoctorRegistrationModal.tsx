"use client";
import Swal from "sweetalert2";
import { useState, useRef, ChangeEvent, FormEvent } from "react";
import {
  FaTimes,
  FaChevronRight,
  FaChevronLeft,
  FaMapMarkerAlt,
  FaPlus,
  FaMinus,
  FaSpinner,
  FaInstagram,
  FaFacebook,
  FaLinkedin,
} from "react-icons/fa";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { specialties } from "@constants/common";
import { doctorRegistration } from "service/apiService";

type Specialty = (typeof specialties)[number];
type Gender = "male" | "female" | "other";
type PlanType = "general" | "specialist";

interface Socials {
  instagram?: string;
  facebook?: string;
  linkedin?: string;
}

interface Location {
  address: string;
  city: string;
  state: string;
  country: string;
  zipcode: string;
}

interface FormData {
  firstName: string;
  lastName: string;
  gender: Gender;
  email: string;
  phone: string;
  clinicphone: string;
  planType: PlanType;
  specialty: Specialty | "";
  bio: string;
  password: string;
  image: string;
  experience: string;
  qualification: string;
  socials: Socials;
}

interface DoctorRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DoctorRegistrationModal({
  isOpen,
  onClose,
}: DoctorRegistrationModalProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [locations, setLocations] = useState<Location[]>([
    {
      address: "",
      city: "",
      state: "",
      country: "",
      zipcode: "",
    },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>(
    {}
  );

  const [formData, setFormData] = useState<FormData>({
    firstName: "",
    lastName: "",
    gender: "male",
    email: "",
    phone: "",
    planType: "general",
    specialty: "",
    bio: "",
    password: "",
    clinicphone: "",
    image: "",
    experience: "",
    qualification: "",
    socials: {},
  });

  // Required fields for validation
  const requiredFields = {
    firstName: true,
    lastName: true,
    email: true,
    phone: true,
    gender: true,
    password: true,
    bio: true,
    specialty: formData.planType === "specialist",
    // clinicphone is intentionally not in required fields as it's optional
  };

  const locationRequiredFields = {
    address: true,
    city: true,
    state: true,
    country: true,
    zipcode: true,
  };

  const resetForm = () => {
    setFormData({
      firstName: "",
      lastName: "",
      gender: "male",
      email: "",
      phone: "",
      clinicphone: "",
      password: "",
      planType: "general",
      specialty: "",
      bio: "",
      image: "",
      experience: "",
      qualification: "",
      socials: {},
    });
    setLocations([
      { address: "", city: "", state: "", country: "", zipcode: "" },
    ]);
    setCurrentStep(1);
    setTouchedFields({});
  };

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setTouchedFields((prev) => ({ ...prev, [name]: true }));
  };

  const handleLocationChange = (
    index: number,
    field: keyof Location,
    value: string
  ) => {
    const updatedLocations = [...locations];
    updatedLocations[index][field] = value;
    setLocations(updatedLocations);
    setTouchedFields((prev) => ({
      ...prev,
      [`location-${index}-${field}`]: true,
    }));
  };

  const addLocation = () => {
    setLocations([
      ...locations,
      {
        address: "",
        city: "",
        state: "",
        country: "",
        zipcode: "",
      },
    ]);
  };

  const removeLocation = (index: number) => {
    if (locations.length > 1) {
      const updatedLocations = locations.filter((_, i) => i !== index);
      setLocations(updatedLocations);
    }
  };

  const nextStep = () => {
    let isValid = true;
    const newTouchedFields = { ...touchedFields };

    if (currentStep === 1) {
      // Validate personal info
      const requiredFields: (keyof FormData)[] = [
        "firstName",
        "lastName",
        "phone",
        "gender",
        "password",
      ];
      requiredFields.forEach((field) => {
        if (!formData[field as keyof FormData]) {
          isValid = false;
          newTouchedFields[field] = true;
        }
      });
    } else if (currentStep === 2) {
      // Validate professional info
      if (formData.planType === "specialist" && !formData.specialty) {
        isValid = false;
        newTouchedFields["specialty"] = true;
      }
      if (!formData.bio) {
        isValid = false;
        newTouchedFields["bio"] = true;
      }
    } else if (currentStep === 3) {
      // Validate locations
      for (let i = 0; i < locations.length; i++) {
        const locationFields = [
          "address",
          "city",
          "state",
          "country",
          "zipcode",
        ];
        locationFields.forEach((field) => {
          if (!locations[i][field as keyof Location]) {
            isValid = false;
            newTouchedFields[`location-${i}-${field}`] = true;
          }
        });
      }
    }

    setTouchedFields(newTouchedFields);

    if (isValid) {
      setCurrentStep((prev) => prev + 1);
    } else {
      toast.error("Please fill in all required fields");
    }
  };

  const prevStep = () => setCurrentStep((prev) => prev - 1);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();

      // Append all form data except socials
      Object.entries(formData).forEach(([key, value]) => {
        if (key !== "socials" && value !== null && value !== "") {
          let fieldValue = value;

          // Format specialty for backend
          // Rules:
          // - " & " (ampersand with spaces) → "-"
          // - "(" → "-"
          // - ")" → "" (removed)
          // - spaces and "/" → "-"
          // - collapse multiple hyphens and trim from ends
          if (key === "specialty" && typeof fieldValue === "string") {
            fieldValue = fieldValue
              .replace(/\s*&\s*/g, "-") // ampersand with surrounding spaces → single hyphen
              .replace(/_/g, "-") // safety: convert any underscores to hyphens
              .replace(/\(/g, "-") // opening parenthesis → hyphen
              .replace(/\)/g, "") // closing parenthesis → removed
              .replace(/[\/\s]+/g, "-") // forward slashes and remaining spaces → hyphen
              .replace(/-+/g, "-") // collapse multiple hyphens
              .replace(/^-|-$/g, ""); // trim hyphens from start/end
          }

          formDataToSend.append(key, fieldValue.toString());
        }
      });

      // Handle socials object
      Object.entries(formData.socials).forEach(([socialKey, socialValue]) => {
        if (socialValue) {
          formDataToSend.append(`socials.${socialKey}`, socialValue);
        }
      });

      // Append locations
      formDataToSend.append("locations", JSON.stringify(locations));

      const response = await doctorRegistration(formDataToSend);
      if (response.success) {
        Swal.fire({
          icon: "success",
          title: "Registration Successful",
          html: `
          <div style="text-align: left;">
            <ul style="margin: 0; padding-left: 18px;">
              <li>You can now log in to your account and:</li>
              <li>Upload or update your profile image</li>
              <li>Add and manage your availability schedule</li>
              <li>Edit your personal and professional details</li>
            </ul>
          </div>
  `,
          confirmButtonText: "Got it!",
          confirmButtonColor: "#2563eb",
        });

        resetForm();
        setTimeout(() => onClose(), 2000);
      }
    } catch (error: any) {
      toast.error(error.response.data.error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getInputClass = (fieldName: string, isRequired = true) => {
    const baseClass =
      "w-full px-4 py-3 border-2 rounded-xl focus:outline-none transition-all duration-200 bg-gray-50 focus:bg-white";
    const errorClass =
      "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20";
    const validClass =
      "border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

    if (!isRequired) return `${baseClass} ${validClass}`;

    const isTouched = touchedFields[fieldName];
    const isEmpty = fieldName.includes("location")
      ? locations[parseInt(fieldName.split("-")[1])][
          fieldName.split("-")[2] as keyof Location
        ] === ""
      : formData[fieldName as keyof FormData] === "";

    if (isTouched && isEmpty) {
      return `${baseClass} ${errorClass}`;
    }
    return `${baseClass} ${validClass}`;
  };

  const renderRequiredStar = (isRequired = true) => {
    if (!isRequired) return null;
    return <span className="text-red-500">*</span>;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-blue-500 to-blue-700 rounded-t-2xl p-6">
          <div className="text-center text-white">
            <h3 className="text-2xl font-bold mb-2">Doctor Registration</h3>
            <p className="text-blue-100 text-sm">Join our medical network</p>
          </div>

          <button
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors duration-200 p-2 rounded-full hover:bg-white/10"
            disabled={isSubmitting}
          >
            <FaTimes size={18} />
          </button>
        </div>

        {/* Progress Steps - Reduced to 4 steps since we removed schedule */}
        <div className="flex border-b bg-gray-50">
          {[
            { step: 1, title: "Personal" },
            { step: 2, title: "Professional" },
            { step: 3, title: "Locations" },
            { step: 4, title: "Review" },
          ].map((item) => (
            <div
              key={item.step}
              className={`flex-1 py-4 text-center font-medium transition-all duration-300 ${
                currentStep === item.step
                  ? "text-blue-600 bg-blue-50 border-b-3 border-blue-600"
                  : currentStep > item.step
                  ? "text-green-600 bg-green-50"
                  : "text-gray-500"
              }`}
            >
              <div className="flex items-center justify-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-2 ${
                    currentStep === item.step
                      ? "bg-blue-600 text-white"
                      : currentStep > item.step
                      ? "bg-green-600 text-white"
                      : "bg-gray-300 text-gray-600"
                  }`}
                >
                  {currentStep > item.step ? "✓" : item.step}
                </div>
                <span className="hidden sm:inline">{item.title}</span>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="p-8">
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h4 className="text-2xl font-bold text-gray-800 mb-2">
                  Personal Information
                </h4>
                <p className="text-gray-600">Tell us about yourself</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* First Name */}
                <div className="col-span-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    First Name {renderRequiredStar()}
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    onBlur={() =>
                      setTouchedFields((prev) => ({ ...prev, firstName: true }))
                    }
                    className={getInputClass("firstName")}
                    placeholder="Enter your first name"
                    required
                    disabled={isSubmitting}
                  />
                  {touchedFields.firstName && !formData.firstName && (
                    <p className="mt-1 text-sm text-red-600">
                      First name is required
                    </p>
                  )}
                </div>

                {/* Last Name */}
                <div className="col-span-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Last Name {renderRequiredStar()}
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    onBlur={() =>
                      setTouchedFields((prev) => ({ ...prev, lastName: true }))
                    }
                    className={getInputClass("lastName")}
                    placeholder="Enter your last name"
                    required
                    disabled={isSubmitting}
                  />
                  {touchedFields.lastName && !formData.lastName && (
                    <p className="mt-1 text-sm text-red-600">
                      Last name is required
                    </p>
                  )}
                </div>

                {/* Clinic Email (full width) */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Clinic Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={getInputClass("email", false)}
                    placeholder="Enter clinic email"
                    disabled={isSubmitting}
                  />
                </div>

                {/* Personal Phone */}
                <div className="col-span-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Personal Phone Number <small>(10 digits only)</small>{" "}
                    {renderRequiredStar()}
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    onBlur={() =>
                      setTouchedFields((prev) => ({ ...prev, phone: true }))
                    }
                    className={getInputClass("phone")}
                    placeholder="Enter personal phone number"
                    required
                    maxLength={10}
                    minLength={10}
                    disabled={isSubmitting}
                  />
                  {touchedFields.phone && !formData.phone && (
                    <p className="mt-1 text-sm text-red-600">
                      Phone number is required
                    </p>
                  )}
                </div>

                {/* Clinic Phone -  */}
                <div className="col-span-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Clinic Phone Number <small>(10 digits only)</small>
                  </label>
                  <input
                    type="tel"
                    name="clinicphone"
                    value={formData.clinicphone}
                    onChange={handleInputChange}
                    onBlur={() =>
                      setTouchedFields((prev) => ({
                        ...prev,
                        clinicphone: true,
                      }))
                    }
                    className={getInputClass("clinicphone", false)}
                    placeholder="Enter clinic phone number (optional)"
                    maxLength={10}
                    minLength={10}
                    disabled={isSubmitting}
                  />
                </div>

                {/* Gender */}
                <div className="col-span-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Gender {renderRequiredStar()}
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    onBlur={() =>
                      setTouchedFields((prev) => ({ ...prev, gender: true }))
                    }
                    className={getInputClass("gender")}
                    required
                    disabled={isSubmitting}
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                  {touchedFields.gender && !formData.gender && (
                    <p className="mt-1 text-sm text-red-600">
                      Gender is required
                    </p>
                  )}
                </div>

                {/* Password */}
                <div className="col-span-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Password {renderRequiredStar()}
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    onBlur={() =>
                      setTouchedFields((prev) => ({ ...prev, password: true }))
                    }
                    className={getInputClass("password")}
                    placeholder="Create a password"
                    required
                    disabled={isSubmitting}
                  />
                  {touchedFields.password && !formData.password && (
                    <p className="mt-1 text-sm text-red-600">
                      Password is required
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h4 className="text-2xl font-bold text-gray-800 mb-2">
                  Professional Details
                </h4>
                <p className="text-gray-600">Share your medical expertise</p>
              </div>

              <div className="bg-blue-50 p-6 rounded-xl">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  I am a: {renderRequiredStar()}
                </label>
                <div className="flex flex-col sm:flex-row gap-4">
                  <label className="flex items-center bg-white p-4 rounded-lg border-2 border-gray-200 hover:border-blue-300 cursor-pointer transition-all duration-200">
                    <input
                      type="radio"
                      name="planType"
                      value="general"
                      checked={formData.planType === "general"}
                      onChange={handleInputChange}
                      className="text-blue-600 focus:ring-blue-500 h-4 w-4"
                      disabled={isSubmitting}
                    />
                    <span className="ml-3 font-medium">General Doctor</span>
                  </label>
                  <label className="flex items-center bg-white p-4 rounded-lg border-2 border-gray-200 hover:border-blue-300 cursor-pointer transition-all duration-200">
                    <input
                      type="radio"
                      name="planType"
                      value="specialist"
                      checked={formData.planType === "specialist"}
                      onChange={handleInputChange}
                      className="text-blue-600 focus:ring-blue-500 h-4 w-4"
                      disabled={isSubmitting}
                    />
                    <span className="ml-3 font-medium">Specialist</span>
                  </label>
                </div>
              </div>

              {formData.planType === "specialist" && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Specialty {renderRequiredStar()}
                  </label>
                  <select
                    name="specialty"
                    value={formData.specialty}
                    onChange={handleInputChange}
                    onBlur={() =>
                      setTouchedFields((prev) => ({ ...prev, specialty: true }))
                    }
                    className={getInputClass(
                      "specialty",
                      formData.planType === "specialist"
                    )}
                    required={formData.planType === "specialist"}
                    disabled={isSubmitting}
                  >
                    <option value="">Select Specialty</option>
                    {specialties.map((spec) => (
                      <option key={spec} value={spec}>
                        {spec}
                      </option>
                    ))}
                  </select>
                  {touchedFields.specialty &&
                    !formData.specialty &&
                    formData.planType === "specialist" && (
                      <p className="mt-1 text-sm text-red-600">
                        Specialty is required
                      </p>
                    )}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Years of Experience {renderRequiredStar()}
                  </label>
                  <input
                    type="number"
                    name="experience"
                    value={formData.experience}
                    onChange={handleInputChange}
                    min="0"
                    className={getInputClass("experience", false)}
                    placeholder="Enter years of experience"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Qualification {renderRequiredStar()}
                  </label>
                  <input
                    type="text"
                    name="qualification"
                    value={formData.qualification}
                    onChange={handleInputChange}
                    className={getInputClass("qualification", false)}
                    placeholder="e.g., MD, MBBS, etc."
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Social Media Section */}
              <div className="bg-blue-50 p-6 rounded-xl">
                <h5 className="text-lg font-semibold mb-4 text-blue-700">
                  Social Media (Optional)
                </h5>
                <div className="space-y-4">
                  {["instagram", "facebook", "linkedin"].map((platform) => (
                    <div key={platform}>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 capitalize">
                        {platform} Handle
                      </label>
                      <input
                        type="text"
                        name={`socials.${platform}`}
                        value={
                          formData.socials[platform as keyof Socials] || ""
                        }
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            socials: {
                              ...formData.socials,
                              [platform]: e.target.value,
                            },
                          })
                        }
                        className={getInputClass(`socials.${platform}`, false)}
                        placeholder={`Your ${platform} username`}
                        disabled={isSubmitting}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Biography {renderRequiredStar()}
                </label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  onBlur={() =>
                    setTouchedFields((prev) => ({ ...prev, bio: true }))
                  }
                  rows={4}
                  className={getInputClass("bio")}
                  placeholder="Tell us about your medical background and experience..."
                  required
                  disabled={isSubmitting}
                />
                {touchedFields.bio && !formData.bio && (
                  <p className="mt-1 text-sm text-red-600">
                    Biography is required
                  </p>
                )}
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h4 className="text-2xl font-bold text-gray-800 mb-2">
                  Practice Locations
                </h4>
                <p className="text-gray-600">Where do you practice medicine?</p>
              </div>

              {locations.map((location, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-r from-blue-50 to-white p-6 rounded-xl border border-blue-200 relative"
                >
                  {locations.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLocation(index)}
                      className="absolute top-4 right-4 text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 p-2 rounded-full transition-colors duration-200"
                      disabled={isSubmitting}
                    >
                      <FaMinus size={14} />
                    </button>
                  )}

                  <h5 className="text-lg font-semibold mb-4 flex items-center text-blue-700">
                    <FaMapMarkerAlt className="mr-2 text-blue-500" />
                    Location {index + 1}
                  </h5>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Address {renderRequiredStar()}
                      </label>
                      <input
                        type="text"
                        value={location.address}
                        onChange={(e) =>
                          handleLocationChange(index, "address", e.target.value)
                        }
                        onBlur={() =>
                          setTouchedFields((prev) => ({
                            ...prev,
                            [`location-${index}-address`]: true,
                          }))
                        }
                        className={getInputClass(`location-${index}-address`)}
                        placeholder="Enter street address"
                        required
                        disabled={isSubmitting}
                      />
                      {touchedFields[`location-${index}-address`] &&
                        !location.address && (
                          <p className="mt-1 text-sm text-red-600">
                            Address is required
                          </p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          City {renderRequiredStar()}
                        </label>
                        <input
                          type="text"
                          value={location.city}
                          onChange={(e) =>
                            handleLocationChange(index, "city", e.target.value)
                          }
                          onBlur={() =>
                            setTouchedFields((prev) => ({
                              ...prev,
                              [`location-${index}-city`]: true,
                            }))
                          }
                          className={getInputClass(`location-${index}-city`)}
                          placeholder="Enter city"
                          required
                          disabled={isSubmitting}
                        />
                        {touchedFields[`location-${index}-city`] &&
                          !location.city && (
                            <p className="mt-1 text-sm text-red-600">
                              City is required
                            </p>
                          )}
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          State {renderRequiredStar()}
                        </label>
                        <input
                          type="text"
                          value={location.state}
                          onChange={(e) =>
                            handleLocationChange(index, "state", e.target.value)
                          }
                          onBlur={() =>
                            setTouchedFields((prev) => ({
                              ...prev,
                              [`location-${index}-state`]: true,
                            }))
                          }
                          className={getInputClass(`location-${index}-state`)}
                          placeholder="Enter state"
                          required
                          disabled={isSubmitting}
                        />
                        {touchedFields[`location-${index}-state`] &&
                          !location.state && (
                            <p className="mt-1 text-sm text-red-600">
                              State is required
                            </p>
                          )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Country {renderRequiredStar()}
                        </label>
                        <input
                          type="text"
                          value={location.country}
                          onChange={(e) =>
                            handleLocationChange(
                              index,
                              "country",
                              e.target.value
                            )
                          }
                          onBlur={() =>
                            setTouchedFields((prev) => ({
                              ...prev,
                              [`location-${index}-country`]: true,
                            }))
                          }
                          className={getInputClass(`location-${index}-country`)}
                          placeholder="Enter country"
                          required
                          disabled={isSubmitting}
                        />
                        {touchedFields[`location-${index}-country`] &&
                          !location.country && (
                            <p className="mt-1 text-sm text-red-600">
                              Country is required
                            </p>
                          )}
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Zip Code {renderRequiredStar()}
                        </label>
                        <input
                          type="text"
                          value={location.zipcode}
                          onChange={(e) =>
                            handleLocationChange(
                              index,
                              "zipcode",
                              e.target.value
                            )
                          }
                          onBlur={() =>
                            setTouchedFields((prev) => ({
                              ...prev,
                              [`location-${index}-zipcode`]: true,
                            }))
                          }
                          className={getInputClass(`location-${index}-zipcode`)}
                          placeholder="Enter zip code"
                          required
                          disabled={isSubmitting}
                        />
                        {touchedFields[`location-${index}-zipcode`] &&
                          !location.zipcode && (
                            <p className="mt-1 text-sm text-red-600">
                              Zip code is required
                            </p>
                          )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={addLocation}
                className="flex items-center text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-4 py-3 rounded-xl transition-colors duration-200 font-medium"
                disabled={isSubmitting}
              >
                <FaPlus className="mr-2" /> Add Another Location
              </button>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h4 className="text-3xl font-bold text-blue-600 mb-2">
                  Review Your Information
                </h4>
                <p className="text-gray-600">
                  Please verify all details before submitting
                </p>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-white rounded-xl p-6 shadow-lg border border-blue-100">
                <h5 className="text-xl font-semibold mb-4 text-blue-700 border-b pb-2 border-blue-200">
                  Personal Information
                </h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-sm text-gray-500">First Name</p>
                    <p className="font-medium text-gray-800">
                      {formData.firstName}
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-sm text-gray-500">Last Name</p>
                    <p className="font-medium text-gray-800">
                      {formData.lastName}
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-sm text-gray-500">Gender</p>
                    <p className="font-medium text-gray-800 capitalize">
                      {formData.gender}
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium text-gray-800">
                      {formData.email && formData.email.trim() !== ""
                        ? formData.email
                        : "Not provided"}
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-sm text-gray-500">Personal Phone</p>
                    <p className="font-medium text-gray-800">
                      {formData.phone}
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-sm text-gray-500">Clinic Phone</p>
                    <p className="font-medium text-gray-800">
                      {formData.clinicphone}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-white rounded-xl p-6 shadow-lg border border-blue-100">
                <h5 className="text-xl font-semibold mb-4 text-blue-700 border-b pb-2 border-blue-200">
                  Professional Details
                </h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Doctor Type */}
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-sm text-gray-500">Doctor Type</p>
                    <p className="font-medium text-gray-800">
                      {formData.planType === "general"
                        ? "General Doctor"
                        : "Specialist"}
                    </p>
                  </div>

                  {/* Specialty (conditionally shown) */}
                  {formData.planType === "specialist" && (
                    <div className="bg-white p-4 rounded-lg shadow-sm">
                      <p className="text-sm text-gray-500">Specialty</p>
                      <p className="font-medium text-gray-800">
                        {formData.specialty || "Not specified"}
                      </p>
                    </div>
                  )}

                  {/* Experience */}
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-sm text-gray-500">Years of Experience</p>
                    <p className="font-medium text-gray-800">
                      {formData.experience || "0"} years
                    </p>
                  </div>

                  {/* Qualification */}
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-sm text-gray-500">Qualification</p>
                    <p className="font-medium text-gray-800">
                      {formData.qualification || "Not specified"}
                    </p>
                  </div>

                  {/* Social Media */}
                  <div className="md:col-span-2 bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-sm text-gray-500 mb-2">Social Media</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {formData.socials?.instagram && (
                        <div className="flex items-center">
                          <span className="bg-blue-100 text-blue-800 p-2 rounded-lg mr-2">
                            <FaInstagram />
                          </span>
                          <p className="font-medium text-gray-800 truncate">
                            {formData.socials.instagram}
                          </p>
                        </div>
                      )}
                      {formData.socials?.facebook && (
                        <div className="flex items-center">
                          <span className="bg-blue-100 text-blue-800 p-2 rounded-lg mr-2">
                            <FaFacebook />
                          </span>
                          <p className="font-medium text-gray-800 truncate">
                            {formData.socials.facebook}
                          </p>
                        </div>
                      )}
                      {formData.socials?.linkedin && (
                        <div className="flex items-center">
                          <span className="bg-blue-100 text-blue-800 p-2 rounded-lg mr-2">
                            <FaLinkedin />
                          </span>
                          <p className="font-medium text-gray-800 truncate">
                            {formData.socials.linkedin}
                          </p>
                        </div>
                      )}
                      {!formData.socials?.instagram &&
                        !formData.socials?.facebook &&
                        !formData.socials?.linkedin && (
                          <p className="text-gray-500 italic">
                            No social media provided
                          </p>
                        )}
                    </div>
                  </div>

                  {/* Biography */}
                  <div className="md:col-span-2 bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-sm text-gray-500">Biography</p>
                    <p className="font-medium text-gray-800 whitespace-pre-line">
                      {formData.bio || "No biography provided"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-white rounded-xl p-6 shadow-lg border border-blue-100">
                <h5 className="text-xl font-semibold mb-4 text-blue-700 border-b pb-2 border-blue-200">
                  Practice Locations
                </h5>
                <div className="space-y-4">
                  {locations.map((location, index) => (
                    <div
                      key={index}
                      className="bg-white p-4 rounded-lg shadow-sm"
                    >
                      <h6 className="font-medium text-gray-800 flex items-center mb-3">
                        <FaMapMarkerAlt className="text-blue-500 mr-2" />
                        Location {index + 1}
                      </h6>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <p className="text-sm text-gray-500">Address</p>
                          <p className="font-medium text-gray-800">
                            {location.address}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">City</p>
                          <p className="font-medium text-gray-800">
                            {location.city}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">State</p>
                          <p className="font-medium text-gray-800">
                            {location.state}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Country</p>
                          <p className="font-medium text-gray-800">
                            {location.country}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Zip Code</p>
                          <p className="font-medium text-gray-800">
                            {location.zipcode}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border-2 border-blue-200">
                <label className="inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="rounded text-blue-600 focus:ring-blue-500 h-5 w-5"
                    required
                    disabled={isSubmitting}
                  />
                  <span className="ml-3 text-gray-700">
                    I certify that all information provided is accurate and
                    agree to the{" "}
                    <a
                      href="terms"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 underline"
                    >
                      Terms of Service
                    </a>{" "}
                    and{" "}
                    <a
                      href="/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 underline"
                    >
                      Privacy Policy
                    </a>
                    .
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex flex-col sm:flex-row justify-between gap-4 mt-8 pt-6 border-t border-gray-200">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="flex items-center justify-center px-6 py-3 border-2 border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-medium w-full sm:w-auto"
                disabled={isSubmitting}
              >
                <FaChevronLeft className="mr-2" /> Previous
              </button>
            ) : (
              <div></div>
            )}

            {currentStep < 4 ? (
              <button
                type="button"
                onClick={nextStep}
                className="flex items-center justify-center px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-xl hover:from-blue-600 hover:to-blue-800 transition-all duration-200 font-medium transform hover:scale-105 w-full sm:w-auto"
                disabled={isSubmitting}
              >
                Next <FaChevronRight className="ml-2" />
              </button>
            ) : (
              <button
                type="submit"
                className="px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-xl hover:from-blue-600 hover:to-blue-800 font-semibold text-lg shadow-lg flex items-center justify-center transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none w-full sm:w-auto"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <FaSpinner className="animate-spin mr-2" />
                    Registering...
                  </>
                ) : (
                  <>
                    <svg
                      className="w-5 h-5 mr-2"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Complete Registration
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
