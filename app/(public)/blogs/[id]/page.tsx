// app/blogs/[id]/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  FiClock,
  FiArrowLeft,
  FiCalendar,
  FiTwitter,
  FiFacebook,
  FiLinkedin,
} from "react-icons/fi";
import { getBlogItem } from "service/apiService";
import Link from "next/link";

interface Doctor {
  id: string;
  firstName: string;
  lastName: string;
  specialty: string;
  image: string;
}

interface Blog {
  _id: string;
  title: string;
  subtitle: string;
  readTime: string;
  image: string;
  tags: string[];
  doctorId: string;
  createdAt: string;
  updatedAt: string;
  doctor: Doctor;
  content?: string;
}

interface BlogResponse {
  success: boolean;
  blog: Blog;
}

export default function BlogPost() {
  const params = useParams();
  const router = useRouter();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        const response: BlogResponse = await getBlogItem(params.id as string);

        if (response.success && response.blog) {
          setBlog(response.blog);
        } else {
          throw new Error("Failed to load blog post");
        }
      } catch (err) {
        console.error("Error fetching blog:", err);
        setError("Failed to load blog post");
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchBlog();
    }
  }, [params.id]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const handleShare = (platform: string) => {
    const url = window.location.href;
    const text = blog?.title || "";

    const shareUrls: { [key: string]: string } = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        text
      )}&url=${encodeURIComponent(url)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        url
      )}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
        url
      )}`,
    };

    if (shareUrls[platform]) {
      window.open(shareUrls[platform], "_blank", "width=600,height=400");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading article...</p>
        </div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-gray-900 mb-3">
            Article Not Found
          </h1>
          <p className="text-gray-600 mb-6">
            The article you're looking for doesn't exist.
          </p>
          <button
            onClick={() => router.push("/blogs")}
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <FiArrowLeft size={18} />
            Back to Articles
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => router.push("/blogs")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-6"
        >
          <FiArrowLeft size={20} />
          <span className="font-medium">Back to Articles</span>
        </button>

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 leading-snug break-words">
          {blog.title}
        </h1>

        {/* Subtitle */}
        {blog.subtitle && (
          <p className="text-lg sm:text-xl text-gray-600 mb-6 leading-relaxed break-words">
            {blog.subtitle}
          </p>
        )}

        {/* Author and Meta */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <img
              src={blog.doctor.image}
              alt={`${blog.doctor.firstName} ${blog.doctor.lastName}`}
              className="w-12 h-12 rounded-full object-cover"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1 mb-1">
                <span className="text-xs text-gray-500">Written by</span>
                <span className="font-semibold text-gray-900 text-sm truncate">
                  Dr. {blog.doctor.firstName} {blog.doctor.lastName}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <FiCalendar size={12} />
                  {formatDate(blog.createdAt)}
                </span>
                <span className="flex items-center gap-1">
                  <FiClock size={12} />
                  {blog.readTime} min read
                </span>
              </div>
            </div>
          </div>

          {/* Share Buttons */}
          <div className="flex items-center gap-2 mt-3 sm:mt-0">
            <span className="text-xs text-gray-500 mr-2">Share:</span>
            <button
              onClick={() => handleShare("twitter")}
              className="p-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-blue-100 hover:text-blue-600 transition-colors"
              title="Share on Twitter"
            >
              <FiTwitter size={16} />
            </button>
            <button
              onClick={() => handleShare("facebook")}
              className="p-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-blue-100 hover:text-blue-600 transition-colors"
              title="Share on Facebook"
            >
              <FiFacebook size={16} />
            </button>
            <button
              onClick={() => handleShare("linkedin")}
              className="p-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-blue-100 hover:text-blue-600 transition-colors"
              title="Share on LinkedIn"
            >
              <FiLinkedin size={16} />
            </button>
          </div>
        </div>

        {/* Featured Image */}
        <div className="mb-8 rounded-xl overflow-hidden">
          <img
            src={blog.image}
            alt={blog.title}
            className="w-full h-[300px] sm:h-[350px] lg:h-[400px] object-cover"
          />
        </div>

        {/* Tags */}
        {blog.tags && blog.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {blog.tags.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Content */}
        <div className="mb-8">
          {blog.content ? (
            <div
              className="text-gray-800 leading-relaxed text-base sm:text-lg break-words max-w-full overflow-x-hidden"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />
          ) : (
            <div className="text-gray-800 leading-relaxed text-base sm:text-lg break-words">
              <p>{blog.subtitle}</p>
            </div>
          )}
        </div>

        {/* Share Section Bottom */}
        <div className="mb-8 pt-6 border-t border-gray-200">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-gray-700 font-medium text-sm">
              Share this article:
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleShare("twitter")}
                className="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
              >
                <FiTwitter size={16} />
                <span>Twitter</span>
              </button>
              <button
                onClick={() => handleShare("facebook")}
                className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                <FiFacebook size={16} />
                <span>Facebook</span>
              </button>
              <button
                onClick={() => handleShare("linkedin")}
                className="flex items-center gap-2 px-3 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors text-sm"
              >
                <FiLinkedin size={16} />
                <span>LinkedIn</span>
              </button>
            </div>
          </div>
        </div>

        {/* Author Bio */}
        <div className="pt-6 border-t border-gray-200">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
            About the Author
          </h3>

          <div className="flex flex-col sm:flex-row items-start gap-4">
            {/* Avatar */}
            {blog?.doctor?.id && (
              <Link
                href={`/doctors/${blog.doctor.id}`}
                className="flex-shrink-0"
              >
                {blog?.doctor?.image && (
                  <img
                    src={blog.doctor.image}
                    alt={`${blog.doctor.firstName || ""} ${
                      blog.doctor.lastName || ""
                    }`}
                    width={80}
                    height={80}
                    className="rounded-full object-cover hover:ring-2 hover:ring-blue-500 transition w-16 h-16 sm:w-20 sm:h-20"
                  />
                )}
              </Link>
            )}

            <div className="flex-1 min-w-0">
              {/* Name */}
              {blog?.doctor?.id && (
                <Link href={`/doctors/${blog.doctor.id}`}>
                  <h4 className="text-lg sm:text-xl font-bold text-gray-900 mb-1 hover:text-blue-600 transition break-words">
                    Dr. {blog.doctor.firstName || ""}{" "}
                    {blog.doctor.lastName || ""}
                  </h4>
                </Link>
              )}

              {blog?.doctor?.specialty && (
                <p className="text-blue-600 font-medium text-sm mb-2 break-words">
                  {blog.doctor.specialty}
                </p>
              )}

              <p className="text-gray-600 text-sm mb-3 break-words">
                Medical professional specializing in{" "}
                {blog?.doctor?.specialty
                  ? blog.doctor.specialty.toLowerCase()
                  : "their field"}
                .
              </p>

              {/* CTA */}
              {blog?.doctor?.id && (
                <Link
                  href={`/doctors/${blog.doctor.id}`}
                  className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  View Doctor Profile →
                </Link>
              )}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
