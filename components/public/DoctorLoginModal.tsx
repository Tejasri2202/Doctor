"use client";

import { useState, FormEvent } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaTimes, FaSpinner, FaArrowLeft } from "react-icons/fa";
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
    emailOrPhone: "",
    password: "",
  });

  const [forgotPasswordData, setForgotPasswordData] = useState({
    email: "",
  });

  const [isLoginView, setIsLoginView] = useState(true);
  const { setDoctor } = useDoctorStore();
  const router = useRouter();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);

  const [touched, setTouched] = useState({
    emailOrPhone: false,
    password: false,
    email: false,
  });

  const [errors, setErrors] = useState({
    emailOrPhone: "",
    password: "",
    email: "",
  });

  const validate = () => {
    let valid = true;
    const newErrors = { emailOrPhone: "", password: "", email: "" };

    if (isLoginView) {
      // Login validation
      if (!loginData.emailOrPhone) {
        newErrors.emailOrPhone = "Email or phone number is required";
        valid = false;
      } else {
        // Check if it's a valid email
        const isEmail = /\S+@\S+\.\S+/.test(loginData.emailOrPhone);

        // Check if it's a valid phone number (more flexible validation)
        // Allows international format, Nigerian numbers, and numbers with various separators
        const phoneDigits = loginData.emailOrPhone.replace(/\D/g, "");
        const isPhone = phoneDigits.length >= 10 && phoneDigits.length <= 15;

        if (!isEmail && !isPhone) {
          newErrors.emailOrPhone =
            "Enter a valid email address or phone number";
          valid = false;
        }
      }

      if (!loginData.password) {
        newErrors.password = "Password is required";
        valid = false;
      } else if (loginData.password.length < 4) {
        newErrors.password = "Password must be at least 4 characters";
        valid = false;
      }
    } else {
      // Forgot password validation
      if (!forgotPasswordData.email) {
        newErrors.email = "Email is required";
        valid = false;
      } else if (!/\S+@\S+\.\S+/.test(forgotPasswordData.email)) {
        newErrors.email = "Enter a valid email address";
        valid = false;
      }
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
      // Determine if the input is email or phone
      const isEmail = /\S+@\S+\.\S+/.test(loginData.emailOrPhone);
      const loginPayload = isEmail
        ? { email: loginData.emailOrPhone, password: loginData.password }
        : {
            phone: loginData.emailOrPhone.replace(/\D/g, ""),
            password: loginData.password,
          };

      const response = await axios.post("/api/doctor-login", loginPayload);

      if (response.data.success) {
        const doctorData = response.data.doctor;
        // Clean the data before storing (remove server metadata)
        const { createdAt, updatedAt, __v, ...cleanDoctorData } = doctorData;
        setDoctor(cleanDoctorData);
        toast.success("Login successful!");
        setTimeout(() => {
          onClose();
        }, 300);
        return;
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || "Login failed. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSendingReset(true);

    try {
      const response = await axios.post("/api/doctor-forgot-password", {
        email: forgotPasswordData.email,
      });

      if (response.data.success) {
        toast.success("Password reset link sent to your email!");
        // Reset form and switch back to login after successful submission
        setForgotPasswordData({ email: "" });
        setTouched({ emailOrPhone: false, password: false, email: false });
        setErrors({ emailOrPhone: "", password: "", email: "" });
        setTimeout(() => {
          setIsLoginView(true);
        }, 2000);
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        "Failed to send reset email. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsSendingReset(false);
    }
  };

  const toggleView = () => {
    setIsLoginView(!isLoginView);
    // Reset errors and touched state when switching views
    setErrors({ emailOrPhone: "", password: "", email: "" });
    setTouched({ emailOrPhone: false, password: false, email: false });
  };

  const handleClose = () => {
    onClose();
    // Reset all state when closing
    setLoginData({ emailOrPhone: "", password: "" });
    setForgotPasswordData({ email: "" });
    setErrors({ emailOrPhone: "", password: "", email: "" });
    setTouched({ emailOrPhone: false, password: false, email: false });
    setIsLoginView(true);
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
            <h2 className="text-2xl font-bold mb-1">
              {isLoginView ? "Welcome Back" : "Reset Password"}
            </h2>
            <p className="text-blue-100 text-sm">
              {isLoginView
                ? "Please sign in to your account"
                : "Enter your email to receive reset link"}
            </p>
          </div>

          {/* Navigation buttons */}
          <div className="absolute top-4 left-4 right-4 flex justify-between items-center">
            {!isLoginView && (
              <button
                onClick={toggleView}
                className="text-white/80 hover:text-white transition-colors duration-200 p-2 rounded-full hover:bg-white/10"
                disabled={isSendingReset}
              >
                <FaArrowLeft size={18} />
              </button>
            )}

            <button
              onClick={handleClose}
              className="text-white/80 hover:text-white transition-colors duration-200 p-2 rounded-full hover:bg-white/10 ml-auto"
              disabled={isLoggingIn || isSendingReset}
            >
              <FaTimes size={18} />
            </button>
          </div>
        </div>

        {/* Form section */}
        <div className="p-8">
          {isLoginView ? (
            // Login Form
            <form onSubmit={handleLoginSubmit} className="space-y-6">
              {/* Email or Phone field */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Email or Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="emailOrPhone"
                    value={loginData.emailOrPhone}
                    onChange={(e) =>
                      setLoginData({
                        ...loginData,
                        emailOrPhone: e.target.value,
                      })
                    }
                    onBlur={handleBlur}
                    className={`w-full px-4 py-3 border-2 rounded-xl transition-all duration-200 bg-gray-50 focus:bg-white ${
                      errors.emailOrPhone && touched.emailOrPhone
                        ? "border-red-500 focus:border-red-500 focus:ring-red-400/30"
                        : "border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                    }`}
                    placeholder="Enter your email or phone number"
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
                {errors.emailOrPhone && touched.emailOrPhone && (
                  <p className="text-sm text-red-600">{errors.emailOrPhone}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Phone numbers should be 10-15 digits (e.g., 07034596860)
                </p>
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
          ) : (
            // Forgot Password Form
            <form onSubmit={handleForgotPasswordSubmit} className="space-y-6">
              {/* Email field */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    value={forgotPasswordData.email}
                    onChange={(e) =>
                      setForgotPasswordData({
                        ...forgotPasswordData,
                        email: e.target.value,
                      })
                    }
                    onBlur={handleBlur}
                    className={`w-full px-4 py-3 border-2 rounded-xl transition-all duration-200 bg-gray-50 focus:bg-white ${
                      errors.email && touched.email
                        ? "border-red-500 focus:border-red-500 focus:ring-red-400/30"
                        : "border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                    }`}
                    placeholder="Enter your email address"
                    required
                    disabled={isSendingReset}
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
                <p className="text-xs text-gray-500 mt-1">
                  We'll send a password reset link to this email address
                </p>
              </div>

              {/* Send Reset button */}
              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-xl hover:from-blue-600 hover:to-blue-800 font-semibold flex items-center justify-center transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  disabled={isSendingReset}
                >
                  {isSendingReset ? (
                    <>
                      <FaSpinner className="animate-spin mr-2" />
                      Sending Reset Link...
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-5 h-5 mr-2"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                        <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                      </svg>
                      Send Reset Link
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Additional options */}
          <div className="mt-6 text-center">
            {isLoginView ? (
              <button
                onClick={toggleView}
                className="text-sm text-blue-600 hover:text-blue-800 transition-colors duration-200 font-medium"
                disabled={isLoggingIn}
              >
                Forgot your password?
              </button>
            ) : (
              <button
                onClick={toggleView}
                className="text-sm text-blue-600 hover:text-blue-800 transition-colors duration-200 font-medium"
                disabled={isSendingReset}
              >
                Back to login
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
