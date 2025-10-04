"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiPlus, FiX } from "react-icons/fi";
import { useDoctorStore } from "@stores/doctorStore";
import { FaCamera, FaCameraRetro, FaPlay, FaVideo } from "react-icons/fa";
import { createDoctorGallery, getDoctorGallery } from "service/apiService";

const GalleryPage = () => {
  const { doctor, updateDoctor } = useDoctorStore();
  const doctorId = doctor?.id ?? ""; // replace with Zustand later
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
  const [errorMessage, setErrorMessage] = useState<string | null>(null); // New state for error messages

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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    // Clear error when user starts typing
    if (errorMessage) setErrorMessage(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (e.target.name === "image") {
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
      } else if (e.target.name === "video") {
        setVideoFile(file);
        setVideoPreview(URL.createObjectURL(file));
      }
      // Clear error when user selects a new file
      if (errorMessage) setErrorMessage(null);
    }
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const clearVideo = () => {
    setVideoFile(null);
    setVideoPreview(null);
  };

  const closeModal = () => {
    setShowModal(false);
    clearImage();
    clearVideo();
    setForm({ title: "", subtitle: "" });
    setIsUploading(false);
    setErrorMessage(null); // Clear error when closing modal
  };

  const showErrorAlert = (message: string) => {
    setErrorMessage(message);
    // Optional: Also show a toast notification
    // You can replace this with your preferred notification system
    alert(message);
  };

  const handleSubmit = async () => {
    if (!imageFile && !videoFile) {
      showErrorAlert("Please select either an image or a video.");
      return;
    }

    setIsUploading(true);
    setErrorMessage(null); // Clear previous errors

    const formData = new FormData();
    formData.append("doctorId", doctorId);
    formData.append("title", form.title);
    formData.append("subtitle", form.subtitle);
    
    // Add image if selected
    if (imageFile) {
      formData.append("image", imageFile);
    }

    // Add video if selected
    if (videoFile) {
      formData.append("video", videoFile);
    }

    try {
      const response = await createDoctorGallery(formData);

      if (response.success) {
        closeModal();
        fetchGallery();
        // Optional: Show success message
        // alert("Media uploaded successfully!");
      } else {
        // Handle backend error response
        showErrorAlert(
          response.message || "Failed to upload media. Please try again."
        );
      }
    } catch (err: any) {
      console.error("Error uploading files:", err);

      // Handle different error types
      if (err.response?.data?.message) {
        // Backend returned a specific error message
        showErrorAlert(err.response.data.message);
      } else if (err.message) {
        // Network or other error
        showErrorAlert(`Upload failed: ${err.message}`);
      } else {
        // Generic error
        showErrorAlert(
          "Failed to upload media. Please check your connection and try again."
        );
      }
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

      {/* Gallery Grid */}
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
                  // Display image if available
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
                  // Display video thumbnail if only video is available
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
                    {/* Play button overlay for video-only items */}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <div className="w-16 h-16 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300">
                        <FaPlay className="w-6 h-6 text-blue-600 ml-1" />
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* Video indicator badge if video exists (for image+video items) */}
                {item.imageUrl && item.videoUrl && (
                  <div className="absolute top-3 left-3">
                    <div className="p-2 bg-black/70 backdrop-blur-sm rounded-full shadow-lg">
                      <FaVideo className="w-3 h-3 text-white" />
                    </div>
                  </div>
                )}

                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Click indicator for images */}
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

              {/* Content */}
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 text-lg mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors duration-200">
                  {item.title}
                </h3>
                <p className="text-gray-600 text-sm line-clamp-3 leading-relaxed mb-3">
                  {item.subtitle}
                </p>

                {/* Video button if video exists and image also exists */}
                {item.videoUrl && item.imageUrl && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openVideoModal(item);
                    }}
                    className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors w-full justify-center"
                  >
                    <FaPlay className="w-3 h-3" />
                    View Video
                  </button>
                )}

                {/* Media type badge */}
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
              {/* Close button */}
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

              {/* Modal content */}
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

                {/* Image info */}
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

                    {/* Video button in modal if video exists */}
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
                        View Video
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Video Modal */}
        {showVideoModal && selectedVideo && (
          <div
            className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => {
              setShowVideoModal(false);
              setSelectedVideo(null);
            }}
          >
            <div className="relative max-w-5xl max-h-[95vh] w-full">
              {/* Close button */}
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

              {/* Video Modal content */}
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
                  >
                    Your browser does not support the video tag.
                  </video>
                </div>

                {/* Video info */}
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

      {/* Compact Modal with Scrolling */}
      {showModal && (
        <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            {/* Compact Header */}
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

            {/* Compact Form Fields */}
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

              {/* Compact Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Image <span className="text-gray-400">(Optional)</span>
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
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
                      <span className="text-xs text-gray-400">
                        PNG, JPG up to 10MB
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Compact Video Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Video <span className="text-gray-400">(Optional)</span>
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
                  <input
                    type="file"
                    accept="video/*"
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
                      <span className="text-xs text-gray-400">
                        MP4, MOV up to 100MB
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Compact Image Preview */}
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

              {/* Compact Video Preview */}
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

            {/* Compact Footer Buttons */}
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
                  !form.title || !form.subtitle || (!imagePreview && !videoPreview) || isUploading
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
