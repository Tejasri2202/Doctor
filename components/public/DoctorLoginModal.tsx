"use client";

import { useState, FormEvent } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaTimes, FaSpinner, FaArrowLeft, FaPhone } from "react-icons/fa";
import Image from "next/image";
import { useDoctorStore } from "@stores/doctorStore";
import { useRouter } from "next/navigation";
import { doctorLogin } from "service/apiService";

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
    phone: "",
  });

  const [isLoginView, setIsLoginView] = useState(true);
  const { setDoctor } = useDoctorStore();
  const router = useRouter();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);

  const [touched, setTouched] = useState({
    emailOrPhone: false,
    password: false,
    phone: false,
  });

  const [errors, setErrors] = useState({
    emailOrPhone: "",
    password: "",
    phone: "",
  });

  const validate = () => {
    let valid = true;
    const newErrors = { emailOrPhone: "", password: "", phone: "" };

    if (isLoginView) {
      // Login validation
      if (!loginData.emailOrPhone) {
        newErrors.emailOrPhone = "Email or phone number is required";
        valid = false;
      } else {
        // Check if it's a valid email
        const isEmail = /\S+@\S+\.\S+/.test(loginData.emailOrPhone);

        // Check if it's a valid 10-digit phone number
        const isPhone = /^\d{10}$/.test(
          loginData.emailOrPhone.replace(/\D/g, "")
        );

        if (!isEmail && !isPhone) {
          newErrors.emailOrPhone =
            "Enter a valid email address or 10-digit phone number";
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
      // Forgot password validation - Phone only
      if (!forgotPasswordData.phone) {
        newErrors.phone = "Phone number is required";
        valid = false;
      } else {
        const cleanedPhone = forgotPasswordData.phone.replace(/\D/g, "");
        if (cleanedPhone.length !== 10) {
          newErrors.phone = "Phone number must be exactly 10 digits";
          valid = false;
        }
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

      const response = await doctorLogin(loginPayload);
      if (response.success) {
        const doctorData = response.doctor;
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
      toast.error(error.response.data.error);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSendingReset(true);

    try {
      const cleanedPhone = forgotPasswordData.phone.replace(/\D/g, "");

      const response = await axios.post("/api/doctor-forgot-password", {
        phone: cleanedPhone,
      });

      if (response.data.success) {
        toast.success("Password reset OTP sent to your phone!");
        // Reset form and switch back to login after successful submission
        setForgotPasswordData({ phone: "" });
        setTouched({ emailOrPhone: false, password: false, phone: false });
        setErrors({ emailOrPhone: "", password: "", phone: "" });
        setTimeout(() => {
          setIsLoginView(true);
        }, 2000);
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        "Failed to send reset OTP. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsSendingReset(false);
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove any non-digit characters and limit to 10 digits
    const cleaned = e.target.value.replace(/\D/g, "").slice(0, 10);
    setForgotPasswordData({ phone: cleaned });
  };

  const toggleView = () => {
    setIsLoginView(!isLoginView);
    // Reset errors and touched state when switching views
    setErrors({ emailOrPhone: "", password: "", phone: "" });
    setTouched({ emailOrPhone: false, password: false, phone: false });
  };

  const handleClose = () => {
    onClose();
    // Reset all state when closing
    setLoginData({ emailOrPhone: "", password: "" });
    setForgotPasswordData({ phone: "" });
    setErrors({ emailOrPhone: "", password: "", phone: "" });
    setTouched({ emailOrPhone: false, password: false, phone: false });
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
                : "Enter your phone number to receive OTP"}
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
                    placeholder="Enter email or 10-digit phone number"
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
                  Phone numbers must be exactly 10 digits (no country code
                  needed)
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
                    placeholder="Enter password"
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
            // Forgot Password Form - Phone only
            <form onSubmit={handleForgotPasswordSubmit} className="space-y-6">
              {/* Phone field */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    name="phone"
                    value={forgotPasswordData.phone}
                    onChange={handlePhoneChange}
                    onBlur={handleBlur}
                    className={`w-full px-4 py-3 border-2 rounded-xl transition-all duration-200 bg-gray-50 focus:bg-white ${
                      errors.phone && touched.phone
                        ? "border-red-500 focus:border-red-500 focus:ring-red-400/30"
                        : "border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                    }`}
                    placeholder="1234567890"
                    required
                    disabled={isSendingReset}
                    maxLength={10}
                  />
                  <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                    <FaPhone className="w-5 h-5 text-gray-400" />
                  </div>
                </div>
                {errors.phone && touched.phone && (
                  <p className="text-sm text-red-600">{errors.phone}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  We'll send a password reset OTP to this phone number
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
                      Sending OTP...
                    </>
                  ) : (
                    <>
                      <FaPhone className="w-5 h-5 mr-2" />
                      Send OTP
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
