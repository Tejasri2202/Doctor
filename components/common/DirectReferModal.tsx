"use client";

import { useState, useRef } from "react";
import axios from "axios";
import {
  FaUser,
  FaFileAlt,
  FaImage,
  FaTimes,
  FaPaperPlane,
  FaSpinner,
  FaUserMd,
} from "react-icons/fa";

interface DirectReferModalProps {
  isOpen: boolean;
  onClose: () => void;
  senderId: string;
  recipient: {
    id: string;
    name: string;
    specialty: string;
  };
}

export default function DirectReferModal({
  isOpen,
  onClose,
  senderId,
  recipient,
}: DirectReferModalProps) {
  const [patientName, setPatientName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      if (files.length + selectedFiles.length > 3) {
        setError("You can upload a maximum of 3 images");
        return;
      }

      const validFiles = files.filter((file) => {
        const validTypes = ["image/jpeg", "image/png", "image/gif"];
        const maxSize = 3 * 1024 * 1024; // 3MB
        return validTypes.includes(file.type) && file.size <= maxSize;
      });

      if (validFiles.length !== files.length) {
        setError("Only JPG, PNG, GIF images under 3MB are allowed");
      }

      setSelectedFiles((prev) => [...prev, ...validFiles]);
    }
  };

  const removeImage = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!patientName.trim()) {
      setError("Patient name is required");
      return;
    }

    if (!description.trim()) {
      setError("Description is required");
      return;
    }

    try {
      setIsSubmitting(true);

      const formData = new FormData();

      // Append all text fields
      formData.append("referredBy", senderId);
      formData.append("referredTo", recipient.id);
      formData.append("patientFullName", patientName);
      formData.append("description", description);

      // Append all image files
      selectedFiles.forEach((file) => {
        formData.append("images", file); // Note: field name should be "images" to match backend
      });

      const response = await axios.post("/api/referral", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setSuccess("Referral sent successfully!");
      // Reset form
      setPatientName("");
      setDescription("");
      setSelectedFiles([]);
      // Close modal after 2 seconds
      setTimeout(() => onClose(), 2000);
    } catch (err) {
      console.error("Error sending referral:", err);
      setError("Failed to send referral. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto backdrop-blur-sm">
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
          {/* Header with close button */}
          <div className="flex justify-between items-center p-4 border-b">
            <h3 className="text-xl font-bold text-blue-800">Direct Referral</h3>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <FaTimes />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-4">
            {/* Recipient Doctor Info (disabled) */}
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Referring To
              </label>
              <div className="bg-gray-100 p-3 rounded-lg">
                <div className="flex items-center mb-1">
                  <FaUserMd className="text-blue-500 mr-2" />
                  <span className="font-medium">{recipient.name}</span>
                </div>
                <div className="text-sm text-gray-600">
                  {recipient.specialty}
                </div>
              </div>
            </div>

            {/* Patient Name */}
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Patient Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                className="w-full bg-gray-100 border border-gray-300 text-gray-700 rounded-lg py-3 px-4 focus:outline-none focus:bg-white focus:border-blue-500"
                placeholder="John Doe"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                required
              />
            </div>

            {/* Description */}
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Referral Reason <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                className="w-full bg-gray-100 border border-gray-300 text-gray-700 rounded-lg py-3 px-4 focus:outline-none focus:bg-white focus:border-blue-500"
                placeholder="Brief description of the reason for referral..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            {/* Image Upload */}
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Supporting Images (Max 3)
              </label>
              <div
                className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:bg-blue-50 transition-colors"
                onClick={triggerFileInput}
              >
                <FaImage className="mx-auto text-blue-400 text-2xl mb-2" />
                <p className="text-gray-600">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  JPG, PNG, GIF up to 3MB each
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  multiple
                  accept="image/jpeg,image/png,image/gif"
                  onChange={handleImageUpload}
                />
              </div>

              {/* Image Previews */}
              {selectedFiles.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {selectedFiles.map((file, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Preview ${index}`}
                        className="h-24 w-full object-cover rounded-lg border border-gray-200"
                      />
                      <button
                        type="button"
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removeImage(index)}
                      >
                        <FaTimes className="text-xs" />
                      </button>
                      <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 truncate">
                        {file.name}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Status Messages */}
            {error && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-lg text-sm">
                {success}
              </div>
            )}

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 border border-transparent rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center justify-center min-w-32"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <FaSpinner className="animate-spin mr-2" />
                    Sending...
                  </>
                ) : (
                  <>
                    <FaPaperPlane className="mr-2" />
                    Send Referral
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
