"use client";

import { useState, FormEvent } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaTimes, FaSpinner } from "react-icons/fa";
import Image from "next/image";
import { useDoctorStore } from "@stores/doctorStore";
import { useRouter } from "next/navigation";
interface DoctorLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DoctorLoginModal({
  isOpen,
  onClose,
}: DoctorLoginModalProps) {
  const [loginData, setLoginData] = useState({
    email: "samantha@gmail.com",
    password: "1234",
    // email: "",
    //password: "",
  });
  const { setDoctor } = useDoctorStore();
  const router = useRouter();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [touched, setTouched] = useState({
    email: false,
    password: false,
  });

  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });

  const validate = () => {
    let valid = true;
    const newErrors = { email: "", password: "" };

    if (!loginData.email) {
      newErrors.email = "Email is required";
      valid = false;
    } else if (!/\S+@\S+\.\S+/.test(loginData.email)) {
      newErrors.email = "Enter a valid email address";
      valid = false;
    }

    if (!loginData.password) {
      newErrors.password = "Password is required";
      valid = false;
    } else if (loginData.password.length < 4) {
      newErrors.password = "Password must be at least 4 characters";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setTouched({ ...touched, [e.target.name]: true });
    validate();
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoggingIn(true);

    try {
      const response = await axios.post("/api/doctor-login", loginData);

      if (response.data.success) {
        const doctorData = response.data.doctor;

        // Clean the data before storing (remove server metadata)
        const { createdAt, updatedAt, __v, ...cleanDoctorData } = doctorData;

        // Store in Zustand
        setDoctor(cleanDoctorData);
        // console.log(cleanDoctorData.referrals);
        // const matchingReferralsCount = cleanDoctorData.referrals.filter(
        //   (ref: any) => ref.referredTo === cleanDoctorData.id
        // ).length;

        // console.log(matchingReferralsCount);
        //console.log(cleanDoctorData);
        // Verify the store was updated
        // const currentDoctor = useDoctorStore.getState().doctor;
        // console.log("Store verification:", currentDoctor !== null); // should be true
        // return;
        toast.success("Login successful!");

        setTimeout(() => {
          onClose();
          //window.open("/dashboard", "_blank", "noopener,noreferrer");
          //router.push("/dashboard");
        }, 300);
        return; // Move return after all success actions
      }
    } catch (error) {
      toast.error("Login failed. Please try again.");
    } finally {
      setIsLoggingIn(false);
    }
  };
  if (!isOpen) return null;

  return (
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
              onClose();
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
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="email"
                  name="email"
                  value={loginData.email}
                  onChange={(e) =>
                    setLoginData({ ...loginData, email: e.target.value })
                  }
                  onBlur={handleBlur}
                  className={`w-full px-4 py-3 border-2 rounded-xl transition-all duration-200 bg-gray-50 focus:bg-white ${
                    errors.email && touched.email
                      ? "border-red-500 focus:border-red-500 focus:ring-red-400/30"
                      : "border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                  }`}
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
              {errors.email && touched.email && (
                <p className="text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            {/* Password field */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="password"
                  name="password"
                  value={loginData.password}
                  onChange={(e) =>
                    setLoginData({ ...loginData, password: e.target.value })
                  }
                  onBlur={handleBlur}
                  className={`w-full px-4 py-3 border-2 rounded-xl transition-all duration-200 bg-gray-50 focus:bg-white ${
                    errors.password && touched.password
                      ? "border-red-500 focus:border-red-500 focus:ring-red-400/30"
                      : "border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                  }`}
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
              {errors.password && touched.password && (
                <p className="text-sm text-red-600">{errors.password}</p>
              )}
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
  );
}
