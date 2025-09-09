"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import {
  FaStethoscope,
  FaChevronLeft,
  FaChevronRight,
  FaSpinner,
} from "react-icons/fa";

interface Category {
  _id: string;
  title: string;
  description: string;
  image: string;
  createdAt: string;
}

export default function SpecialtyGrid() {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await axios.get("/api/category");
        setCategories(response.data);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
        setError("Failed to load categories");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const scrollLeft = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: -300, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: 300, behavior: "smooth" });
    }
  };

  const getHref = (title: string) => {
    // Convert to URL-friendly format (lowercase, spaces to hyphens)
    const slug = title.toLowerCase().replace(/\s+/g, "-");
    return `/doctors/specialty/${slug}`;
  };

  if (loading) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-7xl mx-auto flex justify-center items-center h-64">
          <div className="flex items-center gap-3">
            <FaSpinner className="animate-spin text-blue-600 text-2xl" />
            <span className="text-gray-600 text-lg">Loading specialties...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-7xl mx-auto flex justify-center items-center h-64">
          <div className="text-center">
            <p className="text-red-500 text-lg mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-7xl mx-auto flex justify-center items-center h-64">
          <div className="text-center text-gray-500">
            <FaStethoscope className="text-4xl mx-auto mb-4 opacity-50" />
            <p className="text-lg">No medical specialties available yet</p>
            <p className="text-sm mt-2">Categories will appear here once added by administrators</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-12">
      {/* Medical Specialities badge */}
      <div className="max-w-7xl mx-auto mb-8 flex justify-center">
        <div className="bg-blue-50 border border-blue-200 rounded-full px-6 py-3 inline-flex items-center gap-2">
          <FaStethoscope className="text-blue-600" />
          <p className="text-blue-600 font-medium text-lg">
            Medical Specialities
          </p>
        </div>
      </div>

      {/* Title and description */}
      <div className="max-w-3xl mx-auto text-center mb-10">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">
          Our Comprehensive Specialities
        </h2>
        <p className="text-lg text-gray-600">
          Explore our wide range of medical specialties with expert doctors
          ready to provide the best care for your specific health needs.
        </p>
      </div>

      {/* Slider container with arrows */}
      <div className="relative max-w-7xl mx-auto group">
        {/* Left arrow - only show if there are more than 4 categories */}
        {categories.length > 4 && (
          <button
            onClick={scrollLeft}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md hover:bg-blue-50 transition-all opacity-0 group-hover:opacity-100"
          >
            <FaChevronLeft className="text-blue-600 text-xl" />
          </button>
        )}

        {/* Slider */}
        <div
          ref={sliderRef}
          className="overflow-x-auto px-4 scrollbar-none"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          <div className="flex space-x-6 w-max py-4 pr-16">
            {categories.map((category) => (
              <Link
                key={category._id}
                href={getHref(category.title)}
                className="flex-shrink-0 w-64 bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-md transition-all duration-300 cursor-pointer group/card"
              >
                <div className="p-6 flex flex-col items-center text-center h-full">
                  {/* Category Image instead of Icon */}
                  <div className="w-16 h-16 rounded-full mb-4 overflow-hidden border-2 border-blue-100 group-hover/card:border-blue-200 transition-all">
                    <img
                      src={category.image}
                      alt={category.title}
                      className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-300"
                      onError={(e) => {
                        // Fallback if image fails to load
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const fallbackDiv = document.createElement('div');
                        fallbackDiv.className = 'w-full h-full bg-blue-50 flex items-center justify-center';
                        fallbackDiv.innerHTML = `<span class="text-blue-600 font-bold text-xl">${category.title.charAt(0)}</span>`;
                        target.parentNode?.appendChild(fallbackDiv);
                      }}
                    />
                  </div>
                  
                  <h3 className="text-lg font-semibold text-gray-800 mb-2 group-hover/card:text-blue-600 transition-colors">
                    {category.title}
                  </h3>
                  <p className="text-sm text-gray-600 line-clamp-3">
                    {category.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Right arrow - only show if there are more than 4 categories */}
        {categories.length > 4 && (
          <button
            onClick={scrollRight}
            className="absolute right-8 top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-md hover:bg-blue-50 transition-all opacity-0 group-hover:opacity-100"
          >
            <FaChevronRight className="text-blue-600 text-xl" />
          </button>
        )}
      </div>

      {/* Categories count indicator */}
      <div className="max-w-7xl mx-auto mt-8 text-center">
        <p className="text-sm text-gray-500">
          {categories.length} medical specialt{categories.length === 1 ? 'y' : 'ies'} available
        </p>
      </div>
    </div>
  );
}