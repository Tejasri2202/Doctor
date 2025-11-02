"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiPlus, FiX } from "react-icons/fi";
import { useDoctorStore } from "@stores/doctorStore";
import {
  FaCamera,
  FaCameraRetro,
  FaPlay,
  FaVideo,
  FaTrash,
} from "react-icons/fa";
import { createDoctorGallery, getDoctorGallery } from "service/apiService";

// File size constants (should match your backend)
const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_VIDEO_SIZE = 5 * 1024 * 1024; // 5MB

// Helper function to format file sizes
const formatFileSize = (bytes: number) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

const GalleryPage = () => {
  const { doctor, updateDoctor } = useDoctorStore();
  const doctorId = doctor?.id ?? "";
  const [gallery, setGallery] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: "",
    subtitle: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<{
    imageUrl: string;
    videoUrl?: string;
    title: string;
    subtitle: string;
  } | null>(null);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<{
    videoUrl: string;
    title: string;
    subtitle: string;
  } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fileErrors, setFileErrors] = useState<{
    image?: string;
    video?: string;
  }>({});

  const fetchGallery = async () => {
    try {
      const res = await getDoctorGallery(doctorId);
      if (res.success) {
        setGallery(res.gallery);
      }
    } catch (err) {
      console.error("Failed to fetch gallery:", err);
    }
  };

  useEffect(() => {
    if (doctorId) {
      fetchGallery();
    }
  }, [doctorId]);

  const handleDeleteGalleryItem = async (galleryItemId: string) => {
    if (!doctorId || !galleryItemId) {
      console.error("Doctor ID or Gallery Item ID is missing");
      return;
    }

    try {
      if (!confirm("Are you sure you want to delete this gallery item?")) {
        return;
      }

      const response = await axios.delete(
        `/api/doctors/${doctorId}/gallery/${galleryItemId}`
      );

      if (response.data?.success) {
        setGallery((prevGallery) =>
          prevGallery.filter((item: any) => item._id !== galleryItemId)
        );
        alert("Gallery item deleted successfully!");
      } else {
        alert(response.data?.message || "Failed to delete gallery item.");
      }
    } catch (error: any) {
      console.error("Error deleting gallery item:", error);
      if (error.response?.data?.message) {
        alert(`Failed to delete: ${error.response.data.message}`);
      } else {
        alert("Failed to delete gallery item. Please try again.");
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errorMessage) setErrorMessage(null);
  };

  const validateFile = (file: File, type: "image" | "video") => {
    const errors: string[] = [];

    if (type === "image") {
      if (file.size > MAX_IMAGE_SIZE) {
        errors.push(
          `Image must be less than ${formatFileSize(MAX_IMAGE_SIZE)}`
        );
      }

      const allowedTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/gif",
        "image/webp",
      ];
      if (!allowedTypes.includes(file.type)) {
        errors.push("Please select a valid image (JPEG, PNG, GIF, WebP)");
      }
    } else if (type === "video") {
      if (file.size > MAX_VIDEO_SIZE) {
        errors.push(
          `Video must be less than ${formatFileSize(MAX_VIDEO_SIZE)}`
        );
      }

      const allowedTypes = [
        "video/mp4",
        "video/mov",
        "video/avi",
        "video/wmv",
        "video/flv",
        "video/webm",
      ];
      if (!allowedTypes.includes(file.type)) {
        errors.push(
          "Please select a valid video (MP4, MOV, AVI, WMV, FLV, WebM)"
        );
      }
    }

    return errors;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fieldName = e.target.name as "image" | "video";
    const fileType = fieldName;

    // Validate file before setting state
    const errors = validateFile(file, fileType);

    if (errors.length > 0) {
      setFileErrors((prev) => ({ ...prev, [fieldName]: errors.join(", ") }));
      // Clear the file input
      e.target.value = "";
      return;
    }

    // Clear any previous errors for this field
    setFileErrors((prev) => ({ ...prev, [fieldName]: undefined }));

    if (fieldName === "image") {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    } else if (fieldName === "video") {
      setVideoFile(file);
      setVideoPreview(URL.createObjectURL(file));
    }

    if (errorMessage) setErrorMessage(null);
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setFileErrors((prev) => ({ ...prev, image: undefined }));
  };

  const clearVideo = () => {
    setVideoFile(null);
    setVideoPreview(null);
    setFileErrors((prev) => ({ ...prev, video: undefined }));
  };

  const closeModal = () => {
    setShowModal(false);
    clearImage();
    clearVideo();
    setForm({ title: "", subtitle: "" });
    setIsUploading(false);
    setErrorMessage(null);
    setFileErrors({});
  };

  const showErrorAlert = (message: string) => {
    setErrorMessage(message);
  };

  const extractBackendError = (error: any): string => {
    // Handle file size errors (413 status code)
    if (error.response?.status === 413) {
      return "The file is too large. Please use smaller files: max 10MB for images, 5MB for videos.";
    }

    // Handle backend error messages
    if (error.response?.data?.message) {
      return error.response.data.message;
    }

    // Handle network errors
    if (error.message?.includes("Network Error")) {
      return "Network connection failed. Please check your internet and try again.";
    }

    // Generic error
    return "Upload failed. Please try again with smaller files.";
  };

  const handleSubmit = async () => {
    // Frontend validation
    if (!imageFile && !videoFile) {
      showErrorAlert("Please select either an image or a video.");
      return;
    }

    if (!form.title.trim() || !form.subtitle.trim()) {
      showErrorAlert("Please fill in both title and subtitle fields.");
      return;
    }

    // Validate files again before upload
    if (imageFile) {
      const imageErrors = validateFile(imageFile, "image");
      if (imageErrors.length > 0) {
        setFileErrors((prev) => ({ ...prev, image: imageErrors.join(", ") }));
        return;
      }
    }

    if (videoFile) {
      const videoErrors = validateFile(videoFile, "video");
      if (videoErrors.length > 0) {
        setFileErrors((prev) => ({ ...prev, video: videoErrors.join(", ") }));
        return;
      }
    }

    setIsUploading(true);
    setErrorMessage(null);

    const formData = new FormData();
    formData.append("doctorId", doctorId);
    formData.append("title", form.title.trim());
    formData.append("subtitle", form.subtitle.trim());

    if (imageFile) {
      formData.append("image", imageFile);
    }

    if (videoFile) {
      formData.append("video", videoFile);
    }

    try {
      const response = await createDoctorGallery(formData);

      if (response.success) {
        closeModal();
        fetchGallery();
      } else {
        showErrorAlert(
          response.message || "Failed to upload media. Please try again."
        );
      }
    } catch (err: any) {
      console.error("Error uploading files:", err);
      const errorMessage = extractBackendError(err);
      showErrorAlert(errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  const openVideoModal = (item: any) => {
    setSelectedVideo({
      videoUrl: item.videoUrl,
      title: item.title,
      subtitle: item.subtitle,
    });
    setShowVideoModal(true);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <FaCamera className="text-blue-500" />
          Media Gallery
        </h2>
        <button
          className="flex items-center px-3 py-1 bg-white text-black border border-gray-300 rounded shadow-sm hover:bg-gray-100"
          onClick={() => setShowModal(true)}
        >
          <FiPlus className="mr-1" />
          Add Media
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {gallery.length > 0 ? (
          gallery.map((item: any, idx: number) => (
            <div
              key={idx}
              className="group bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-xl hover:border-gray-300 transition-all duration-300 hover:-translate-y-1"
            >
              {/* Image/Video Container */}
              <div className="relative overflow-hidden">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-56 object-cover group-hover:scale-110 transition-transform duration-500 cursor-pointer"
                    loading="lazy"
                    onClick={() =>
                      setSelectedImage({
                        imageUrl: item.imageUrl,
                        videoUrl: item.videoUrl,
                        title: item.title,
                        subtitle: item.subtitle,
                      })
                    }
                  />
                ) : item.videoUrl ? (
                  <div
                    className="relative w-full h-56 bg-gray-900 cursor-pointer"
                    onClick={() => openVideoModal(item)}
                  >
                    <video
                      src={item.videoUrl}
                      className="w-full h-56 object-cover group-hover:scale-110 transition-transform duration-500"
                      preload="metadata"
                      muted
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <div className="w-16 h-16 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300">
                        <FaPlay className="w-6 h-6 text-blue-600 ml-1" />
                      </div>
                    </div>
                  </div>
                ) : null}

                {item.imageUrl && item.videoUrl && (
                  <div className="absolute top-3 left-3">
                    <div className="p-2 bg-black/70 backdrop-blur-sm rounded-full shadow-lg">
                      <FaVideo className="w-3 h-3 text-white" />
                    </div>
                  </div>
                )}

                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {item.imageUrl && (
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg">
                      <svg
                        className="w-4 h-4 text-gray-700"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
                        />
                      </svg>
                    </div>
                  </div>
                )}
              </div>

              {/* Content with Delete Button in Title Area */}
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-900 text-lg line-clamp-2 group-hover:text-blue-600 transition-colors duration-200 flex-1 pr-2">
                    {item.title}
                  </h3>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteGalleryItem(item._id);
                    }}
                    className="flex-shrink-0 p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors duration-200"
                    title="Delete item"
                  >
                    <FaTrash className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-gray-600 text-sm line-clamp-3 leading-relaxed mb-3">
                  {item.subtitle}
                </p>

                {item.videoUrl && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openVideoModal(item);
                    }}
                    className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors w-full justify-center"
                  >
                    <FaPlay className="w-3 h-3" />
                    Play
                  </button>
                )}

                <div className="flex items-center gap-2 mt-2">
                  {item.imageUrl && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded">
                      <FaCamera className="w-3 h-3" />
                      Image
                    </span>
                  )}
                  {item.videoUrl && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded">
                      <FaVideo className="w-3 h-3" />
                      Video
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center bg-gray-50 border border-dashed border-gray-200 rounded-lg py-12 px-6 text-center shadow-sm">
            <FaCamera className="text-5xl text-gray-400 mb-4" />
            <h2 className="text-lg font-semibold text-gray-700 mb-1">
              No Gallery Available
            </h2>
          </div>
        )}

        {/* Image Modal */}
        {selectedImage && selectedImage.imageUrl && (
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <div className="relative max-w-4xl max-h-[90vh] w-full">
              <button
                className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors z-10"
                onClick={() => setSelectedImage(null)}
              >
                <svg
                  className="w-8 h-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>

              <div
                className="bg-white rounded-xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="relative">
                  <img
                    src={selectedImage.imageUrl}
                    alt={selectedImage.title}
                    className="w-full max-h-[70vh] object-contain"
                  />
                </div>

                <div className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                        {selectedImage.title}
                      </h2>
                      <p className="text-gray-600 leading-relaxed">
                        {selectedImage.subtitle}
                      </p>
                    </div>

                    {selectedImage.videoUrl && (
                      <button
                        onClick={() => {
                          setSelectedImage(null);
                          openVideoModal({
                            videoUrl: selectedImage.videoUrl!,
                            title: selectedImage.title,
                            subtitle: selectedImage.subtitle,
                          });
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors ml-4"
                      >
                        <FaPlay className="w-4 h-4" />
                        Play
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {showVideoModal && selectedVideo && (
          <div
            className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => {
              setShowVideoModal(false);
              setSelectedVideo(null);
            }}
          >
            <div className="relative max-w-5xl max-h-[95vh] w-full">
              <button
                className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors z-10"
                onClick={() => {
                  setShowVideoModal(false);
                  setSelectedVideo(null);
                }}
              >
                <svg
                  className="w-8 h-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>

              <div
                className="bg-black rounded-xl overflow-hidden shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="relative">
                  <video
                    src={selectedVideo.videoUrl}
                    controls
                    autoPlay
                    className="w-full max-h-[80vh] object-contain"
                    playsInline
                    crossOrigin="anonymous"
                  >
                    Your browser does not support the video tag.
                  </video>
                </div>

                <div className="p-6 bg-white">
                  <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                    {selectedVideo.title}
                  </h2>
                  <p className="text-gray-600 leading-relaxed">
                    {selectedVideo.subtitle}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-4 h-4 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Add Gallery Media
                  </h3>
                </div>
              </div>
              <button
                onClick={closeModal}
                disabled={isUploading}
                className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiX className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            {/* Error Message Display */}
            {errorMessage && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2 text-red-700">
                  <svg
                    className="w-4 h-4 flex-shrink-0"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="text-sm font-medium">{errorMessage}</span>
                </div>
              </div>
            )}

            {/* Form Fields */}
            <div className="space-y-4">
              {/* Title Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  name="title"
                  placeholder="Enter media title"
                  value={form.title}
                  onChange={handleInputChange}
                  disabled={isUploading}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>

              {/* Subtitle Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subtitle <span className="text-red-500">*</span>
                </label>
                <input
                  name="subtitle"
                  placeholder="Enter media subtitle"
                  value={form.subtitle}
                  onChange={handleInputChange}
                  disabled={isUploading}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>

              {/* Image Upload with File Size Info */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Image <span className="text-gray-400">(Optional)</span>
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                    name="image"
                    onChange={handleFileChange}
                    disabled={isUploading}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className={`cursor-pointer ${
                      isUploading ? "pointer-events-none opacity-50" : ""
                    }`}
                  >
                    <div className="flex flex-col items-center">
                      <svg
                        className="w-6 h-6 text-gray-400 mb-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                        />
                      </svg>
                      <span className="text-sm text-gray-600">
                        Click to upload image
                      </span>
                      <span className="text-xs text-gray-400 mt-1">
                        PNG, JPG, GIF, WebP up to{" "}
                        {formatFileSize(MAX_IMAGE_SIZE)}
                      </span>
                    </div>
                  </label>
                </div>
                {fileErrors.image && (
                  <p className="text-red-500 text-xs mt-1">
                    {fileErrors.image}
                  </p>
                )}
                {imageFile && (
                  <p className="text-green-600 text-xs mt-1">
                    Selected: {imageFile.name} ({formatFileSize(imageFile.size)}
                    )
                  </p>
                )}
              </div>

              {/* Video Upload with File Size Info */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Video <span className="text-gray-400">(Optional)</span>
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
                  <input
                    type="file"
                    accept="video/mp4,video/mov,video/avi,video/wmv,video/flv,video/webm"
                    name="video"
                    onChange={handleFileChange}
                    disabled={isUploading}
                    className="hidden"
                    id="video-upload"
                  />
                  <label
                    htmlFor="video-upload"
                    className={`cursor-pointer ${
                      isUploading ? "pointer-events-none opacity-50" : ""
                    }`}
                  >
                    <div className="flex flex-col items-center">
                      <FaVideo className="w-6 h-6 text-gray-400 mb-1" />
                      <span className="text-sm text-gray-600">
                        Click to upload video
                      </span>
                      <span className="text-xs text-gray-400 mt-1">
                        MP4, MOV, AVI, WMV, FLV, WebM up to{" "}
                        {formatFileSize(MAX_VIDEO_SIZE)}
                      </span>
                    </div>
                  </label>
                </div>
                {fileErrors.video && (
                  <p className="text-red-500 text-xs mt-1">
                    {fileErrors.video}
                  </p>
                )}
                {videoFile && (
                  <p className="text-green-600 text-xs mt-1">
                    Selected: {videoFile.name} ({formatFileSize(videoFile.size)}
                    )
                  </p>
                )}
              </div>

              {/* Image Preview */}
              {imagePreview && (
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Image Preview
                  </label>
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-32 object-cover rounded-lg border border-gray-200"
                    />
                    <button
                      onClick={clearImage}
                      disabled={isUploading}
                      className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm p-1.5 rounded-full shadow-lg hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <FiX className="w-3 h-3 text-red-500" />
                    </button>
                  </div>
                </div>
              )}

              {/* Video Preview */}
              {videoPreview && (
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Video Preview
                  </label>
                  <div className="relative">
                    <video
                      src={videoPreview}
                      className="w-full h-32 object-cover rounded-lg border border-gray-200"
                      controls
                    />
                    <button
                      onClick={clearVideo}
                      disabled={isUploading}
                      className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm p-1.5 rounded-full shadow-lg hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <FiX className="w-3 h-3 text-red-500" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Buttons */}
            <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-gray-100">
              <button
                onClick={closeModal}
                disabled={isUploading}
                className="px-4 py-2 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={
                  !form.title ||
                  !form.subtitle ||
                  (!imageFile && !videoFile) ||
                  isUploading ||
                  Object.values(fileErrors).some((error) => error !== undefined)
                }
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors flex items-center gap-1 text-sm min-w-[120px] justify-center"
              >
                {isUploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Uploading...
                  </>
                ) : (
                  <>
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                    Add to Gallery
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GalleryPage;
