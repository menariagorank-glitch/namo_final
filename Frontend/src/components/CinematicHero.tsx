import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useHotelData } from '../context/HotelDataContext';
import { HeroSlide } from '../types/hotel';

const DEFAULT_SLIDES: HeroSlide[] = [
  {
    id: 0,
    image: '/images/kushal-bagh-palace.jpg',
    alt: 'The Kushal Bagh Palace — Heritage Palace, Udaipur',
    location: 'The Kushal Bagh Palace',
    sub: 'Udaipur, Rajasthan',
  },
  {
    id: 1,
    image: '/images/jaisalmer-gallery/ChatGPT Image Aug 20, 2026, 06_51_57 PM.png',
    alt: 'Namo Desert Camp Talai — Sam Sand Dunes, Jaisalmer',
    location: 'Namo Desert Camp Talai',
    sub: 'Jaisalmer, Rajasthan',
  },
  {
    id: 2,
    image: '/images/kumbhalghar-gallery/ChatGPT Image Aug 20, 2026, 06_57_42 PM.png',
    alt: 'Sun Hill Resort — Panther Point, Kumbhalgarh',
    location: 'Sun Hill Resort',
    sub: 'Kumbhalgarh, Rajasthan',
  },
];

const INTERVAL_MS = 3000;

export const CinematicHero: React.FC = () => {
  const { homepage, settings } = useHotelData();
  const slides = homepage.heroSlides && homepage.heroSlides.length > 0 ? homepage.heroSlides : DEFAULT_SLIDES;

  const [current, setCurrent] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [fading, setFading] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Safe bounds check
  const activeIndex = current < slides.length ? current : 0;
  const currentSlide = slides[activeIndex] || DEFAULT_SLIDES[0];

  const goTo = useCallback((index: number) => {
    if (index === current || fading) return;
    setPrev(current);
    setCurrent(index);
    setFading(true);
    setTimeout(() => { setFading(false); setPrev(null); }, 450);
  }, [current, fading]);

  const goNext = useCallback(() => {
    goTo((current + 1) % slides.length);
  }, [current, goTo, slides.length]);

  const goPrev = useCallback(() => {
    goTo((current - 1 + slides.length) % slides.length);
  }, [current, goTo, slides.length]);

  // Fast continuous auto-cycle
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      goNext();
    }, INTERVAL_MS);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [goNext]);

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
      goNext();
    } else if (distance < -minSwipeDistance) {
      goPrev();
    }
  };

  return (
    <section
      className="taj-hero"
      id="home"
      aria-label={settings.hotelName || "NAMO Hotel & Travel"}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Slides */}
      <div className="taj-hero__slides">
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className={[
              'taj-hero__slide',
              idx === activeIndex ? 'taj-hero__slide--active' : '',
              idx === prev ? 'taj-hero__slide--prev' : '',
            ].join(' ')}
            aria-hidden={idx !== activeIndex}
          >
            <img
              src={slide.image}
              alt={slide.alt}
              className="taj-hero__img"
              loading={idx === 0 ? 'eager' : 'lazy'}
              draggable={false}
            />
          </div>
        ))}
      </div>

      {/* Gradient veil at bottom for readability */}
      <div className="taj-hero__veil" aria-hidden="true" />

      {/* Bottom-left property label (Taj style) */}
      <div className="taj-hero__label" aria-live="polite">
        <span className="taj-hero__label-name">{currentSlide.location}</span>
        <span className="taj-hero__label-loc">
          <i className="fa-solid fa-location-dot" />
          {currentSlide.sub}
        </span>
      </div>

      {/* Navigation dots — bottom center */}
      <nav className="taj-hero__dots" role="tablist" aria-label="Property slides">
        {slides.map((slide, idx) => (
          <button
            key={slide.id}
            className={`taj-hero__dot${idx === activeIndex ? ' taj-hero__dot--active' : ''}`}
            role="tab"
            aria-label={`View ${slide.location}`}
            aria-selected={idx === activeIndex}
            onClick={() => goTo(idx)}
          />
        ))}
      </nav>
    </section>
  );
};

export default CinematicHero;
