import React from "react";
import {
  FaCamera,
  FaChevronLeft,
  FaChevronRight,
  FaExpand,
} from "react-icons/fa";

interface ImageGallerySliderProps {
  gal: {
    imageUrl: string;
    title: string;
    subtitle: string;
  }[];
}

const ImageGallerySlider: React.FC<ImageGallerySliderProps> = ({ gal }) => {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [selectedImage, setSelectedImage] = React.useState<string | null>(null);
  const [touchStart, setTouchStart] = React.useState<number | null>(null);
  const [touchEnd, setTouchEnd] = React.useState<number | null>(null);

  // If no gallery items provided, don't render the component
  if (!gal || gal.length === 0) {
    return null;
  }

  // Responsive items per view
  const getItemsPerView = () => {
    if (typeof window !== "undefined") {
      if (window.innerWidth >= 1024) return Math.min(3, gal.length); // lg and up
      if (window.innerWidth >= 768) return Math.min(2, gal.length); // md
      return 1; // sm and below
    }
    return 3; // default
  };

  const [itemsPerView, setItemsPerView] = React.useState(getItemsPerView());

  React.useEffect(() => {
    const handleResize = () => {
      setItemsPerView(getItemsPerView());
      setCurrentIndex(0); // Reset to first slide on resize
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [gal.length]);

  const nextSlide = () => {
    setCurrentIndex((prev) =>
      prev >= gal.length - itemsPerView ? 0 : prev + 1
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prev) =>
      prev <= 0 ? gal.length - itemsPerView : prev - 1
    );
  };

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) nextSlide();
    if (isRightSwipe) prevSlide();
  };

  // Get the current items to display
  const getVisibleItems = () => {
    let items = [];
    for (let i = 0; i < itemsPerView; i++) {
      const index = (currentIndex + i) % gal.length;
      items.push({ ...gal[index], displayIndex: index });
    }
    return items;
  };

  const showNavigation = gal.length > itemsPerView;

  // Modal for image zoom
  const openModal = (imageUrl: string) => {
    setSelectedImage(imageUrl);
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    setSelectedImage(null);
    document.body.style.overflow = "auto";
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-lg overflow-hidden mt-8 border border-gray-200">
        <div className="p-6">
          {/* Simple Header */}
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-gray-900 flex items-center">
              <FaCamera className="text-blue-600 mr-2" />
              Image Gallery
            </h3>
          </div>

          {/* Main Gallery Container */}
          <div
            className="relative group"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {/* Gallery Grid */}
            <div className="overflow-hidden rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 transition-all duration-500 ease-in-out">
                {getVisibleItems().map((item, index) => (
                  <div
                    key={`${item.imageUrl}-${item.displayIndex}-${index}`}
                    className="group/item relative transform transition-all duration-300 hover:scale-105"
                  >
                    {/* Card Container */}
                    <div className="relative rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300 bg-white">
                      {/* Image Container - Fixed aspect ratio */}
                      <div className="relative w-full h-64 overflow-hidden">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover/item:scale-110"
                          loading="lazy"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src =
                              "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format&fit=crop";
                          }}
                        />

                        {/* Expand Button */}
                        <button
                          onClick={() => openModal(item.imageUrl)}
                          className="absolute top-2 right-2 bg-white text-gray-700 p-2 rounded-full shadow-md opacity-0 group-hover/item:opacity-100 transition-opacity duration-300 hover:bg-gray-50"
                          aria-label="Expand image"
                        >
                          <FaExpand className="text-sm" />
                        </button>
                      </div>

                      {/* Card Content */}
                      <div className="p-4">
                        <h4 className="font-medium text-gray-900 text-base mb-1">
                          {item.title}
                        </h4>
                        <p className="text-gray-600 text-sm">{item.subtitle}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation Arrows - Always visible if needed */}
            {showNavigation && (
              <>
                <button
                  onClick={prevSlide}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-white text-blue-600 p-3 rounded-full shadow-lg border border-blue-100 transition-all duration-200 hover:bg-blue-50 hover:shadow-xl hover:scale-105 z-20"
                  aria-label="Previous images"
                >
                  <FaChevronLeft className="text-sm" />
                </button>

                <button
                  onClick={nextSlide}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-white text-blue-600 p-3 rounded-full shadow-lg border border-blue-100 transition-all duration-200 hover:bg-blue-50 hover:shadow-xl hover:scale-105 z-20"
                  aria-label="Next images"
                >
                  <FaChevronRight className="text-sm" />
                </button>
              </>
            )}
          </div>

          {/* Dots Indicator */}
          {showNavigation && (
            <div className="flex justify-center mt-6 space-x-2">
              {Array.from({ length: Math.ceil(gal.length / itemsPerView) }).map(
                (_, index) => {
                  const isActive =
                    Math.floor(currentIndex / itemsPerView) === index;
                  return (
                    <button
                      key={index}
                      onClick={() => setCurrentIndex(index * itemsPerView)}
                      className={`w-2 h-2 rounded-full transition-all duration-200 ${
                        isActive
                          ? "bg-blue-600"
                          : "bg-gray-300 hover:bg-gray-400"
                      }`}
                      aria-label={`Go to slide ${index + 1}`}
                    />
                  );
                }
              )}
            </div>
          )}

          {/* Gallery Stats */}
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-500">
              {currentIndex + 1}-
              {Math.min(currentIndex + itemsPerView, gal.length)} of{" "}
              {gal.length} images
            </p>
          </div>
        </div>
      </div>

      {/* Full Screen Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <button
            onClick={closeModal}
            className="absolute top-4 right-4 text-white hover:text-gray-300 text-3xl"
            aria-label="Close modal"
          >
            ×
          </button>

          <div className="relative max-w-4xl max-h-full">
            <img
              src={selectedImage}
              alt="Full size image"
              className="max-w-full max-h-full object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default ImageGallerySlider;
