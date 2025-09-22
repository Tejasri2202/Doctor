"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FiPlus,
  FiX,
  FiClock,
  FiTag,
  FiEdit2,
  FiTrash2,
  FiImage,
} from "react-icons/fi";
import { FaBookOpen } from "react-icons/fa";
import { useDoctorStore } from "@stores/doctorStore";
import BlogList from "@components/common/BlogList";
import {
  createBlog,
  deleteBlog,
  editBlog,
  getDoctorBlogs,
} from "service/apiService";
import UpgradeModal from "@components/common/UpgradeModal";

// Define the Blog interface
interface Blog {
  _id: string;
  title: string;
  subtitle: string;
  readTime: string;
  tags?: string[];
  image?: string;
  createdAt?: string;
  viewCount?: number;
  doctorId: string;
}

const BlogPage = () => {
  const { doctor } = useDoctorStore();
  const doctorId = doctor?.id;

  // Type the blogs state properly
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    readTime: "",
  });
  const [tags, setTags] = useState<string[]>([]);
  const [currentTag, setCurrentTag] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const handleClick = () => {
    if (doctor?.isSubscribed) {
      setShowModal(true);
    } else {
      setShowUpgradeModal(true);
    }
  };

  const fetchBlogs = async () => {
    try {
      const res = await getDoctorBlogs(doctorId!);
      if (res.success) {
        setBlogs(res.blogs);
      }
    } catch (err) {
      console.error("Failed to fetch blogs:", err);
    }
  };

  useEffect(() => {
    if (doctorId) {
      fetchBlogs();
    }
  }, [doctorId]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview("");
  };

  const addTag = () => {
    if (currentTag.trim() && !tags.includes(currentTag.trim())) {
      setTags([...tags, currentTag.trim().toLowerCase()]);
      setCurrentTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleTagKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingBlog(null);
    setForm({ title: "", subtitle: "", readTime: "" });
    setTags([]);
    setCurrentTag("");
    setImageFile(null);
    setImagePreview("");
  };

  const handleEdit = (blog: Blog) => {
    setEditingBlog(blog);
    setForm({
      title: blog.title,
      subtitle: blog.subtitle,
      readTime: blog.readTime,
    });
    setTags(blog.tags || []);
    if (blog.image) {
      setImagePreview(blog.image);
    }
    setShowModal(true);
  };

  const handleDelete = async (blogId: string) => {
    if (window.confirm("Are you sure you want to delete this blog post?")) {
      try {
        await deleteBlog(blogId);
        fetchBlogs();
      } catch (err) {
        console.error("Error deleting blog:", err);
        alert("Failed to delete blog. Please try again.");
      }
    }
  };

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.subtitle.trim() || !form.readTime.trim()) {
      alert("Please fill in all required fields.");
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();

      // Add text fields
      formData.append("doctorId", doctorId!);
      formData.append("title", form.title);
      formData.append("subtitle", form.subtitle);
      formData.append("readTime", form.readTime);
      formData.append("tags", JSON.stringify(tags));

      // Add image file if selected
      if (imageFile) {
        formData.append("image", imageFile);
      }

      // Add existing image URL if editing and no new image
      if (editingBlog?.image && !imageFile) {
        formData.append("existingImage", editingBlog.image);
      }

      if (editingBlog) {
        await editBlog(editingBlog._id, formData);
      } else {
        await createBlog(formData);
      }

      closeModal();
      fetchBlogs();
    } catch (err) {
      console.error("Error saving blog:", err);
      alert(
        `Failed to ${editingBlog ? "update" : "create"} blog. Please try again.`
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <FaBookOpen className="text-blue-500" />
          Medical Blog
        </h2>
        <button
          className="flex items-center px-3 py-1 bg-white text-black border border-gray-300 rounded shadow-sm hover:bg-gray-100"
          onClick={handleClick}
        >
          <FiPlus className="mr-1" />
          Add Blog
        </button>
      </div>

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
      />

      {/* Blog List */}
      <BlogList
        blogs={blogs}
        showActions={true}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Compact Modal with Scrolling */}
      {showModal && (
        <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            {/* Compact Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-4 h-4 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {editingBlog ? "Edit Blog Post" : "Add Blog Post"}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {editingBlog
                      ? "Update your blog entry"
                      : "Create and configure your blog entry"}
                  </p>
                </div>
              </div>
              <button
                onClick={closeModal}
                className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <FiX className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            {/* Compact Form Fields */}
            <div className="space-y-4">
              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Blog Image <span className="text-red-500">*</span>
                </label>
                <div className="space-y-2">
                  {imagePreview ? (
                    <div className="relative">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-48 object-cover rounded-lg border border-gray-300"
                      />
                      <button
                        onClick={removeImage}
                        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                      >
                        <FiX className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400 transition-colors">
                      <FiImage className="w-8 h-8 text-gray-400 mb-2" />
                      <span className="text-sm text-gray-500">
                        Click to upload image
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  )}
                  <p className="text-xs text-gray-500">JPG or PNG format</p>
                </div>
              </div>

              {/* Title Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  name="title"
                  placeholder="e.g., Advances in Diabetic Foot Care"
                  value={form.title}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm"
                />
              </div>

              {/* Subtitle Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subtitle <span className="text-red-500">*</span>
                </label>
                <input
                  name="subtitle"
                  placeholder="e.g., Latest research and treatment methods"
                  value={form.subtitle}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm"
                />
              </div>

              {/* Read Time Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Read Time (minutes) <span className="text-red-500">*</span>
                </label>
                <input
                  name="readTime"
                  type="number"
                  min="1"
                  placeholder="e.g., 6"
                  value={form.readTime}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm"
                />
              </div>

              {/* Tags Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tags
                </label>
                <div className="space-y-2">
                  <input
                    value={currentTag}
                    onChange={(e) => setCurrentTag(e.target.value)}
                    onKeyPress={handleTagKeyPress}
                    placeholder="Type a tag and press Enter or comma"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm"
                  />

                  {/* Display Tags */}
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800"
                        >
                          <FiTag className="w-3 h-3 mr-1" />
                          {tag}
                          <button
                            onClick={() => removeTag(tag)}
                            className="ml-1 hover:text-green-600"
                          >
                            <FiX className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <p className="text-xs text-gray-500">
                    Press Enter or comma to add tags. Example: diabetes,
                    research, treatment
                  </p>
                </div>
              </div>
            </div>

            {/* Compact Footer Buttons */}
            <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-gray-100">
              <button
                onClick={closeModal}
                className="px-4 py-2 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg font-medium transition-colors"
                disabled={isUploading}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={
                  !form.title || !form.subtitle || !form.readTime || isUploading
                }
                className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors flex items-center gap-1 text-sm"
              >
                {isUploading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    {editingBlog ? "Updating..." : "Creating..."}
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
                        d={editingBlog ? "M5 13l4 4L19 7" : "M12 4v16m8-8H4"}
                      />
                    </svg>
                    {editingBlog ? "Update Blog" : "Add Blog"}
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

export default BlogPage;
