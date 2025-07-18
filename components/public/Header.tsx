"use client";

import { useState, useRef, ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import {
  FaUser,
  FaSignInAlt,
  FaTimes,
  FaChevronRight,
  FaChevronLeft,
  FaImage,
  FaTrash,
  FaMapMarkerAlt,
  FaPlus,
  FaCalendarAlt,
  FaMinus,
  FaSpinner,
  FaInstagram,
  FaFacebook,
  FaLinkedin,
} from "react-icons/fa";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Image from "next/image";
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
] as const;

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
  planType: PlanType;
  specialty: Specialty | "";
  bio: string;
  password: "";
  image: File | null;
  experience: number | "";
  qualification: string;
  socials: Socials;
  schedule: {
    [day: string]: {
      isAvailable: boolean;
      startTime: string;
      endTime: string;
    };
  };
}

export default function Header() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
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
  const fileInputRef = useRef<HTMLInputElement>(null);

  interface ScheduleDay {
    isAvailable: boolean;
    startTime: string;
    endTime: string;
  }

  interface Socials {
    instagram?: string;
    facebook?: string;
    linkedin?: string;
  }

  interface FormData {
    firstName: string;
    lastName: string;
    gender: string;
    email: string;
    phone: string;
    planType: string;
    specialty: string;
    bio: string;
    password: string;
    image: File | null;
    experience: string;
    qualification: string;
    socials: Socials;
    schedule: {
      monday: ScheduleDay;
      tuesday: ScheduleDay;
      wednesday: ScheduleDay;
      thursday: ScheduleDay;
      friday: ScheduleDay;
      saturday: ScheduleDay;
      sunday: ScheduleDay;
    };
  }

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
    image: null,
    experience: "",
    qualification: "",
    socials: {},
    schedule: {
      monday: { isAvailable: true, startTime: "9:00AM", endTime: "5:00PM" },
      tuesday: { isAvailable: true, startTime: "9:00AM", endTime: "5:00PM" },
      wednesday: { isAvailable: true, startTime: "9:00AM", endTime: "5:00PM" },
      thursday: { isAvailable: true, startTime: "9:00AM", endTime: "5:00PM" },
      friday: { isAvailable: true, startTime: "9:00AM", endTime: "5:00PM" },
      saturday: { isAvailable: false, startTime: "", endTime: "" },
      sunday: { isAvailable: false, startTime: "", endTime: "" },
    },
  });

  const resetForm = () => {
    setFormData({
      firstName: "",
      lastName: "",
      gender: "male",
      email: "",
      phone: "",
      password: "",
      planType: "general",
      specialty: "",
      bio: "",
      image: null,
      experience: "",
      qualification: "",
      socials: {},
      schedule: {
        monday: { isAvailable: true, startTime: "9:00AM", endTime: "5:00PM" },
        tuesday: { isAvailable: true, startTime: "9:00AM", endTime: "5:00PM" },
        wednesday: {
          isAvailable: true,
          startTime: "9:00AM",
          endTime: "5:00PM",
        },
        thursday: { isAvailable: true, startTime: "9:00AM", endTime: "5:00PM" },
        friday: { isAvailable: true, startTime: "9:00AM", endTime: "5:00PM" },
        saturday: { isAvailable: false, startTime: "", endTime: "" },
        sunday: { isAvailable: false, startTime: "", endTime: "" },
      },
    });
    setLocations([
      { address: "", city: "", state: "", country: "", zipcode: "" },
    ]);
    setImagePreview(null);
    setCurrentStep(1);
  };
  const handleScheduleChange = (
    day: keyof FormData["schedule"],
    field: keyof ScheduleDay,
    value: any
  ) => {
    setFormData((prev) => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        [day]: {
          ...prev.schedule[day],
          [field]: value,
        },
      },
    }));
  };
  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLocationChange = (
    index: number,
    field: keyof Location,
    value: string
  ) => {
    const updatedLocations = [...locations];
    updatedLocations[index][field] = value;
    setLocations(updatedLocations);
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

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({ ...prev, image: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setFormData((prev) => ({ ...prev, image: null }));
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const nextStep = () => setCurrentStep((prev) => prev + 1);
  const prevStep = () => setCurrentStep((prev) => prev - 1);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();

      // Append all form data except image and socials
      Object.entries(formData).forEach(([key, value]) => {
        if (
          key !== "image" &&
          key !== "socials" &&
          value !== null &&
          value !== ""
        ) {
          formDataToSend.append(key, value.toString());
        }
      });

      // Handle image separately (append the actual File object)
      if (formData.image instanceof File) {
        formDataToSend.append("image", formData.image);
      }

      // Handle socials object
      Object.entries(formData.socials).forEach(([socialKey, socialValue]) => {
        if (socialValue) {
          formDataToSend.append(`socials.${socialKey}`, socialValue);
        }
      });

      // Append locations
      formDataToSend.append("locations", JSON.stringify(locations));

      // Debug: Log FormData contents
      console.log("FormData being sent:");
      for (const [key, value] of formDataToSend.entries()) {
        console.log(
          key,
          value instanceof File ? `[File: ${value.name}]` : value
        );
      }

      const response = await axios.post("/api/doctors", formDataToSend, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.success) {
        toast.success("Registration successful!");
        resetForm();
        setTimeout(() => setIsModalOpen(false), 2000);
      }
    } catch (error) {
      toast.error("Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);

    try {
      const response = await axios.post("/api/doctor-login", loginData);

      if (response.data.success) {
        const doctorData = response.data.doctor;
        localStorage.setItem("doctorData", JSON.stringify(doctorData));
        toast.success("Login successful!");
        setTimeout(() => {
          setIsLoginModalOpen(false);
          // Redirect or handle successful login
          window.location.href = "/dashboard"; // Example redirect
        }, 1000);
      }
    } catch (error) {
      console.error("Login failed:", error);
      toast.error("Login failed. Please check your credentials.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <>
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          {/* Logo */}
          <Link href="/#home" className="flex items-center space-x-3">
            <div className="bg-blue-100 p-1.5 rounded-full shadow-md">
              <Image
                src="/img/doctor-logo.png"
                alt="MedConnect Logo"
                width={50}
                height={50}
                priority
                className="rounded-full"
              />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
              {<span className="text-blue-600">Dr</span>}
              <span className="ml-1 text-gray-900 font-extrabold">Bridge</span>
            </h1>
          </Link>
          {/* Title */}

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            {/* <Link
              href="/doctors/type/specialist"
              className="text-gray-700 hover:text-blue-600 transition"
            >
              Our Specialists
            </Link>
            <Link
              href="/doctors/type/general"
              className="text-gray-700 hover:text-blue-600 transition"
            >
              Our Generalist
            </Link> */}
            <Link
              href="/#faqs"
              className="text-gray-700 hover:text-blue-600 transition"
            >
              FAQ's
            </Link>
            <Link
              href="/#howitworks"
              className="text-gray-700 hover:text-blue-600 transition"
            >
              About Us
            </Link>
            <Link
              href="/#contact"
              className="text-gray-700 hover:text-blue-600 transition"
            >
              Contact Us
            </Link>
            <div className="flex items-center space-x-4 ml-6">
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center text-blue-600 hover:text-blue-800 transition"
              >
                <FaUser className="mr-1" />
                Register
              </button>
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="flex items-center bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                <FaSignInAlt className="mr-2" />
                Login
              </button>
            </div>
          </nav>
        </div>
      </header>

      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="relative bg-gradient-to-r from-blue-500 to-blue-700 rounded-t-2xl p-6">
              <div className="text-center text-white">
                <h3 className="text-2xl font-bold mb-2">Doctor Registration</h3>
                <p className="text-blue-100 text-sm">
                  Join our medical network
                </p>
              </div>

              <button
                onClick={() => {
                  resetForm();
                  setIsModalOpen(false);
                }}
                className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors duration-200 p-2 rounded-full hover:bg-white/10"
                disabled={isSubmitting}
              >
                <FaTimes size={18} />
              </button>
            </div>

            {/* Progress Steps */}
            <div className="flex border-b bg-gray-50">
              {[
                { step: 1, title: "Personal" },
                { step: 2, title: "Professional" },
                { step: 3, title: "Schedule" },
                { step: 4, title: "Locations" },
                { step: 5, title: "Review" },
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
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        First Name
                      </label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-gray-50 focus:bg-white"
                        placeholder="Enter your first name"
                        required
                        disabled={isSubmitting}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Last Name
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-gray-50 focus:bg-white"
                        placeholder="Enter your last name"
                        required
                        disabled={isSubmitting}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Clinic Email Address
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-gray-50 focus:bg-white"
                        placeholder="Enter clinic email"
                        required
                        disabled={isSubmitting}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Clinic Phone Number
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-gray-50 focus:bg-white"
                        placeholder="Enter clinic phone number"
                        required
                        disabled={isSubmitting}
                      />
                    </div>

                    {/* Gender and Password side by side */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Gender
                      </label>
                      <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-gray-50 focus:bg-white"
                        required
                        disabled={isSubmitting}
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Password
                      </label>
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-gray-50 focus:bg-white"
                        placeholder="Create a password"
                        required
                        disabled={isSubmitting}
                      />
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
                    <p className="text-gray-600">
                      Share your medical expertise
                    </p>
                  </div>

                  <div className="bg-blue-50 p-6 rounded-xl">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      I am a:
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
                        Specialty
                      </label>
                      <select
                        name="specialty"
                        value={formData.specialty}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-gray-50 focus:bg-white"
                        required
                        disabled={isSubmitting}
                      >
                        <option value="">Select Specialty</option>
                        {specialties.map((spec) => (
                          <option key={spec} value={spec}>
                            {spec}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Years of Experience
                      </label>
                      <input
                        type="number"
                        name="experience"
                        value={formData.experience}
                        onChange={handleInputChange}
                        min="0"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-gray-50 focus:bg-white"
                        placeholder="Enter years of experience"
                        disabled={isSubmitting}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Qualification
                      </label>
                      <input
                        type="text"
                        name="qualification"
                        value={formData.qualification}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-gray-50 focus:bg-white"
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
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-white"
                            placeholder={`Your ${platform} username`}
                            disabled={isSubmitting}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Biography
                    </label>
                    <textarea
                      name="bio"
                      value={formData.bio}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-gray-50 focus:bg-white resize-none"
                      placeholder="Tell us about your medical background and experience..."
                      required
                      disabled={isSubmitting}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Profile Image
                    </label>
                    {imagePreview ? (
                      <div className="flex items-center space-x-6 bg-gray-50 p-4 rounded-xl">
                        <div className="relative w-24 h-24 rounded-xl overflow-hidden border-2 border-gray-200">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={removeImage}
                          className="flex items-center text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-lg transition-colors duration-200"
                          disabled={isSubmitting}
                        >
                          <FaTrash className="mr-2" /> Remove Image
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center w-full">
                        <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-blue-300 border-dashed rounded-xl cursor-pointer bg-blue-50 hover:bg-blue-100 transition-colors duration-200">
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <FaImage className="w-10 h-10 mb-3 text-blue-400" />
                            <p className="mb-2 text-sm text-blue-600 font-medium">
                              Click to upload profile image
                            </p>
                            <p className="text-xs text-blue-500">
                              PNG, JPG (MAX. 5MB)
                            </p>
                          </div>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="hidden"
                            disabled={isSubmitting}
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              )}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <h4 className="text-2xl font-bold text-gray-800 mb-2 flex items-center justify-center">
                      <FaCalendarAlt className="mr-2 text-blue-600" />
                      Weekly Schedule
                    </h4>
                    <p className="text-gray-600">
                      Set your weekly availability
                    </p>
                  </div>

                  <div className="space-y-4">
                    {[
                      "monday",
                      "tuesday",
                      "wednesday",
                      "thursday",
                      "friday",
                      "saturday",
                      "sunday",
                    ].map((day) => (
                      <div key={day} className="bg-gray-50 p-4 rounded-xl">
                        <div className="flex items-center justify-between mb-3">
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={
                                formData.schedule[
                                  day as keyof typeof formData.schedule
                                ]?.isAvailable ?? false
                              }
                              onChange={(e) =>
                                handleScheduleChange(
                                  day as keyof typeof formData.schedule,
                                  "isAvailable",
                                  e.target.checked
                                )
                              }
                              className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                            />
                            <span className="ml-2 font-medium text-gray-700 capitalize">
                              {day}
                            </span>
                          </label>
                        </div>

                        {formData.schedule[
                          day as keyof typeof formData.schedule
                        ]?.isAvailable && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Opening Time
                              </label>
                              <select
                                value={
                                  formData.schedule[
                                    day as keyof typeof formData.schedule
                                  ]?.startTime || ""
                                }
                                onChange={(e) =>
                                  handleScheduleChange(
                                    day as keyof typeof formData.schedule,
                                    "startTime",
                                    e.target.value
                                  )
                                }
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-gray-50 focus:bg-white"
                                disabled={isSubmitting}
                              >
                                <option value="">Select time</option>
                                {Array.from({ length: 24 }).map((_, i) => {
                                  const hour = i % 12 || 12;
                                  const ampm = i < 12 ? "AM" : "PM";
                                  return (
                                    <option key={i} value={`${hour}:00${ampm}`}>
                                      {`${hour}:00 ${ampm}`}
                                    </option>
                                  );
                                })}
                              </select>
                            </div>

                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Closing Time
                              </label>
                              <select
                                value={
                                  formData.schedule[
                                    day as keyof typeof formData.schedule
                                  ]?.endTime || ""
                                }
                                onChange={(e) =>
                                  handleScheduleChange(
                                    day as keyof typeof formData.schedule,
                                    "endTime",
                                    e.target.value
                                  )
                                }
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-gray-50 focus:bg-white"
                                disabled={isSubmitting}
                              >
                                <option value="">Select time</option>
                                {Array.from({ length: 24 }).map((_, i) => {
                                  const hour = i % 12 || 12;
                                  const ampm = i < 12 ? "AM" : "PM";
                                  return (
                                    <option key={i} value={`${hour}:00${ampm}`}>
                                      {`${hour}:00 ${ampm}`}
                                    </option>
                                  );
                                })}
                              </select>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <h4 className="text-2xl font-bold text-gray-800 mb-2">
                      Practice Locations
                    </h4>
                    <p className="text-gray-600">
                      Where do you practice medicine?
                    </p>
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
                            Address
                          </label>
                          <input
                            type="text"
                            value={location.address}
                            onChange={(e) =>
                              handleLocationChange(
                                index,
                                "address",
                                e.target.value
                              )
                            }
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-white"
                            placeholder="Enter street address"
                            required
                            disabled={isSubmitting}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              City
                            </label>
                            <input
                              type="text"
                              value={location.city}
                              onChange={(e) =>
                                handleLocationChange(
                                  index,
                                  "city",
                                  e.target.value
                                )
                              }
                              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-white"
                              placeholder="Enter city"
                              required
                              disabled={isSubmitting}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              State
                            </label>
                            <input
                              type="text"
                              value={location.state}
                              onChange={(e) =>
                                handleLocationChange(
                                  index,
                                  "state",
                                  e.target.value
                                )
                              }
                              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-white"
                              placeholder="Enter state"
                              required
                              disabled={isSubmitting}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Country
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
                              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-white"
                              placeholder="Enter country"
                              required
                              disabled={isSubmitting}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Zip Code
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
                              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-white"
                              placeholder="Enter zip code"
                              required
                              disabled={isSubmitting}
                            />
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
                          {formData.email}
                        </p>
                      </div>
                      <div className="bg-white p-4 rounded-lg shadow-sm">
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="font-medium text-gray-800">
                          {formData.phone}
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
                        <p className="text-sm text-gray-500">
                          Years of Experience
                        </p>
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
                        <p className="text-sm text-gray-500 mb-2">
                          Social Media
                        </p>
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

                      {/* Profile Image */}
                      {imagePreview && (
                        <div className="md:col-span-2 bg-white p-4 rounded-lg shadow-sm">
                          <p className="text-sm text-gray-500">Profile Image</p>
                          <div className="flex justify-center mt-2">
                            <div className="w-32 h-32 rounded-lg overflow-hidden border border-gray-200">
                              <img
                                src={imagePreview}
                                alt="Preview"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </div>
                        </div>
                      )}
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
                          href="#"
                          className="text-blue-600 hover:text-blue-800 underline"
                        >
                          Terms of Service
                        </a>{" "}
                        and{" "}
                        <a
                          href="#"
                          className="text-blue-600 hover:text-blue-800 underline"
                        >
                          Privacy Policy
                        </a>
                      </span>
                    </label>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
                {currentStep > 1 ? (
                  <button
                    type="button"
                    onClick={prevStep}
                    className="flex items-center px-6 py-3 border-2 border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-medium"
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
                    className="flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-xl hover:from-blue-600 hover:to-blue-800 transition-all duration-200 font-medium transform hover:scale-105"
                    disabled={isSubmitting}
                  >
                    Next <FaChevronRight className="ml-2" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-xl hover:from-blue-600 hover:to-blue-800 font-semibold text-lg shadow-lg flex items-center justify-center transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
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
      )}
      {isLoginModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all duration-300 scale-100 opacity-100">
            {/* Header with blue gradient background */}
            <div className="relative bg-gradient-to-r from-blue-500 to-blue-700 rounded-t-2xl p-6">
              <div className="flex flex-col items-center text-white">
                <div className="mb-4 relative">
                  <div className="absolute inset-0 bg-white rounded-full blur-xl opacity-10"></div>
                  <Image
                    src="/img/doctor-logo.png"
                    alt="Doctor Logo"
                    width={80}
                    height={80}
                    className="rounded-full border-4 border-white/20 shadow-xl relative z-10 bg-white p-1"
                    priority
                  />
                </div>
                <h2 className="text-2xl font-bold mb-1">Welcome Back</h2>
                <p className="text-blue-100 text-sm">
                  Please sign in to your account
                </p>
              </div>

              {/* Close button */}
              <button
                onClick={() => {
                  setIsLoginModalOpen(false);
                  setLoginData({ email: "", password: "" });
                }}
                className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors duration-200 p-2 rounded-full hover:bg-white/10"
                disabled={isLoggingIn}
              >
                <FaTimes size={18} />
              </button>
            </div>

            {/* Form section */}
            <div className="p-8">
              <form onSubmit={handleLoginSubmit} className="space-y-6">
                {/* Email field */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={loginData.email}
                      onChange={(e) =>
                        setLoginData({ ...loginData, email: e.target.value })
                      }
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-gray-50 focus:bg-white"
                      placeholder="Enter your email"
                      required
                      disabled={isLoggingIn}
                    />
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                      <svg
                        className="w-5 h-5 text-gray-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                        <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Password field */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      value={loginData.password}
                      onChange={(e) =>
                        setLoginData({ ...loginData, password: e.target.value })
                      }
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-gray-50 focus:bg-white"
                      placeholder="Enter your password"
                      required
                      disabled={isLoggingIn}
                    />
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                      <svg
                        className="w-5 h-5 text-gray-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Login button */}
                <div className="pt-4">
                  <button
                    type="submit"
                    className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-xl hover:from-blue-600 hover:to-blue-800 font-semibold flex items-center justify-center transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    disabled={isLoggingIn}
                  >
                    {isLoggingIn ? (
                      <>
                        <FaSpinner className="animate-spin mr-2" />
                        Signing in...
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
                            d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Sign In
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Additional options */}
              <div className="mt-6 text-center">
                <a
                  href="#"
                  className="text-sm text-blue-600 hover:text-blue-800 transition-colors duration-200 font-medium"
                >
                  Forgot your password?
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
