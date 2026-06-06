import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Image, X, ChevronLeft, ChevronRight, ZoomIn, Heart } from "lucide-react";
import { GalleryImage } from "../types";

interface MemoryGalleryProps {
  images: GalleryImage[];
}

export const MemoryGallery: React.FC<MemoryGalleryProps> = ({ images }) => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const navigatePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex === null) return;
    setLightboxIndex((prev) => (prev! === 0 ? images.length - 1 : prev! - 1));
  };

  const navigateNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex === null) return;
    setLightboxIndex((prev) => (prev! === images.length - 1 ? 0 : prev! + 1));
  };

  // Sort images by order
  const sortedImages = [...images].sort((a, b) => a.orderIndex - b.orderIndex);

  return (
    <div className="relative w-full py-16 px-4 bg-transparent flex flex-col items-center" id="memory-gallery-root">
      <div className="text-center max-w-xl mx-auto mb-12 relative z-10">
        <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#ff79b0] mb-2 block">
          Section VII • Visual Tapestry
        </span>
        <h2 className="text-3xl md:text-4xl font-display font-medium text-white mb-2 leading-none text-glow-pink">
          Our Memory Sanctuary
        </h2>
        <p className="text-sm font-sans font-light text-pink-100/70 leading-relaxed">
          An Apple-style aesthetic gallery preserving our shared visual coordinates. Tap any window to view our story up close with a premium light box.
        </p>
      </div>

      {/* Masonry Layout (Flexible columns pattern) */}
      <div className="w-full max-w-5xl columns-1 md:columns-2 lg:columns-3 gap-5 space-y-5" id="masonry-gallery-grid">
        {sortedImages.map((image, index) => (
          <motion.div
            key={image.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: index * 0.08 }}
            onClick={() => openLightbox(index)}
            className="group relative break-inside-avoid rounded-2xl overflow-hidden glass cursor-pointer shadow-lg hover:border-[#ff4d8d]/30 hover:shadow-[0_0_20px_rgba(255,77,141,0.15)] transition-all duration-500"
          >
            {/* Visual glow layer */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300 z-10" />

            {/* Custom Zoom Button icon display on hover */}
            <div className="absolute top-4 right-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[#ff4d8d]/20 border border-[#ff4d8d]/30 p-2 rounded-full backdrop-blur-md">
              <ZoomIn className="w-4 h-4 text-white" />
            </div>

            {/* Image tag */}
            <img
              src={image.url}
              alt={image.caption}
              referrerPolicy="no-referrer"
              className="w-full object-cover rounded-2xl select-none group-hover:scale-[1.03] transition-transform duration-700"
            />

            {/* Float Caption card on hover */}
            <div className="absolute bottom-0 left-0 right-0 p-5 z-20 flex flex-col justify-end">
              <div className="flex items-center gap-1.5 mb-1 text-[10px] font-mono text-[#ff79b0] uppercase tracking-widest bg-[#ff4d8d]/15 px-2.5 py-0.5 rounded-full w-max">
                <Heart className="w-2.5 h-2.5 fill-[#ff4d8d]" />
                <span>Memory {index + 1}</span>
              </div>
              <p className="text-xs font-sans font-light text-white/95 leading-relaxed truncate group-hover:whitespace-normal group-hover:line-clamp-none transition-all line-clamp-2">
                {image.caption}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Apple-style Lightbox overlay */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-50 flex flex-col justify-between p-4 bg-black/95 backdrop-blur-md select-none touch-none"
          >
            {/* Header Toolset */}
            <div className="w-full max-w-5xl mx-auto flex items-center justify-between py-2 text-white/60">
              <span className="text-xs font-mono uppercase tracking-widest text-[#ff79b0]">
                Interactive Viewer ({lightboxIndex + 1} of {images.length})
              </span>
              <button
                id="lightbox-close-btn"
                onClick={closeLightbox}
                className="p-1.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition-all pointer-events-auto cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Main Interactive Stage with Navigation vectors */}
            <div className="flex-1 flex items-center justify-center relative w-full max-w-5xl mx-auto">
              <button
                id="lightbox-prev-btn"
                onClick={navigatePrev}
                className="absolute left-2 md:left-4 z-30 p-2.5 rounded-full bg-white/5 border border-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all pointer-events-auto cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <motion.div
                key={lightboxIndex}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative max-w-full max-h-[70vh] rounded-2xl overflow-hidden shadow-2xl border border-white/5"
              >
                <img
                  src={images[lightboxIndex].url}
                  alt={images[lightboxIndex].caption}
                  referrerPolicy="no-referrer"
                  className="max-h-[70vh] object-contain select-none"
                />
              </motion.div>

              <button
                id="lightbox-next-btn"
                onClick={navigateNext}
                className="absolute right-2 md:right-4 z-30 p-2.5 rounded-full bg-white/5 border border-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all pointer-events-auto cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Footer Caption Card details */}
            <div className="w-full max-w-3xl mx-auto pb-6 text-center">
              <p className="text-sm md:text-md italic font-serif text-pink-100 font-light leading-relaxed max-w-2xl mx-auto text-glow-white">
                "{images[lightboxIndex].caption}"
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
