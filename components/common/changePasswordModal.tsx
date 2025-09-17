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
  const [isLoading, setIsLoading] = useState(false);
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);

  if (!isOpen) return null;

  const validate = () => {
    if (!oldPassword.trim()) {
      toast.error("Old password is required");
      return false;
    }
    if (!newPassword.trim()) {
      toast.error("New password is required");
      return false;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log("Form submitted"); // Debug log
    console.log("Doctor ID:", doctor?.id); // Debug log
    
    if (!validate()) return;
    
    if (!doctor?.id) {
      toast.error("You must be logged in to change password");
      return;
    }

    setIsLoading(true);
    try {
      console.log("Making API call..."); // Debug log
      
      const response = await axios.put(
        `/api/change-password?id=${encodeURIComponent(doctor.id)}`,
        { 
          oldPassword: oldPassword.trim(), 
          newPassword: newPassword.trim() 
        },
        { 
          headers: { 
            "Content-Type": "application/json" 
          },
          timeout: 10000 // 10 second timeout
        }
      );

      console.log("API Response:", response); // Debug log

      if (response.status === 200) {
        toast.success("Password updated successfully!");
        setOldPassword("");
        setNewPassword("");
        onClose();
      }
    } catch (err: any) {
      console.error("API Error:", err); // Debug log
      console.error("Error response:", err.response); // Debug log
      
      const errorMessage = err.response?.data?.error || 
                          err.response?.data?.message || 
                          err.message || 
                          "Failed to update password";
      toast.error(errorMessage);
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
            type="button"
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
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full px-4 py-3 border-2 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-blue-500/20 focus:outline-none transition-all"
                placeholder="Old password"
                required
                disabled={isLoading}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowOld(!showOld)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                tabIndex={-1}
              >
                {showOld ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
              </button>
            </div>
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
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-3 border-2 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-blue-500/20 focus:outline-none transition-all"
                placeholder="New password"
                required
                disabled={isLoading}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                tabIndex={-1}
              >
                {showNew ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading || !oldPassword.trim() || !newPassword.trim()}
            className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-xl font-semibold flex items-center justify-center transition-all duration-200 hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {isLoading ? (
              <>
                <FaSpinner className="animate-spin mr-2" size={16} />
                Updating...
              </>
            ) : (
              "Update Password"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}