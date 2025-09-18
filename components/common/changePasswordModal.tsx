"use client";

import { useState } from "react";
import { FaTimes, FaSpinner, FaEye, FaEyeSlash } from "react-icons/fa";
import axios from "axios";
import { toast } from "react-toastify";
import { useDoctorStore } from "@stores/doctorStore";

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChangePasswordModal({
  isOpen,
  onClose,
}: ChangePasswordModalProps) {
  const { doctor } = useDoctorStore();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [errors, setErrors] = useState<{ oldPassword?: string; newPassword?: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);

  if (!isOpen) return null;

  const validate = () => {
    let valid = true;
    const newErrors: { oldPassword?: string; newPassword?: string } = {};

    if (!oldPassword) {
      newErrors.oldPassword = "Old password is required";
      valid = false;
    }

    if (!newPassword) {
      newErrors.newPassword = "New password is required";
      valid = false;
    } else if (newPassword.length < 6) {
      newErrors.newPassword = "New password must be at least 6 characters";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (!doctor?.id) {
      toast.error("Doctor ID not found");
      return;
    }

    setIsLoading(true);
    // Clear any previous errors when submitting
    setErrors({});
    
    try {
      const response = await axios.put(
        `/api/change-password?id=${doctor.id}`,
        { oldPassword, newPassword }
      );

      if (response.status === 200) {
        toast.success("Password updated successfully!");
        setOldPassword("");
        setNewPassword("");
        setErrors({});
        onClose();
      }
    } catch (err: any) {
      // Handle specific case for incorrect old password
      if (err.response?.status === 401 && err.response?.data?.error === "Old password is incorrect") {
        toast.error("Old password is incorrect");
        // Optionally, you can also set a field error to highlight the old password field
        setErrors({ oldPassword: "Old password is incorrect" });
      } else {
        // Handle other errors
        toast.error(err.response?.data?.error || "Failed to update password");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-blue-500 to-blue-700 rounded-t-2xl p-6 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Change Password</h2>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
          >
            <FaTimes size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Old Password */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">
              Enter Old Password
            </label>
            <div className="relative">
              <input
                type={showOld ? "text" : "password"}
                value={oldPassword}
                onChange={(e) => {
                  setOldPassword(e.target.value);
                  // Clear old password error when user starts typing
                  if (errors.oldPassword) {
                    setErrors(prev => ({ ...prev, oldPassword: undefined }));
                  }
                }}
                className={`w-full px-4 py-3 border-2 rounded-xl bg-gray-50 focus:bg-white ${
                  errors.oldPassword
                    ? "border-red-500 focus:border-red-500 focus:ring-red-400/30"
                    : "focus:border-blue-500 focus:ring-blue-500/20 border-gray-200"
                }`}
                placeholder="Old password"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowOld(!showOld)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                {showOld ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
              </button>
            </div>
            {errors.oldPassword && (
              <p className="text-sm text-red-600">{errors.oldPassword}</p>
            )}
          </div>

          {/* New Password */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">
              Enter New Password
            </label>
            <div className="relative">
              <input
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  // Clear new password error when user starts typing
                  if (errors.newPassword) {
                    setErrors(prev => ({ ...prev, newPassword: undefined }));
                  }
                }}
                className={`w-full px-4 py-3 border-2 rounded-xl bg-gray-50 focus:bg-white ${
                  errors.newPassword
                    ? "border-red-500 focus:border-red-500 focus:ring-red-400/30"
                    : "focus:border-blue-500 focus:ring-blue-500/20 border-gray-200"
                }`}
                placeholder="New password"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                {showNew ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
              </button>
            </div>
            {errors.newPassword && (
              <p className="text-sm text-red-600">{errors.newPassword}</p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-xl font-semibold flex items-center justify-center transition-all duration-200 hover:scale-[1.02] hover:shadow-lg disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <FaSpinner className="animate-spin mr-2" /> Updating...
              </>
            ) : (
              "Update Password"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}R