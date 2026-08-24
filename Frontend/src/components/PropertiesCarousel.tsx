import React, { useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { HOTELS_DATA } from '../data/hotels';
import { useHotelData } from '../context/HotelDataContext';
import { Hotel } from '../types/hotel';
import { resolveImageUrl } from '../utils/imageUrl';

const getImage = (hotel: Hotel) =>
  resolveImageUrl(hotel.slug === 'pushkar-dhani' ? hotel.aboutImage : hotel.heroImage);

export const PropertiesCarousel: React.FC = () => {
  const { hotels: dynamicHotels } = useHotelData();
  const hotels = dynamicHotels && dynamicHotels.length > 0 ? dynamicHotels : HOTELS_DATA;

  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [animating, setAnimating] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const total = hotels.length;

  const safeActive = active < total ? active : 0;

  const navigate = useCallback((dir: 'next' | 'prev') => {
    if (animating || total === 0) return;
    setDirection(dir);
    setAnimating(true);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setActive(prev =>
        dir === 'next' ? (prev + 1) % total : (prev - 1 + total) % total
      );
      setAnimating(false);
    }, 420);
  }, [animating, total]);

  const goTo = useCallback((index: number) => {
    if (index === safeActive || animating || index >= total) return;
    setDirection(index > safeActive ? 'next' : 'prev');
    setAnimating(true);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setActive(index);
      setAnimating(false);
    }, 420);
  }, [safeActive, animating, total]);

  if (total === 0) return null;

  const hotel = hotels[safeActive] || hotels[0];
  const prevIdx = (safeActive - 1 + total) % total;
  const nextIdx = (safeActive + 1) % total;
  const prevHotel = hotels[prevIdx] || hotel;
  const nextHotel = hotels[nextIdx] || hotel;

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
      navigate('next');
    } else if (distance < -minSwipeDistance) {
      navigate('prev');
    }
  };

  return (
    <section
      className="prop-carousel"
      id="hotels"
      aria-labelledby="prop-carousel-heading"
    >
      {/* Section header */}
      <div className="prop-carousel__header">
        <p className="prop-carousel__kicker">Our Properties</p>
        <h2 id="prop-carousel-heading">Extraordinary Destinations</h2>
        <div className="prop-carousel__rule" aria-hidden="true" />
        <p className="prop-carousel__sub">
          Five exceptional stays across the royal heartland of Rajasthan,
          each curated to immerse you in a different world.
        </p>
      </div>

      {/* Carousel stage */}
      <div
        className="prop-carousel__stage"
        aria-label="Property carousel"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Prev arrow */}
        <button
          className="prop-carousel__arrow prop-carousel__arrow--prev"
          onClick={() => navigate('prev')}
          aria-label="Previous property"
          id="prop-carousel-prev"
        >
          <i className="fa-solid fa-chevron-left" />
        </button>

        {/* Cards layout: prev | main | next */}
        <div className="prop-carousel__track">
          {/* Prev card */}
          <button
            className="prop-carousel__side-card prop-carousel__side-card--prev"
            onClick={() => navigate('prev')}
            aria-label={`View ${prevHotel.name}`}
          >
            <img src={getImage(prevHotel)} alt={prevHotel.name} draggable={false} />
            <div className="prop-carousel__side-overlay">
              <span>{prevHotel.name}</span>
            </div>
          </button>

          {/* Main card */}
          <div
            className={`prop-carousel__main${animating ? ` prop-carousel__main--${direction}` : ''}`}
          >
            <div className="prop-carousel__main-img-wrap">
              <img
                src={getImage(hotel)}
                alt={hotel.name}
                className="prop-carousel__main-img"
                draggable={false}
              />
            </div>
            <div className="prop-carousel__main-info">
              <p className="prop-carousel__type">{hotel.badge || hotel.propertyType}</p>
              <h3>{hotel.name}</h3>
              <p className="prop-carousel__location">
                <i className="fa-solid fa-location-dot" /> {hotel.location}
              </p>
              <p className="prop-carousel__desc">{hotel.shortDescription}</p>
              <Link
                to={`/hotels/${hotel.slug}`}
                className="prop-carousel__link"
              >
                More <i className="fa-solid fa-arrow-right" />
              </Link>
            </div>
          </div>

          {/* Next card */}
          <button
            className="prop-carousel__side-card prop-carousel__side-card--next"
            onClick={() => navigate('next')}
            aria-label={`View ${nextHotel.name}`}
          >
            <img src={getImage(nextHotel)} alt={nextHotel.name} draggable={false} />
            <div className="prop-carousel__side-overlay">
              <span>{nextHotel.name}</span>
            </div>
          </button>
        </div>

        {/* Next arrow */}
        <button
          className="prop-carousel__arrow prop-carousel__arrow--next"
          onClick={() => navigate('next')}
          aria-label="Next property"
          id="prop-carousel-next"
        >
          <i className="fa-solid fa-chevron-right" />
        </button>
      </div>

      {/* Dot navigation */}
      <div className="prop-carousel__dots" role="tablist" aria-label="Select property">
        {hotels.map((h, idx) => (
          <button
            key={h.slug}
            className={`prop-carousel__dot${idx === safeActive ? ' prop-carousel__dot--active' : ''}`}
            role="tab"
            aria-label={h.name}
            aria-selected={idx === safeActive}
            onClick={() => goTo(idx)}
            id={`prop-dot-${idx}`}
          />
        ))}
      </div>
    </section>
  );
};

export default PropertiesCarousel;
