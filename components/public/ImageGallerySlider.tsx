import React from "react";
import { FaCamera, FaChevronLeft, FaChevronRight } from "react-icons/fa";

interface GalleryItem {
  id: string;
  imageUrl: string;
  title: string;
  subtitle: string;
}

const ImageGallerySlider: React.FC = () => {
  // Dummy data with working Unsplash images
  const galleryItems: GalleryItem[] = [
    {
      id: "1",
      imageUrl:
        "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600&auto=format&fit=crop",
      title: "Pediatric Care",
      subtitle: "Child-friendly environment",
    },
    {
      id: "2",
      imageUrl:
        "https://images.unsplash.com/photo-1581056771107-24ca5f033842?w=600&auto=format&fit=crop",
      title: "Rehabilitation",
      subtitle: "Full recovery support",
    },
    {
      id: "3",
      imageUrl:
        "https://images.unsplash.com/photo-1530026186672-2cd00ffc50fe?w=600&auto=format&fit=crop",
      title: "Diagnostic Labs",
      subtitle: "Accurate test results",
    },
    {
      id: "4",
      imageUrl:
        "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600&auto=format&fit=crop",
      title: "Emergency Care",
      subtitle: "24/7 critical care",
    },
    {
      id: "5",
      imageUrl:
        "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=600&auto=format&fit=crop",
      title: "Modern Clinic",
      subtitle: "State-of-the-art facilities",
    },
    {
      id: "6",
      imageUrl:
        "https://images.unsplash.com/photo-1585435557343-3b092031a831?w=600&auto=format&fit=crop",
      title: "Surgical Suite",
      subtitle: "Advanced operating rooms",
    },
  ];

  const [currentIndex, setCurrentIndex] = React.useState(0);
  const itemsPerView = 3;

  const nextSlide = () => {
    setCurrentIndex((prev) =>
      prev >= galleryItems.length - itemsPerView ? 0 : prev + 1
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prev) =>
      prev <= 0 ? galleryItems.length - itemsPerView : prev - 1
    );
  };

  // Get the current items to display
  const getVisibleItems = () => {
    let items = [];
    for (let i = 0; i < itemsPerView; i++) {
      const index = (currentIndex + i) % galleryItems.length;
      items.push(galleryItems[index]);
    }
    return items;
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden mt-6">
      <div className="p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
          <FaCamera className="mr-2 text-blue-600" />
          Image Gallery
        </h3>

        <div className="relative">
          {/* Increased width and reduced padding for edge-to-edge feel */}
          <div className="w-[calc(100%+3rem)] -mx-6 overflow-hidden">
            <div className="flex justify-start gap-4 px-6">
              {getVisibleItems().map((item) => (
                <div
                  key={item.id}
                  className="flex-shrink-0 w-[calc(33.333%-1rem)] transition-all duration-300"
                >
                  <div className="rounded-lg overflow-hidden shadow-md border border-gray-100 h-full">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-48 object-cover"
                      loading="lazy"
                    />
                    <div className="p-4">
                      <h4 className="font-medium text-gray-900">
                        {item.title}
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Adjusted arrow positioning to match new layout */}
          <button
            onClick={prevSlide}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white rounded-full p-3 shadow-md hover:bg-gray-100 z-10"
            aria-label="Previous slide"
          >
            <FaChevronLeft className="text-gray-700" />
          </button>

          <button
            onClick={nextSlide}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white rounded-full p-3 shadow-md hover:bg-gray-100 z-10"
            aria-label="Next slide"
          >
            <FaChevronRight className="text-gray-700" />
          </button>
        </div>

        <div className="flex justify-center mt-6 space-x-2">
          {galleryItems.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-colors ${
                index >= currentIndex && index < currentIndex + itemsPerView
                  ? "bg-blue-600"
                  : "bg-gray-300"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ImageGallerySlider;
