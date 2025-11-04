import React from "react";
import {
  FaCamera,
  FaChevronLeft,
  FaChevronRight,
  FaExpand,
  FaPlay,
  FaVideo,
  FaImage,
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
  const [selectedMedia, setSelectedMedia] = React.useState<{
    item: GalleryItem;
    type: "image" | "video";
  } | null>(null);
  const [touchStart, setTouchStart] = React.useState<number | null>(null);
  const [touchEnd, setTouchEnd] = React.useState<number | null>(null);

  // Filter out items with invalid URLs and ensure gal is an array
  const validGalleryItems = React.useMemo(() => {
    if (!Array.isArray(gal)) return [];
    return gal.filter(
      (item) =>
        item &&
        item.title &&
        typeof item.title === "string" &&
        // Item must have at least one valid URL
        ((item.imageUrl &&
          typeof item.imageUrl === "string" &&
          item.imageUrl.trim() !== "") ||
          (item.videoUrl &&
            typeof item.videoUrl === "string" &&
            item.videoUrl.trim() !== ""))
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

  // Modal functions
  const openImageModal = (item: GalleryItem) => {
    setSelectedMedia({ item, type: "image" });
    document.body.style.overflow = "hidden";
  };

  const openVideoModal = (item: GalleryItem) => {
    setSelectedMedia({ item, type: "video" });
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    setSelectedMedia(null);
    document.body.style.overflow = "auto";
  };

  // Handle image error
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement;
    target.src =
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format&fit=crop";
    target.alt = "Default gallery image";
  };

  // Check if item has valid image
  const hasValidImage = (item: GalleryItem) => {
    return item.imageUrl && item.imageUrl.trim() !== "";
  };

  // Check if item has valid video
  const hasValidVideo = (item: GalleryItem) => {
    return item.videoUrl && item.videoUrl.trim() !== "";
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
                    key={`${item.imageUrl || item.videoUrl}-${
                      item.displayIndex
                    }-${index}`}
                    className="group/item relative transform transition-all duration-300 hover:scale-105"
                  >
                    {/* Card Container */}
                    <div className="relative rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300 bg-white">
                      {/* Media Container - Fixed aspect ratio */}
                      <div className="relative w-full h-64 overflow-hidden bg-gray-100">
                        {/* Show image if available, otherwise show video placeholder */}
                        {hasValidImage(item) ? (
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover/item:scale-110"
                            loading="lazy"
                            onError={handleImageError}
                          />
                        ) : hasValidVideo(item) ? (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
                            <FaVideo className="text-4xl text-white opacity-80" />
                          </div>
                        ) : null}

                        {/* Media Type Indicators */}
                        <div className="absolute top-2 left-2 flex gap-1">
                          {hasValidImage(item) && (
                            <div className="bg-black/70 text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
                              <FaImage className="text-xs" />
                              Image
                            </div>
                          )}
                          {hasValidVideo(item) && (
                            <div className="bg-blue-600/90 text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
                              <FaVideo className="text-xs" />
                              Video
                            </div>
                          )}
                        </div>

                        {/* Action Overlays */}
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/item:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
                          {/* Expand Image Button - Only show if image exists */}
                          {hasValidImage(item) && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openImageModal(item);
                              }}
                              className="bg-white text-gray-700 p-3 rounded-full shadow-lg opacity-0 group-hover/item:opacity-100 transition-all duration-300 hover:bg-gray-50 hover:scale-110 transform"
                              aria-label="Expand image"
                            >
                              <FaExpand className="text-sm" />
                            </button>
                          )}

                          {/* Play Video Button - Only show if video exists */}
                          {hasValidVideo(item) && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openVideoModal(item);
                              }}
                              className="bg-blue-600/90 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg opacity-0 group-hover/item:opacity-100 transition-all duration-300 hover:scale-110 transform"
                              aria-label="Play video"
                            >
                              <FaPlay className="text-lg ml-1" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Card Content */}
                      <div className="p-4">
                        <h4 className="font-medium text-gray-900 text-base mb-1 line-clamp-1">
                          {item.title}
                        </h4>
                        <p className="text-gray-600 text-sm line-clamp-2">
                          {item.subtitle}
                        </p>

                        {/* Action Buttons */}
                        <div className="mt-3 flex gap-2">
                          {hasValidImage(item) && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openImageModal(item);
                              }}
                              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors"
                            >
                              <FaExpand className="text-xs" />
                              View Image
                            </button>
                          )}

                          {hasValidVideo(item) && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openVideoModal(item);
                              }}
                              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                            >
                              <FaPlay className="text-xs" />
                              Watch Video
                            </button>
                          )}
                        </div>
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

      {/* Unified Media Modal with Glossy Background */}
      {/* Enhanced Media Modal with Glassmorphism */}
      {selectedMedia && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn"
          onClick={closeModal}
        >
          {/* Backdrop with blur - allows page content to show through */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-md"></div>

          {/* Modal Container */}
          <div
            className="relative max-w-6xl w-full max-h-[95vh] flex flex-col animate-scaleIn"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Glass Card */}
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden flex flex-col max-h-[95vh]">
              {/* Header Bar */}
              <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-white/80 to-white/60 backdrop-blur-lg border-b border-gray-200/50">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-xl ${
                      selectedMedia.type === "image"
                        ? "bg-blue-100"
                        : "bg-purple-100"
                    }`}
                  >
                    {selectedMedia.type === "image" ? (
                      <FaImage className="text-blue-600 text-lg" />
                    ) : (
                      <FaVideo className="text-purple-600 text-lg" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      {selectedMedia.item.title}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {selectedMedia.type === "image"
                        ? "Image View"
                        : "Video Player"}
                    </p>
                  </div>
                </div>

                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl p-2 transition-all duration-200 hover:rotate-90"
                  aria-label="Close modal"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Media Display Area */}
              <div className="flex-1 overflow-auto bg-gradient-to-br from-gray-50/50 to-gray-100/50 backdrop-blur-sm">
                <div className="min-h-full flex items-center justify-center p-8">
                  {selectedMedia.type === "image" ? (
                    <img
                      src={selectedMedia.item.imageUrl}
                      alt={selectedMedia.item.title}
                      className="max-w-full max-h-[65vh] object-contain rounded-2xl shadow-2xl ring-1 ring-black/5"
                      onError={handleImageError}
                    />
                  ) : (
                    <video
                      controls
                      autoPlay
                      className="max-w-full max-h-[65vh] object-contain rounded-2xl shadow-2xl ring-1 ring-black/5"
                    >
                      <source
                        src={selectedMedia.item.videoUrl}
                        type="video/mp4"
                      />
                      <source
                        src={selectedMedia.item.videoUrl}
                        type="video/webm"
                      />
                      <source
                        src={selectedMedia.item.videoUrl}
                        type="video/ogg"
                      />
                      Your browser does not support the video tag.
                    </video>
                  )}
                </div>
              </div>

              {/* Footer Info & Actions */}
              <div className="px-6 py-5 bg-white/90 backdrop-blur-lg border-t border-gray-200/50">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  {/* Description */}
                  <div className="flex-1">
                    <p className="text-gray-600 text-base leading-relaxed">
                      {selectedMedia.item.subtitle}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-3">
                    {/* Switch Media Button */}
                    {hasValidImage(selectedMedia.item) &&
                      hasValidVideo(selectedMedia.item) && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMedia({
                              item: selectedMedia.item,
                              type:
                                selectedMedia.type === "image"
                                  ? "video"
                                  : "image",
                            });
                          }}
                          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105"
                        >
                          {selectedMedia.type === "image" ? (
                            <>
                              <FaPlay className="text-sm" />
                              <span>Watch Video</span>
                            </>
                          ) : (
                            <>
                              <FaImage className="text-sm" />
                              <span>View Image</span>
                            </>
                          )}
                        </button>
                      )}
                  </div>
                </div>
              </div>
            </div>

            {/* Keyboard hint */}
            <div className="mt-3 text-center">
              <p className="text-white/70 text-sm backdrop-blur-sm bg-black/20 rounded-full px-4 py-2 inline-block">
                Press <kbd className="px-2 py-1 bg-white/20 rounded">Esc</kbd>{" "}
                to close
              </p>
            </div>
          </div>

          <style>{`
            @keyframes fadeIn {
              from { opacity: 0; }
              to { opacity: 1; }
            }
            @keyframes scaleIn {
              from { 
                opacity: 0;
                transform: scale(0.95);
              }
              to { 
                opacity: 1;
                transform: scale(1);
              }
            }
            .animate-fadeIn {
              animation: fadeIn 0.2s ease-out;
            }
            .animate-scaleIn {
              animation: scaleIn 0.3s ease-out;
            }
          `}</style>
        </div>
      )}
    </>
  );
};

export default ImageGallerySlider;
