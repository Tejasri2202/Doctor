import React from "react";
import { FaBookOpen } from "react-icons/fa";
import { FiEdit2, FiTrash2, FiClock, FiTag } from "react-icons/fi";

// Blog interface
interface Blog {
  _id: string;
  title: string;
  subtitle: string;
  createdAt?: string;
  readTime: string;
  viewCount?: number;
  tags?: string[];
  doctorId: string;
}

// Component props interface
interface BlogListProps {
  blogs: Blog[];
  showActions?: boolean;
  onEdit?: (blog: Blog) => void;
  onDelete?: (id: string) => void;
}

const BlogList: React.FC<BlogListProps> = ({
  blogs,
  showActions = false,
  onEdit,
  onDelete,
}) => {
  const handleEdit = (item: Blog) => {
    if (onEdit) {
      onEdit(item);
    }
  };

  const handleDelete = (id: string | undefined) => {
    if (onDelete && id) {
      onDelete(id);
    }
  };

  return (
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
            {/* Action Buttons - Conditionally rendered */}
            {showActions && (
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
            )}

            {/* Title - Adjust padding based on actions visibility */}
            <h3
              className={`font-semibold text-gray-900 text-lg mb-2 line-clamp-2 ${
                showActions ? "pr-20" : "pr-0"
              }`}
            >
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
  );
};

export default BlogList;
