'use client';

import React, { useState } from 'react';
import MotionDialog from './MotionDialog';

interface ImageGalleryProps {
  images: Array<{ id: string; url: string; thumbnailUrl?: string | null; caption?: string | null }>;
  title: string;
}

export default function ImageGallery({ images, title }: ImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

  const fallback = '/placeholder-property.svg';
  const displayImages =
    images.length > 0 ? images : [{ id: 'fallback', url: fallback, caption: 'Property Photo' }];
  const currentImage = displayImages[selectedIndex] || displayImages[0];

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev > 0 ? prev - 1 : displayImages.length - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev < displayImages.length - 1 ? prev + 1 : 0));
  };

  return (
    <div className="space-y-3">
      {/* Main Feature Display */}
      <div className="relative aspect-[16/10] bg-navy-950 rounded-m3-lg overflow-hidden group">
        <button
          type="button"
          aria-label={`Enlarge photo ${selectedIndex + 1} of ${displayImages.length}`}
          onClick={() => setIsZoomed(true)}
          className="absolute inset-0 h-full w-full cursor-zoom-in p-0 text-left"
        >
          <img
            key={currentImage?.id || selectedIndex}
            src={currentImage?.url}
            alt={currentImage?.caption || `${title} photo ${selectedIndex + 1}`}
            className="motion-image-reveal h-full w-full object-cover"
            loading="lazy"
          />
        </button>

        {/* Counter Badge */}
        <div className="absolute bottom-3 right-3 bg-navy-900/80 backdrop-blur-md text-white text-xs font-semibold px-2.5 py-1 rounded-m3-sm border border-navy-700">
          {selectedIndex + 1} / {displayImages.length}
        </div>

        {/* Navigation Arrows */}
        {displayImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-md bg-white/80 hover:bg-white text-navy-800 flex items-center justify-center shadow-md transition opacity-0 group-hover:opacity-100"
              aria-label="Previous photo"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-md bg-white/80 hover:bg-white text-navy-800 flex items-center justify-center shadow-md transition opacity-0 group-hover:opacity-100"
              aria-label="Next photo"
            >
              ›
            </button>
          </>
        )}
      </div>

      {/* Thumbnails Row */}
      {displayImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {displayImages.map((img, idx) => (
            <button
              key={img.id || idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-pressed={selectedIndex === idx}
              className={`relative w-20 h-14 flex-shrink-0 rounded-m3-sm overflow-hidden border-2 transition ${
                selectedIndex === idx
                  ? 'border-peshawar-600 scale-95 shadow-sm'
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={img.thumbnailUrl || img.url}
                alt={`Thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Zoom Modal */}
      <MotionDialog
        open={isZoomed}
        onClose={() => setIsZoomed(false)}
        label={`Photo gallery for ${title}`}
        backdropClassName="bg-black/90"
        panelClassName="relative flex items-center justify-center bg-transparent p-0 shadow-none"
      >
        <button
          type="button"
          onClick={() => setIsZoomed(false)}
          aria-label="Close enlarged photo"
          className="absolute top-4 right-4 text-white font-bold text-sm px-3 py-1.5 rounded-md bg-black/50 hover:bg-black/70"
        >
          Close
        </button>
        <img
          src={currentImage?.url}
          alt="Zoomed view"
          className="max-w-full max-h-[90vh] object-contain rounded-m3-md"
        />
      </MotionDialog>
    </div>
  );
}
