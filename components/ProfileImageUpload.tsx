import React, { useState, useRef, useEffect } from 'react';
import { FiCamera, FiUser, FiX, FiUpload, FiTrash2 } from 'react-icons/fi';
import axios from 'axios';

interface ProfileImageUploadProps {
  doctorId: string;
  currentImage?: string;
  onImageUpdate?: (imageUrl: string) => void;
  independent?: boolean;
  storageKey?: string;
  skipApiUpload?: boolean;
}

export default function ProfileImageUpload({ 
  doctorId, 
  currentImage, 
  onImageUpdate,
  independent = false,
  storageKey,
  skipApiUpload = false,
}: ProfileImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize preview
  useEffect(() => {
    if (independent) {
      if (storageKey && typeof window !== 'undefined') {
        const saved = window.localStorage.getItem(storageKey);
        if (saved) {
          setPreviewUrl(saved);
          return;
        }
      }
      setPreviewUrl(currentImage || '');
      return;
    }
    setPreviewUrl(currentImage || '');
  }, [currentImage, independent, storageKey]);

  // Persist preview in independent mode
  useEffect(() => {
    if (independent && storageKey && typeof window !== 'undefined') {
      if (previewUrl) {
        window.localStorage.setItem(storageKey, previewUrl);
      } else {
        window.localStorage.removeItem(storageKey);
      }
    }
  }, [previewUrl, independent, storageKey]);

  const handleImageClick = () => {
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const handleUploadClick = () => {
    setShowModal(false);
    fileInputRef.current?.click();
  };

  const handleRemoveImage = async () => {
    if (skipApiUpload) {
      // Only local removal
      setPreviewUrl('');
      onImageUpdate?.('');
      setShowModal(false);
      return;
    }

    setIsRemoving(true);
    try {
      const response = await axios.delete(
        `/api/doctors/change-image?id=${doctorId}`
      );

      if (response.status === 200) {
        setPreviewUrl('');
        onImageUpdate?.('');
        setShowModal(false);
        alert('Profile image removed successfully!');
      }
    } catch (error) {
      console.error('Error removing image:', error);
      alert('Failed to remove image. Please try again.');
    } finally {
      setIsRemoving(false);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB');
      return;
    }

    // Optimistic preview
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setPreviewUrl(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);

    if (skipApiUpload) {
      // Only local preview/persist
      onImageUpdate?.(previewUrl);
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await axios.put(
        `/api/doctors/change-image?id=${doctorId}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.status === 200) {
        const imageUrl = response.data.doctor?.image || previewUrl;
        setPreviewUrl(imageUrl);
        onImageUpdate?.(imageUrl);
        alert('Profile image updated successfully!');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image. Please try again.');
      // Revert preview on error
      setPreviewUrl(currentImage || '');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <div className="relative">
        <div
          onClick={handleImageClick}
          className="w-16 h-16 md:w-14 md:h-14 rounded-full border-2 border-gray-300 bg-gray-100 flex items-center justify-center cursor-pointer hover:border-cyan-400 hover:bg-cyan-50 transition-all duration-200 overflow-hidden group"
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Profile"
              className="w-full h-full object-cover rounded-full"
            />
          ) : (
            <FiUser className="w-7 h-7 md:w-6 md:h-6 text-gray-400 group-hover:text-cyan-500" />
          )}
          
          {/* Camera overlay */}
          <div className="absolute inset-0 bg-black bg-opacity-40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <FiCamera className="w-5 h-5 text-white" />
          </div>
        </div>

        {(isUploading || isRemoving) && (
          <div className="absolute inset-0 rounded-full bg-black bg-opacity-50 flex items-center justify-center">
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          disabled={isUploading || isRemoving}
        />
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0  bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4 relative shadow-xl border border-gray-200">
            {/* Close button */}
            <button
              onClick={closeModal}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors"
              disabled={isUploading || isRemoving}
            >
              <FiX className="w-5 h-5" />
            </button>

            {/* Modal content */}
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Profile Photo
              </h3>
              <p className="text-sm text-gray-600">
                Choose an action for your profile photo
              </p>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              {/* Remove Image Button - Left */}
              {previewUrl && (
                <button
                  onClick={handleRemoveImage}
                  disabled={isUploading || isRemoving}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FiTrash2 className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {isRemoving ? 'Removing...' : 'Remove Image'}
                  </span>
                </button>
              )}

              {/* Upload Image Button - Right */}
              <button
                onClick={handleUploadClick}
                disabled={isUploading || isRemoving}
                className={`${previewUrl ? 'flex-1' : 'w-full'} flex items-center justify-center gap-2 px-4 py-3 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <FiUpload className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {isUploading ? 'Uploading...' : previewUrl ? 'Change Image' : 'Upload Image'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}