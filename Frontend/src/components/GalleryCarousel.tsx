import React, { useState, useRef, useCallback, useEffect } from 'react';

export interface GalleryCarouselImage {
  url: string;
  alt: string;
}

interface GalleryCarouselProps {
  images: GalleryCarouselImage[];
  onImageClick?: (src: string, alt: string) => void;
}

/**
 * GalleryCarousel: horizontal slider gallery matching the hotelparasmahal.com
 * reference design. Shows 4 cards at a time, prev/next arrows, pill-dot indicators.
 * Uses DOM-measured pixel offsets so the transform stays in sync with CSS % widths.
 */
export const GalleryCarousel: React.FC<GalleryCarouselProps> = ({
  images,
  onImageClick,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  /** How many cards are visible based on wrapper width */
  const getVisibleCount = useCallback((): number => {
    const w = wrapperRef.current?.getBoundingClientRect().width ?? 1200;
    if (w <= 540) return 1;
    if (w <= 768) return 2;
    if (w <= 1024) return 3;
    return 4;
  }, []);

  const maxIndex = Math.max(0, images.length - getVisibleCount());

  /** Pixel offset of the card at position idx */
  const getOffsetPx = useCallback((idx: number): number => {
    if (!trackRef.current) return 0;
    const card = trackRef.current.children[idx] as HTMLElement | undefined;
    return card ? card.offsetLeft : 0;
  }, []);

  const goTo = useCallback(
    (index: number) => {
      const max = Math.max(0, images.length - getVisibleCount());
      const clamped = Math.max(0, Math.min(index, max));
      setCurrentIndex(clamped);
      if (trackRef.current) {
        const px = getOffsetPx(clamped);
        trackRef.current.style.transform = `translateX(-${px}px)`;
      }
    },
    [images.length, getVisibleCount, getOffsetPx]
  );

  // Re-run goTo on resize so position stays correct after breakpoint changes
  useEffect(() => {
    const handler = () => {
      goTo(currentIndex);
    };
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, [currentIndex, goTo]);

  const handlePrev = () => goTo(currentIndex - 1);
  const handleNext = () => goTo(currentIndex + 1);

  const dotCount = Math.max(0, images.length - getVisibleCount()) + 1;

  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
    setTouchEnd(null);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const minSwipeDistance = 45;
    if (distance > minSwipeDistance) {
      handleNext();
    } else if (distance < -minSwipeDistance) {
      handlePrev();
    }
  };

  return (
    <div
      ref={wrapperRef}
      className="gc-wrapper"
      role="region"
      aria-label="Photo gallery"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Prev Arrow */}
      <button
        className="gc-arrow gc-arrow--prev"
        onClick={handlePrev}
        disabled={currentIndex === 0}
        aria-label="Previous images"
        id="gc-prev"
      >
        <i className="fa-solid fa-chevron-left" aria-hidden="true" />
      </button>

      {/* Track viewport */}
      <div className="gc-viewport" aria-live="polite">
        <div ref={trackRef} className="gc-track">
          {images.map((img, idx) => (
            <div
              key={idx}
              className="gc-card"
              onClick={() => onImageClick?.(img.url, img.alt)}
              role={onImageClick ? 'button' : undefined}
              tabIndex={onImageClick ? 0 : undefined}
              aria-label={onImageClick ? `View: ${img.alt}` : undefined}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && onImageClick) {
                  onImageClick(img.url, img.alt);
                }
              }}
            >
              <div className="gc-card__img-wrap">
                <img
                  src={img.url}
                  alt={img.alt}
                  loading="lazy"
                  className="gc-card__img"
                />
              </div>
              {onImageClick && (
                <div className="gc-card__overlay" aria-hidden="true">
                  <i className="fa-solid fa-magnifying-glass-plus" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Next Arrow */}
      <button
        className="gc-arrow gc-arrow--next"
        onClick={handleNext}
        disabled={currentIndex >= maxIndex}
        aria-label="Next images"
        id="gc-next"
      >
        <i className="fa-solid fa-chevron-right" aria-hidden="true" />
      </button>

      {/* Pill dot indicators */}
      {dotCount > 1 && (
        <div className="gc-dots" role="tablist" aria-label="Gallery pages">
          {Array.from({ length: dotCount }).map((_, i) => (
            <button
              key={i}
              className={`gc-dot${i === currentIndex ? ' gc-dot--active' : ''}`}
              onClick={() => goTo(i)}
              role="tab"
              aria-selected={i === currentIndex}
              aria-label={`Go to slide ${i + 1}`}
              id={`gc-dot-${i}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
