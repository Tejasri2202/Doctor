import React, { useState } from "react";
import { FaBookOpen } from "react-icons/fa";
import {
  FiEdit2,
  FiTrash2,
  FiClock,
  FiTag,
  FiArrowRight,
  FiX,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import Link from "next/link";

// Blog interface with image support
interface Blog {
  _id: string;
  title: string;
  subtitle: string;
  image?: string;
  createdAt?: string;
  readTime: string;
  viewCount?: number;
  tags?: string[];
  doctorId: string;
  doctorName?: string;
}

// Component props interface
interface BlogListProps {
  blogs: Blog[];
  showActions?: boolean;
  onEdit?: (blog: Blog) => void;
  onDelete?: (id: string) => void;
  onView?: (blog: Blog) => void;
  isLoading?: boolean;
}

// Skeleton Loader Component for Blog Cards
const BlogCardSkeleton = () => {
  return (
    <div className="group bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 animate-pulse">
      {/* Image Skeleton */}
      <div className="w-full h-40 bg-gray-300"></div>

      {/* Content Skeleton */}
      <div className="p-5">
        {/* Title Skeleton */}
        <div className="h-6 bg-gray-300 rounded mb-2 w-3/4"></div>

        {/* Subtitle Skeleton */}
        <div className="h-4 bg-gray-300 rounded mb-1 w-full"></div>
        <div className="h-4 bg-gray-300 rounded mb-4 w-2/3"></div>

        {/* Tags Skeleton */}
        <div className="flex gap-2 mb-4">
          <div className="h-6 bg-gray-300 rounded-full w-16"></div>
          <div className="h-6 bg-gray-300 rounded-full w-20"></div>
        </div>

        {/* Bottom Row Skeleton */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
            <div className="h-3 bg-gray-300 rounded w-16"></div>
          </div>
          <div className="h-3 bg-gray-300 rounded w-16"></div>
        </div>

        {/* Meta Info Skeleton */}
        <div className="flex gap-4 mt-3">
          <div className="h-3 bg-gray-300 rounded w-12"></div>
          <div className="h-3 bg-gray-300 rounded w-12"></div>
        </div>
      </div>
    </div>
  );
};

const BlogList: React.FC<BlogListProps> = ({
  blogs,
  showActions = false,
  onEdit,
  onDelete,
  onView,
  isLoading = false,
}) => {
  const [selectedImage, setSelectedImage] = useState<{
    imageUrl: string;
    title: string;
  } | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);

  const blogsPerSlide = 4;
  const totalSlides = Math.ceil(blogs.length / blogsPerSlide);
  const maxVisibleCards = blogs.length;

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

  const handleView = (item: Blog) => {
    setSelectedBlog(item);
    if (onView) {
      onView(item);
    }
  };

  const handleImageClick = (item: Blog) => {
    if (item.image) {
      setSelectedImage({
        imageUrl: item.image,
        title: item.title,
      });
    }
  };

  const goToPrevSlide = () => {
    setCurrentSlide((prev) =>
      prev === 0 ? maxVisibleCards - blogsPerSlide : prev - 1
    );
  };

  const goToNextSlide = () => {
    setCurrentSlide((prev) =>
      prev >= maxVisibleCards - blogsPerSlide ? 0 : prev + 1
    );
  };

  const getCurrentSlideBlogs = () => {
    const startIndex = currentSlide * blogsPerSlide;
    const endIndex = startIndex + blogsPerSlide;
    return blogs.slice(startIndex, endIndex);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Dec 26, 2021";

    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const defaultImage = "/img/blog-placeholder.jpg";

  // Helper function to trim text to a certain length
  const trimText = (text: string, maxLength: number = 120): string => {
    if (!text) return "";
    return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[...Array(4)].map((_, index) => (
          <BlogCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (!blogs || blogs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center bg-gray-50 border border-dashed border-gray-200 rounded-xl py-16 px-6 text-center shadow-sm">
        <FaBookOpen className="text-5xl text-gray-400 mb-4" />
        <h2 className="text-lg font-semibold text-gray-700 mb-1">
          No Blogs Available
        </h2>
        <p className="text-gray-500 text-sm">
          There are no blogs to display at the moment.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="relative">
        {/* Blog Carousel Container */}
        <div className="overflow-hidden">
          <div
            className="flex transition-transform duration-500 ease-in-out"
            style={{
              transform: `translateX(-${currentSlide * 100}%)`,
            }}
          >
            {Array.from({ length: totalSlides }).map((_, slideIndex) => (
              <div key={slideIndex} className="w-full flex-shrink-0">
                <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 px-1">
                  {blogs
                    .slice(
                      slideIndex * blogsPerSlide,
                      (slideIndex + 1) * blogsPerSlide
                    )
                    .map((item: Blog, idx: number) => (
                      <div
                        key={item._id || idx}
                        className="group bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-xl hover:border-gray-300 transition-all duration-300 cursor-pointer"
                      >
                        {/* Image Container with Date Badge */}
                        <div className="relative overflow-hidden">
                          <img
                            src={item.image || defaultImage}
                            alt={item.title}
                            className="w-full h-40 object-cover cursor-zoom-in"
                            loading="lazy"
                            onClick={() => handleImageClick(item)}
                            onError={(e) => {
                              e.currentTarget.src = defaultImage;
                            }}
                          />

                          {/* Date Badge - Top Right */}
                          <div className="absolute top-2 right-2">
                            <span className="bg-gray-800/90 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm font-medium">
                              {formatDate(item.createdAt)}
                            </span>
                          </div>

                          {/* Action Buttons */}
                          {showActions && (
                            <div className="absolute top-2 left-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEdit(item);
                                }}
                                className="p-1.5 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg hover:bg-white transition-colors"
                                title="Edit blog"
                              >
                                <FiEdit2 className="w-3 h-3 text-gray-700" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(item._id);
                                }}
                                className="p-1.5 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg hover:bg-white transition-colors"
                                title="Delete blog"
                              >
                                <FiTrash2 className="w-3 h-3 text-red-600" />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="p-4">
                          {/* Title */}
                          <h3 className="font-semibold text-gray-900 text-sm sm:text-base mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors duration-200">
                            {item.title}
                          </h3>

                          {/* Subtitle */}
                          <p className="text-gray-600 text-xs sm:text-sm line-clamp-3 leading-relaxed mb-3">
                            {trimText(item.subtitle)}
                          </p>

                          {/* Tags */}
                          {item.tags && item.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-3">
                              {item.tags
                                .slice(0, 2)
                                .map((tag: string, tagIdx: number) => (
                                  <span
                                    key={tagIdx}
                                    className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-700 border border-gray-200"
                                  >
                                    <FiTag className="w-2 h-2 mr-1" />
                                    {tag}
                                  </span>
                                ))}
                              {item.tags.length > 2 && (
                                <span className="text-xs text-gray-500">
                                  +{item.tags.length - 2} more
                                </span>
                              )}
                            </div>
                          )}

                          {/* Bottom Row - Doctor Name + Read More */}
                          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            {/* Doctor Info - Now Clickable */}
                            <div className="flex items-center gap-1">
                              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <svg
                                  className="w-2 h-2 sm:w-3 sm:h-3 text-blue-600"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                  />
                                </svg>
                              </div>
                              {/* Make doctor name clickable and route to their profile */}
                              {item.doctorId ? (
                                <Link
                                  href={`/doctors/${item.doctorId}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-xs sm:text-sm font-medium text-gray-500 hover:text-blue-700 transition-colors truncate max-w-[60px] sm:max-w-[80px] hover:underline"
                                  title={`View ${item.doctorName || "Doctor"}'s profile`}
                                >
                                  {item.doctorName || "Dr. Unknown"}
                                </Link>
                              ) : (
                                <span className="text-xs sm:text-sm font-medium text-gray-700 truncate max-w-[60px] sm:max-w-[80px]">
                                  {item.doctorName || "Dr. Unknown"}
                                </span>
                              )}
                            </div>

                            {/* Read More Link */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleView(item);
                              }}
                              className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-xs sm:text-sm font-medium transition-colors group/readmore"
                            >
                              Read more
                              <FiArrowRight className="w-3 h-3 transition-transform group-hover/readmore:translate-x-0.5" />
                            </button>
                          </div>

                          {/* Meta Information */}
                          <div className="flex items-center gap-3 text-xs text-gray-500 mt-2">
                            {/* Read Time */}
                            <div className="flex items-center gap-1">
                              <FiClock className="w-2 h-2 sm:w-3 sm:h-3" />
                              <span>{item.readTime} min read</span>
                            </div>

                            {/* View Count */}
                            {item.viewCount !== undefined && (
                              <div className="flex items-center gap-1">
                                <svg
                                  className="w-2 h-2 sm:w-3 sm:h-3"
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
                                <span>{item.viewCount} views</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Controls */}
        {blogs.length > blogsPerSlide && (
          <div className="flex items-center justify-center gap-3 mt-6">
            {/* Previous Button */}
            <button
              onClick={goToPrevSlide}
              className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 bg-white border border-gray-200 rounded-full shadow-md hover:shadow-lg hover:bg-gray-50 transition-all duration-200 group"
            >
              <FiChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600 group-hover:text-gray-800 transition-colors" />
            </button>

            {/* Slide Indicators */}
            <div className="flex items-center gap-1">
              {Array.from({
                length: Math.max(0, blogs.length - blogsPerSlide + 1),
              }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-all duration-200 ${
                    index === currentSlide
                      ? "bg-blue-600 scale-110"
                      : "bg-gray-300 hover:bg-gray-400"
                  }`}
                />
              ))}
            </div>

            {/* Next Button */}
            <button
              onClick={goToNextSlide}
              className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 bg-white border border-gray-200 rounded-full shadow-md hover:shadow-lg hover:bg-gray-50 transition-all duration-200 group"
            >
              <FiChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600 group-hover:text-gray-800 transition-colors" />
            </button>
          </div>
        )}

        {/* Slide Counter */}
        {blogs.length > blogsPerSlide && (
          <div className="text-center mt-3">
            <span className="text-xs sm:text-sm text-gray-500">
              Showing {currentSlide + 1}-
              {Math.min(currentSlide + blogsPerSlide, blogs.length)} of{" "}
              {blogs.length}
            </span>
          </div>
        )}
      </div>

      {/* Blog Detail Modal */}
      {selectedBlog && (
        <div
          className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedBlog(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] bg-white rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header with Close Button */}
            <div className="absolute top-4 right-4 z-10">
              <button
                onClick={() => setSelectedBlog(null)}
                className="p-3 bg-white/90 backdrop-blur-sm text-gray-700 rounded-full hover:bg-white hover:text-gray-900 transition-colors shadow-lg"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <div className="overflow-y-auto max-h-[90vh]">
              {/* Blog Image */}
              {selectedBlog.image && (
                <div className="relative h-64 md:h-80 overflow-hidden">
                  <img
                    src={selectedBlog.image}
                    alt={selectedBlog.title}
                    className="w-full h-full object-cover"
                  />
                  {/* Date Badge */}
                  <div className="absolute top-4 left-4">
                    <span className="bg-gray-800/90 text-white text-sm px-4 py-2 rounded-full backdrop-blur-sm font-medium">
                      {formatDate(selectedBlog.createdAt)}
                    </span>
                  </div>
                </div>
              )}

              {/* Blog Content */}
              <div className="p-6 sm:p-8">
                {/* Title */}
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                  {selectedBlog.title}
                </h1>

                {/* Meta Information */}
                <div className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm text-gray-600 mb-4 sm:mb-6 flex-wrap">
                  {/* Doctor Info - Also clickable in modal */}
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <svg
                        className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                    </div>
                    {selectedBlog.doctorId ? (
                      <Link
                        href={`/doctors/${selectedBlog.doctorId}`}
                        className="font-medium text-blue-600 hover:text-blue-700 transition-colors hover:underline"
                        title={`View ${selectedBlog.doctorName || "Doctor"}'s profile`}
                      >
                        {selectedBlog.doctorName || "Dr. Unknown"}
                      </Link>
                    ) : (
                      <span className="font-medium">
                        {selectedBlog.doctorName || "Dr. Unknown"}
                      </span>
                    )}
                  </div>

                  {/* Read Time */}
                  <div className="flex items-center gap-2">
                    <FiClock className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span>{selectedBlog.readTime} min read</span>
                  </div>

                  {/* View Count */}
                  {selectedBlog.viewCount !== undefined && (
                    <div className="flex items-center gap-2">
                      <svg
                        className="w-3 h-3 sm:w-4 sm:h-4"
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
                      <span>{selectedBlog.viewCount} views</span>
                    </div>
                  )}
                </div>

                {/* Tags */}
                {selectedBlog.tags && selectedBlog.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4 sm:mb-6">
                    {selectedBlog.tags.map((tag: string, tagIdx: number) => (
                      <span
                        key={tagIdx}
                        className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200 transition-colors"
                      >
                        <FiTag className="w-3 h-3 mr-1" />
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Full Subtitle/Content */}
                <div className="prose prose-sm sm:prose-lg max-w-none">
                  <p className="text-gray-700 text-base sm:text-lg leading-relaxed">
                    {selectedBlog.subtitle}
                  </p>
                </div>

                {/* Action Buttons */}
                {showActions && (
                  <div className="flex gap-3 mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-200">
                    <button
                      onClick={() => {
                        setSelectedBlog(null);
                        handleEdit(selectedBlog);
                      }}
                      className="flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base"
                    >
                      <FiEdit2 className="w-3 h-3 sm:w-4 sm:h-4" />
                      Edit Blog
                    </button>
                    <button
                      onClick={() => {
                        if (
                          window.confirm(
                            "Are you sure you want to delete this blog?"
                          )
                        ) {
                          setSelectedBlog(null);
                          handleDelete(selectedBlog._id);
                        }
                      }}
                      className="flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm sm:text-base"
                    >
                      <FiTrash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                      Delete Blog
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Image Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4 cursor-zoom-out"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <img
              src={selectedImage.imageUrl}
              alt={selectedImage.title}
              className="w-full h-auto max-h-[90vh] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
            <div className="absolute top-4 right-4">
              <button
                onClick={() => setSelectedImage(null)}
                className="p-3 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors backdrop-blur-sm"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>
            <div className="absolute bottom-4 left-4 right-4">
              <div className="bg-black/50 text-white p-3 rounded-lg backdrop-blur-sm">
                <p className="text-sm font-medium">{selectedImage.title}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BlogList;