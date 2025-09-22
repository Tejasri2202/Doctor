import React from "react";
import {
  FaCamera,
  FaChevronLeft,
  FaChevronRight,
  FaExpand,
  FaPlay,
  FaVideo,
} from "react-icons/fa";

interface GalleryItem {
  imageUrl: string;
  videoUrl?: string;
  title: string;
  subtitle: string;
}

interface ImageGallerySliderProps {
  gal: GalleryItem[];
}

const ImageGallerySlider: React.FC<ImageGallerySliderProps> = ({ gal }) => {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [selectedImage, setSelectedImage] = React.useState<GalleryItem | null>(
    null
  );
  const [selectedVideo, setSelectedVideo] = React.useState<GalleryItem | null>(
    null
  );
  const [touchStart, setTouchStart] = React.useState<number | null>(null);
  const [touchEnd, setTouchEnd] = React.useState<number | null>(null);

  // Filter out items with invalid image URLs and ensure gal is an array
  const validGalleryItems = React.useMemo(() => {
    if (!Array.isArray(gal)) return [];
    return gal.filter(
      (item) =>
        item &&
        item.imageUrl &&
        typeof item.imageUrl === "string" &&
        item.imageUrl.trim() !== "" &&
        item.title &&
        typeof item.title === "string"
    );
  }, [gal]);

  // If no valid gallery items, don't render the component
  if (!validGalleryItems || validGalleryItems.length === 0) {
    return null;
  }

  // Responsive items per view
  const getItemsPerView = () => {
    if (typeof window !== "undefined") {
      if (window.innerWidth >= 1024)
        return Math.min(3, validGalleryItems.length);
      if (window.innerWidth >= 768)
        return Math.min(2, validGalleryItems.length);
      return 1;
    }
    return Math.min(3, validGalleryItems.length);
  };

  const [itemsPerView, setItemsPerView] = React.useState(getItemsPerView());

  React.useEffect(() => {
    const handleResize = () => {
      setItemsPerView(getItemsPerView());
      setCurrentIndex(0);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [validGalleryItems.length]);

  const nextSlide = () => {
    setCurrentIndex((prev) =>
      prev >= validGalleryItems.length - itemsPerView ? 0 : prev + 1
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prev) =>
      prev <= 0 ? validGalleryItems.length - itemsPerView : prev - 1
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
    const items = [];
    for (let i = 0; i < itemsPerView; i++) {
      const index = (currentIndex + i) % validGalleryItems.length;
      items.push({ ...validGalleryItems[index], displayIndex: index });
    }
    return items;
  };

  const showNavigation = validGalleryItems.length > itemsPerView;

  // Modal for image zoom
  const openImageModal = (item: GalleryItem) => {
    setSelectedImage(item);
    document.body.style.overflow = "hidden";
  };

  const openVideoModal = (item: GalleryItem) => {
    setSelectedVideo(item);
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    setSelectedImage(null);
    setSelectedVideo(null);
    document.body.style.overflow = "auto";
  };

  // Handle image error
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement;
    target.src =
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format&fit=crop";
    target.alt = "Default gallery image";
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-lg overflow-hidden mt-8 border border-gray-200">
        <div className="p-6">
          {/* Simple Header */}
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-gray-900 flex items-center">
              <FaCamera className="text-blue-600 mr-2" />
              Media Gallery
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
                      {/* Image/Video Container - Fixed aspect ratio */}
                      <div className="relative w-full h-64 overflow-hidden">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover/item:scale-110"
                          loading="lazy"
                          onError={handleImageError}
                        />

                        {/* Video Play Button Overlay */}
                        {item.videoUrl && (
                          <>
                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/item:opacity-100 transition-opacity duration-300" />
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openVideoModal(item);
                              }}
                              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-blue-600/90 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg opacity-0 group-hover/item:opacity-100 transition-all duration-300 hover:scale-110"
                              aria-label="Play video"
                            >
                              <FaPlay className="text-lg ml-1" />
                            </button>
                          </>
                        )}

                        {/* Video Indicator */}
                        {item.videoUrl && (
                          <div className="absolute top-2 left-2 bg-black/70 text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
                            <FaVideo className="text-xs" />
                            Video
                          </div>
                        )}

                        {/* Expand Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openImageModal(item);
                          }}
                          className="absolute top-2 right-2 bg-white text-gray-700 p-2 rounded-full shadow-md opacity-0 group-hover/item:opacity-100 transition-opacity duration-300 hover:bg-gray-50"
                          aria-label="Expand image"
                        >
                          <FaExpand className="text-sm" />
                        </button>
                      </div>

                      {/* Card Content */}
                      <div className="p-4">
                        <h4 className="font-medium text-gray-900 text-base mb-1 line-clamp-1">
                          {item.title}
                        </h4>
                        <p className="text-gray-600 text-sm line-clamp-2">
                          {item.subtitle}
                        </p>

                        {/* Watch Video Button for items with video */}
                        {item.videoUrl && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openVideoModal(item);
                            }}
                            className="mt-2 w-full flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                          >
                            <FaPlay className="text-xs" />
                            Watch Video
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation Arrows */}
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
              {Array.from({
                length: Math.ceil(validGalleryItems.length / itemsPerView),
              }).map((_, index) => {
                const isActive =
                  Math.floor(currentIndex / itemsPerView) === index;
                return (
                  <button
                    key={index}
                    onClick={() => setCurrentIndex(index * itemsPerView)}
                    className={`w-2 h-2 rounded-full transition-all duration-200 ${
                      isActive
                        ? "bg-blue-600 scale-125"
                        : "bg-gray-300 hover:bg-gray-400"
                    }`}
                    aria-label={`Go to slide ${index + 1}`}
                  />
                );
              })}
            </div>
          )}

          {/* Gallery Stats */}
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-500">
              Showing {Math.min(currentIndex + 1, validGalleryItems.length)}-
              {Math.min(currentIndex + itemsPerView, validGalleryItems.length)}{" "}
              of {validGalleryItems.length} items
            </p>
          </div>
        </div>
      </div>

      {/* Full Screen Image Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-95 z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div className="relative max-w-6xl max-h-full w-full">
            {/* Close Button */}
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 text-white hover:text-gray-300 text-3xl z-10 bg-black/50 rounded-full w-10 h-10 flex items-center justify-center"
              aria-label="Close modal"
            >
              ×
            </button>

            {/* Image Content */}
            <div className="flex flex-col lg:flex-row gap-6 items-center justify-center h-full">
              <div className="flex-1 max-w-4xl">
                <img
                  src={selectedImage.imageUrl}
                  alt={selectedImage.title}
                  className="max-w-full max-h-[80vh] object-contain rounded-lg"
                  onClick={(e) => e.stopPropagation()}
                  onError={handleImageError}
                />
              </div>

              {/* Image Info */}
              <div className="lg:w-80 bg-white/10 backdrop-blur-lg rounded-lg p-6 text-white">
                <h3 className="text-xl font-semibold mb-2">
                  {selectedImage.title}
                </h3>
                <p className="text-white/80">{selectedImage.subtitle}</p>

                {/* Video Button in Modal */}
                {selectedImage.videoUrl && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedImage(null);
                      openVideoModal(selectedImage);
                    }}
                    className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                  >
                    <FaPlay className="text-sm" />
                    Watch Video
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Screen Video Modal */}
      {selectedVideo && selectedVideo.videoUrl && (
        <div
          className="fixed inset-0 bg-black bg-opacity-95 z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div className="relative max-w-6xl max-h-full w-full">
            {/* Close Button */}
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 text-white hover:text-gray-300 text-3xl z-10 bg-black/50 rounded-full w-10 h-10 flex items-center justify-center"
              aria-label="Close modal"
            >
              ×
            </button>

            {/* Video Content */}
            <div className="flex flex-col lg:flex-row gap-6 items-center justify-center h-full">
              <div className="flex-1 max-w-4xl">
                <video
                  controls
                  autoPlay
                  className="w-full max-h-[80vh] object-contain rounded-lg"
                  onClick={(e) => e.stopPropagation()}
                >
                  <source src={selectedVideo.videoUrl} type="video/mp4" />
                  <source src={selectedVideo.videoUrl} type="video/webm" />
                  <source src={selectedVideo.videoUrl} type="video/ogg" />
                  Your browser does not support the video tag.
                </video>
              </div>

              {/* Video Info */}
              <div className="lg:w-80 bg-white/10 backdrop-blur-lg rounded-lg p-6 text-white">
                <h3 className="text-xl font-semibold mb-2">
                  {selectedVideo.title}
                </h3>
                <p className="text-white/80">{selectedVideo.subtitle}</p>

                <div className="mt-4 flex items-center gap-2 text-blue-300">
                  <FaVideo className="text-sm" />
                  <span className="text-sm">Video Content</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ImageGallerySlider;
