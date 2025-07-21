"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiPlus, FiX, FiClock, FiTag, FiEdit2, FiTrash2 } from "react-icons/fi";
import { FaBookOpen } from "react-icons/fa";
import { useDoctorStore } from "@stores/doctorStore";

// Define the Blog interface
interface Blog {
  _id: string;
  title: string;
  subtitle: string;
  readTime: string;
  tags?: string[];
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

  const fetchBlogs = async () => {
    try {
      const res = await axios.get(`/api/blog?doctorId=${doctorId}`);
      if (res.data.success) {
        setBlogs(res.data.blog);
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
  };

  const handleEdit = (blog: Blog) => {
    setEditingBlog(blog);
    setForm({
      title: blog.title,
      subtitle: blog.subtitle,
      readTime: blog.readTime,
    });
    setTags(blog.tags || []);
    setShowModal(true);
  };

  const handleDelete = async (blogId: string) => {
    if (window.confirm("Are you sure you want to delete this blog post?")) {
      try {
        await axios.delete(`/api/blog/${blogId}`);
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

    const blogData = {
      doctorId,
      title: form.title,
      subtitle: form.subtitle,
      tags: tags,
      readTime: form.readTime,
    };

    try {
      if (editingBlog) {
        await axios.put(`/api/blog/${editingBlog._id}`, blogData);
      } else {
        await axios.post("/api/blog", blogData);
      }
      closeModal();
      fetchBlogs();
    } catch (err) {
      console.error("Error saving blog:", err);
      alert(
        `Failed to ${editingBlog ? "update" : "create"} blog. Please try again.`
      );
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
          onClick={() => setShowModal(true)}
        >
          <FiPlus className="mr-1" />
          Add Blog
        </button>
      </div>

      {/* Blog List */}
      <div className="space-y-4">
        {blogs.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <FaBookOpen className="mx-auto text-4xl mb-2 opacity-50" />
            <p>No blogs found. Create your first blog post!</p>
          </div>
        ) : (
          blogs.map((item: Blog, idx: number) => (
            <div
              key={item._id || idx}
              className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow relative"
            >
              {/* Action Buttons */}
              <div className="absolute top-4 right-4 flex gap-2">
                <button
                  onClick={() => handleEdit(item)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Edit blog"
                >
                  <FiEdit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(item._id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete blog"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Title */}
              <h3 className="font-semibold text-gray-900 text-lg mb-2 line-clamp-2 pr-20">
                {item.title}
              </h3>

              {/* Subtitle */}
              <p className="text-gray-600 mb-4">{item.subtitle}</p>

              {/* Meta Information Row */}
              <div className="flex items-center gap-6 mb-4 text-sm text-gray-500">
                {/* Date */}
                <div className="flex items-center gap-1">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <span>
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString()
                      : "1/15/2025"}
                  </span>
                </div>

                {/* Read Time */}
                <div className="flex items-center gap-1">
                  <FiClock className="w-4 h-4" />
                  <span>{item.readTime} min read</span>
                </div>

                {/* View Count */}
                <div className="flex items-center gap-1">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                  <span>{item.viewCount || 0} views</span>
                </div>
              </div>

              {/* Tags */}
              {item.tags && item.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {item.tags.map((tag: string, tagIdx: number) => (
                    <span
                      key={tagIdx}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-50 text-blue-700 border border-blue-200"
                    >
                      <FiTag className="w-3 h-3 mr-1" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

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
              {/* Title Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  name="title"
                  placeholder="e.g., Published: Advances in Diabetic Foot Care"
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
                  placeholder="e.g., Journal of Clinical Medicine"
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
                    research, publication
                  </p>
                </div>
              </div>
            </div>

            {/* Compact Footer Buttons */}
            <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-gray-100">
              <button
                onClick={closeModal}
                className="px-4 py-2 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!form.title || !form.subtitle || !form.readTime}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors flex items-center gap-1 text-sm"
              >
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
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogPage;
