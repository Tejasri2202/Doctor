import React, { useState, useRef } from 'react';
import { FiCamera, FiUser } from 'react-icons/fi';
import axios from 'axios';

interface ProfileImageUploadProps {
  doctorId: string;
  currentImage?: string;
  onImageUpdate?: (imageUrl: string) => void;
}

export default function ProfileImageUpload({ 
  doctorId, 
  currentImage, 
  onImageUpdate 
}: ProfileImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>(currentImage || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB');
      return;
    }

    // Show preview immediately
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setPreviewUrl(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);

    // Upload image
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
        const imageUrl = response.data.imageUrl || previewUrl;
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
    <div className="relative">
      <div
        onClick={handleImageClick}
        className="w-12 h-12 md:w-10 md:h-10 rounded-full border-2 border-gray-300 bg-gray-100 flex items-center justify-center cursor-pointer hover:border-cyan-400 hover:bg-cyan-50 transition-all duration-200 overflow-hidden group"
      >
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Profile"
            className="w-full h-full object-cover rounded-full"
          />
        ) : (
          <FiUser className="w-5 h-5 md:w-4 md:h-4 text-gray-400 group-hover:text-cyan-500" />
        )}
        
        {/* Camera overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <FiCamera className="w-4 h-4 text-white" />
        </div>
      </div>

      {/* Loading indicator */}
      {isUploading && (
        <div className="absolute inset-0 rounded-full bg-black bg-opacity-50 flex items-center justify-center">
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        disabled={isUploading}
      />
    </div>
  );
}