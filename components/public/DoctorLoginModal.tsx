"use client";

import { useState, FormEvent } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FaTimes,
  FaSpinner,
  FaArrowLeft,
  FaPhone,
  FaCheck,
  FaRedo,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import Image from "next/image";
import { useDoctorStore } from "@stores/doctorStore";
import { useRouter } from "next/navigation";
import {
  doctorLogin,
  sendDoctorOtp,
  verifyDoctorOtp,
} from "service/apiService";

interface DoctorLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ViewType = "login" | "forgotPassword" | "verifyOTP" | "resetPassword";

export default function DoctorLoginModal({
  isOpen,
  onClose,
}: DoctorLoginModalProps) {
  const [currentView, setCurrentView] = useState<ViewType>("login");
  const [loginData, setLoginData] = useState({
    emailOrPhone: "",
    password: "",
  });
  const [forgotPasswordData, setForgotPasswordData] = useState({
    phone: "",
  });
  const [otpData, setOtpData] = useState({
    phone: "",
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { setDoctor } = useDoctorStore();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const [touched, setTouched] = useState({
    emailOrPhone: false,
    password: false,
    phone: false,
    otp: false,
    newPassword: false,
    confirmPassword: false,
  });

  const [errors, setErrors] = useState({
    emailOrPhone: "",
    password: "",
    phone: "",
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Countdown timer for OTP resend
  const startCountdown = () => {
    setCountdown(60);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const validate = () => {
    let valid = true;
    const newErrors = {
      emailOrPhone: "",
      password: "",
      phone: "",
      otp: "",
      newPassword: "",
      confirmPassword: "",
    };

    if (currentView === "login") {
      if (!loginData.emailOrPhone) {
        newErrors.emailOrPhone = "Email or phone number is required";
        valid = false;
      } else {
        const isEmail = /\S+@\S+\.\S+/.test(loginData.emailOrPhone);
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
    } else if (currentView === "forgotPassword") {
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
    } else if (currentView === "verifyOTP") {
      if (!otpData.otp) {
        newErrors.otp = "OTP is required";
        valid = false;
      } else if (!/^\d{6}$/.test(otpData.otp)) {
        newErrors.otp = "OTP must be 6 digits";
        valid = false;
      }
    } else if (currentView === "resetPassword") {
      if (!otpData.newPassword) {
        newErrors.newPassword = "New password is required";
        valid = false;
      } else if (otpData.newPassword.length < 4) {
        newErrors.newPassword = "Password must be at least 4 characters";
        valid = false;
      }

      if (!otpData.confirmPassword) {
        newErrors.confirmPassword = "Please confirm your password";
        valid = false;
      } else if (otpData.newPassword !== otpData.confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
        valid = false;
      }
    }

    setErrors(newErrors);
    return valid;
  };

  const handleBlur = (field: string) => {
    setTouched({ ...touched, [field]: true });
    validate();
  };

  // const handleLoginSubmit = async (e: FormEvent) => {
  //   e.preventDefault();
  //   if (!validate()) return;
  //   setIsLoading(true);

  //   try {
  //     // Determine if the input is email or phone
  //     const isEmail = /\S+@\S+\.\S+/.test(loginData.emailOrPhone);
  //     const loginPayload = isEmail
  //       ? { email: loginData.emailOrPhone, password: loginData.password }
  //       : {
  //           phone: loginData.emailOrPhone.replace(/\D/g, ""),
  //           password: loginData.password,
  //         };

  //     const response = await doctorLogin(loginPayload);
  //     if (response.success) {
  //       const doctorData = response.doctor;
  //       // Clean the data before storing (remove server metadata)
  //       const { createdAt, updatedAt, __v, ...cleanDoctorData } = doctorData;
  //       setDoctor(cleanDoctorData);
  //       toast.success("Login successful!");
  //       setTimeout(() => {
  //         onClose();
  //       }, 300);
  //       return;
  //     }
  //   } catch (error: any) {
  //     toast.error(error.response?.data?.error || "Login failed");
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };


  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);

    try {
      const isEmail = /\S+@\S+\.\S+/.test(loginData.emailOrPhone);
      const loginPayload = isEmail
        ? { email: loginData.emailOrPhone, password: loginData.password }
        : {
          phone: loginData.emailOrPhone.replace(/\D/g, ""),
          password: loginData.password,
        };

      const response = await doctorLogin(loginPayload);
      console.log("Login API full response:", response); // 👈 See referrals here


      // if (response.success) {
      //   const doctorData = response.doctor;
      //   const { createdAt, updatedAt, __v, ...cleanDoctorData } = doctorData;

      //   setDoctor(cleanDoctorData, {
      //     sent: response?.totalSentReferrals ?? 0,
      //     received: response?.totalReceivedReferrals ?? 0,
      //   });

      //   toast.success("Login successful!");
      //   setTimeout(() => {
      //     onClose();
      //   }, 300);
      //   return;
      // }


      if (response.success) {
        const doctorData = response.doctor;
        // Keep all fields including image
        const { createdAt, updatedAt, __v, ...cleanDoctorData } = doctorData;

        setDoctor({
          ...cleanDoctorData,
          image: doctorData.image || "/img/doctor-default-avatar.png",
        });

        toast.success("Login successful!");
        setTimeout(() => {
          onClose();
        }, 300);
        return;
      }

    } catch (error: any) {
      toast.error(error.response?.data?.error || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };


  const handleSendOTP = async () => {
    if (!validate()) return;
    setIsLoading(true);

    try {
      const response = await sendDoctorOtp(forgotPasswordData.phone);

      if (response) {
        toast.success("OTP sent to your phone!");
        setOtpData({
          ...otpData,
          phone: forgotPasswordData.phone.replace(/\D/g, ""),
        });
        setCurrentView("verifyOTP");
        startCountdown();
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || "Failed to send OTP";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!validate()) return;
    setIsLoading(true);

    try {
      const response = await verifyDoctorOtp(otpData.phone, otpData.otp);

      if (response) {
        toast.success("OTP verified successfully!");
        setCurrentView("resetPassword");
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error || "Failed to verify OTP";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!validate()) return;
    setIsLoading(true);

    try {
      const response = await verifyDoctorOtp(
        otpData.phone,
        otpData.otp,
        otpData.newPassword
      );

      if (response) {
        toast.success("Password reset successfully!");
        // Reset all states and go back to login
        resetAllStates();
        setCurrentView("login");
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error || "Failed to reset password";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 0) return;

    try {
      const response = await axios.post("/api/doctor-send-otp", {
        phone: otpData.phone,
      });

      if (response.data.success) {
        toast.success("New OTP sent to your phone!");
        startCountdown();
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error || "Failed to resend OTP";
      toast.error(errorMessage);
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/\D/g, "").slice(0, 10);
    setForgotPasswordData({ phone: cleaned });
  };

  const resetAllStates = () => {
    setLoginData({ emailOrPhone: "", password: "" });
    setForgotPasswordData({ phone: "" });
    setOtpData({ phone: "", otp: "", newPassword: "", confirmPassword: "" });
    setErrors({
      emailOrPhone: "",
      password: "",
      phone: "",
      otp: "",
      newPassword: "",
      confirmPassword: "",
    });
    setTouched({
      emailOrPhone: false,
      password: false,
      phone: false,
      otp: false,
      newPassword: false,
      confirmPassword: false,
    });
    setShowPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setCountdown(0);
  };

  const handleClose = () => {
    onClose();
    resetAllStates();
    setCurrentView("login");
  };

  if (!isOpen) return null;

  const getTitle = () => {
    switch (currentView) {
      case "login":
        return "Welcome Back";
      case "forgotPassword":
        return "Reset Password";
      case "verifyOTP":
        return "Verify OTP";
      case "resetPassword":
        return "Set New Password";
      default:
        return "Welcome Back";
    }
  };

  const getSubtitle = () => {
    switch (currentView) {
      case "login":
        return "Please sign in to your account";
      case "forgotPassword":
        return "Enter your phone number to receive OTP";
      case "verifyOTP":
        return `Enter the 6-digit code sent to ${otpData.phone}`;
      case "resetPassword":
        return "Create a new password for your account";
      default:
        return "Please sign in to your account";
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-blue-500 to-blue-700 rounded-t-2xl p-6">
          <div className="flex flex-col items-center text-white">
            <div className="mb-4 relative">
              <Image
                src="/img/logo.png"
                alt="Doctor Logo"
                width={80}
                height={80}
                className="rounded-full border-4 border-white/20 shadow-xl bg-white p-1"
                priority
              />
            </div>
            <h2 className="text-2xl font-bold mb-1">{getTitle()}</h2>
            <p className="text-blue-100 text-sm text-center">{getSubtitle()}</p>
          </div>

          {/* Navigation */}
          <div className="absolute top-4 left-4 right-4 flex justify-between items-center">
            {currentView !== "login" && (
              <button
                onClick={() => {
                  if (currentView === "forgotPassword") {
                    setCurrentView("login");
                  } else if (currentView === "verifyOTP") {
                    setCurrentView("forgotPassword");
                  } else if (currentView === "resetPassword") {
                    setCurrentView("verifyOTP");
                  }
                }}
                className="text-white/80 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
                disabled={isLoading}
              >
                <FaArrowLeft size={18} />
              </button>
            )}

            <button
              onClick={handleClose}
              className="text-white/80 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10 ml-auto"
              disabled={isLoading}
            >
              <FaTimes size={18} />
            </button>
          </div>
        </div>

        {/* Form Content */}
        <div className="p-8">
          {currentView === "login" && (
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
                    onBlur={() => handleBlur("emailOrPhone")}
                    className={`w-full px-4 py-3 border-2 rounded-xl transition-all duration-200 bg-gray-50 focus:bg-white ${errors.emailOrPhone && touched.emailOrPhone
                      ? "border-red-500 focus:border-red-500 focus:ring-red-400/30"
                      : "border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                      }`}
                    placeholder="Enter email or 10-digit phone number"
                    required
                    disabled={isLoading}
                  />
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
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={loginData.password}
                    onChange={(e) =>
                      setLoginData({ ...loginData, password: e.target.value })
                    }
                    onBlur={() => handleBlur("password")}
                    className={`w-full px-4 py-3 border-2 rounded-xl transition-all duration-200 bg-gray-50 focus:bg-white ${errors.password && touched.password
                      ? "border-red-500 focus:border-red-500 focus:ring-red-400/30"
                      : "border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                      }`}
                    placeholder="Enter password"
                    required
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!loginData.password) {
                        return;
                      }
                      setShowPassword(!showPassword)
                    }}
                    className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <FaEyeSlash size={18} />
                    ) : (
                      <FaEye size={18} />
                    )}
                  </button>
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
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <FaSpinner className="animate-spin mr-2" />
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </button>
              </div>

              {/* Forgot password link */}
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setCurrentView("forgotPassword")}
                  className="text-sm text-blue-600 hover:text-blue-800 transition-colors duration-200 font-medium"
                  disabled={isLoading}
                >
                  Forgot your password? i got this
                </button>
              </div>
            </form>
          )}

          {currentView === "forgotPassword" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendOTP();
              }}
              className="space-y-6"
            >
              {/* Phone field */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Phone Number (No country code){" "}
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    name="phone"
                    value={forgotPasswordData.phone}
                    onChange={handlePhoneChange}
                    onBlur={() => handleBlur("phone")}
                    className={`w-full px-4 py-3 border-2 rounded-xl transition-all duration-200 bg-gray-50 focus:bg-white ${errors.phone && touched.phone
                      ? "border-red-500 focus:border-red-500 focus:ring-red-400/30"
                      : "border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                      }`}
                    placeholder="1234567890"
                    required
                    disabled={isLoading}
                    maxLength={10}
                  />
                  <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                    <FaPhone className="w-5 h-5 text-gray-400 transform -scale-x-100" />
                  </div>
                </div>
                {errors.phone && touched.phone && (
                  <p className="text-sm text-red-600">{errors.phone}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  We'll send a password reset OTP to this phone number
                </p>
              </div>

              {/* Send OTP button */}
              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-xl hover:from-blue-600 hover:to-blue-800 font-semibold flex items-center justify-center transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <FaSpinner className="animate-spin mr-2" />
                      Sending OTP...
                    </>
                  ) : (
                    <>
                      <FaPhone className="w-5 h-5 mr-2 transform -scale-x-100" />
                      Send OTP
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {currentView === "verifyOTP" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleVerifyOTP();
              }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  OTP Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={otpData.otp}
                  onChange={(e) =>
                    setOtpData({
                      ...otpData,
                      otp: e.target.value.replace(/\D/g, "").slice(0, 6),
                    })
                  }
                  onBlur={() => handleBlur("otp")}
                  className={`w-full px-4 py-3 border-2 rounded-xl transition-all duration-200 bg-gray-50 focus:bg-white ${errors.otp && touched.otp
                    ? "border-red-500 focus:border-red-500"
                    : "border-gray-200 focus:border-blue-500"
                    }`}
                  placeholder="Enter 6-digit OTP"
                  disabled={isLoading}
                />
                {errors.otp && touched.otp && (
                  <p className="text-sm text-red-600">{errors.otp}</p>
                )}
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold flex items-center justify-center disabled:opacity-50"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <FaSpinner className="animate-spin mr-2" />
                  ) : (
                    <FaCheck className="mr-2" />
                  )}
                  Verify OTP
                </button>
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={handleResendOTP}
                  disabled={countdown > 0 || isLoading}
                  className="text-sm text-blue-600 hover:text-blue-800 disabled:text-gray-400"
                >
                  {countdown > 0 ? (
                    `Resend OTP in ${countdown}s`
                  ) : (
                    <>
                      <FaRedo className="inline mr-1" />
                      Resend OTP
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {currentView === "resetPassword" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleResetPassword();
              }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  New Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={otpData.newPassword}
                    onChange={(e) =>
                      setOtpData({ ...otpData, newPassword: e.target.value })
                    }
                    onBlur={() => handleBlur("newPassword")}
                    className={`w-full px-4 py-3 border-2 rounded-xl transition-all duration-200 bg-gray-50 focus:bg-white ${errors.newPassword && touched.newPassword
                      ? "border-red-500 focus:border-red-500"
                      : "border-gray-200 focus:border-blue-500"
                      }`}
                    placeholder="Enter new password"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!loginData.password) {
                        return;
                      }
                      setShowNewPassword(!showNewPassword)
                    }}
                    className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {showNewPassword ? (
                      <FaEyeSlash size={18} />
                    ) : (
                      <FaEye size={18} />
                    )}
                  </button>
                </div>
                {errors.newPassword && touched.newPassword && (
                  <p className="text-sm text-red-600">{errors.newPassword}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={otpData.confirmPassword}
                    onChange={(e) =>
                      setOtpData({
                        ...otpData,
                        confirmPassword: e.target.value,
                      })
                    }
                    onBlur={() => handleBlur("confirmPassword")}
                    className={`w-full px-4 py-3 border-2 rounded-xl transition-all duration-200 bg-gray-50 focus:bg-white ${errors.confirmPassword && touched.confirmPassword
                      ? "border-red-500 focus:border-red-500"
                      : "border-gray-200 focus:border-blue-500"
                      }`}
                    placeholder="Confirm new password"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? (
                      <FaEyeSlash size={18} />
                    ) : (
                      <FaEye size={18} />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && touched.confirmPassword && (
                  <p className="text-sm text-red-600">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full px-6 py-3 bg-green-600 text-white rounded-xl font-semibold flex items-center justify-center disabled:opacity-50"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <FaSpinner className="animate-spin mr-2" />
                  ) : (
                    <FaCheck className="mr-2" />
                  )}
                  Reset Password
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
