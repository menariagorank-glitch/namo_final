import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { HOTELS_DATA } from '../data/hotels';
import { Hotel } from '../types/hotel';
import { GalleryLightbox } from '../components/GalleryLightbox';
import { GalleryCarousel } from '../components/GalleryCarousel';
import { ContactForm } from '../components/ContactForm';
import { useScrollReveal } from '../components/ScrollReveal';
import { useHotelData } from '../context/HotelDataContext';
import { resolveImageUrl } from '../utils/imageUrl';
import { api } from '../services/api';

export const HotelDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { settings } = useHotelData();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [lightboxState, setLightboxState] = useState<{ isOpen: boolean; src: string; alt: string }>({
    isOpen: false,
    src: '',
    alt: '',
  });

  useScrollReveal([loading]);

  const loadHotel = useCallback(async () => {
    if (!slug) return;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setLoading(true);
    setError(null);

    try {
      const result = await api.getHotelBySlug(slug);
      if (result.data) {
        setHotel(result.data);
      } else {
        const fallback = HOTELS_DATA.find((h) => h.slug === slug);
        if (fallback) {
          setHotel(fallback);
        } else {
          setError(`Hotel property '${slug}' not found.`);
        }
      }
    } catch {
      const fallback = HOTELS_DATA.find((h) => h.slug === slug);
      if (fallback) {
        setHotel(fallback);
      } else {
        setError(`Unable to load property '${slug}'. Please try again.`);
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadHotel();
  }, [loadHotel]);

  const openLightbox = (src: string, alt: string) => {
    setLightboxState({ isOpen: true, src, alt });
  };

  const closeLightbox = () => {
    setLightboxState({ isOpen: false, src: '', alt: '' });
  };

  // Loading state
  if (loading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '2.5rem', color: 'var(--color-gold)', marginBottom: '1.5rem' }}></i>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 400, color: 'var(--color-text)' }}>Loading Property Details...</h2>
      </div>
    );
  }

  // Error state
  if (error || !hotel) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem 1rem', textAlign: 'center' }}>
        <i className="fa-solid fa-hotel" style={{ fontSize: '3rem', color: 'var(--color-gold)', marginBottom: '1.5rem' }}></i>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontWeight: 400, marginBottom: '1rem', color: 'var(--color-text)' }}>Property Not Found</h1>
        <p style={{ maxWidth: '500px', marginBottom: '2rem', color: 'var(--color-text-muted)' }}>{error || "The requested property page does not exist."}</p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <button onClick={loadHotel} className="taj-btn taj-btn--outline">
            Retry
          </button>
          <Link to="/" className="taj-btn taj-btn--gold">
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="taj-detail-page">
      {/* HERO BANNER */}
      <section className="taj-detail-hero" aria-label={`${hotel.name} hero`}>
        <img
          src={resolveImageUrl(hotel.heroImage)}
          alt={hotel.name}
          className="taj-detail-hero__img"
          loading="eager"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            if (!target.dataset.fallback) {
              target.dataset.fallback = 'true';
              target.src = '/images/kushal-bagh-palace.jpg';
            }
          }}
        />
        <div className="taj-detail-hero__overlay"></div>
        <div className="taj-detail-hero__content container">
          <nav className="taj-breadcrumb fade-reveal" aria-label="Breadcrumb">
            <Link to="/" className="taj-breadcrumb__item">Home</Link>
            <span className="taj-breadcrumb__sep"><i className="fa-solid fa-chevron-right"></i></span>
            <Link to="/#hotels" className="taj-breadcrumb__item">Destinations</Link>
            <span className="taj-breadcrumb__sep"><i className="fa-solid fa-chevron-right"></i></span>
            <span className="taj-breadcrumb__item taj-breadcrumb__item--current">{hotel.name}</span>
          </nav>

          <div className="taj-detail-hero__titles fade-reveal">
            <p className="taj-kicker">
              <i className={hotel.propertyTypeIcon}></i> {hotel.propertyType}
            </p>
            <h1 className="taj-detail-hero__title">{hotel.name}</h1>
            <div className="taj-rule" aria-hidden="true"></div>
            <p className="taj-detail-hero__location">
              <i className="fa-solid fa-location-dot"></i> {hotel.address}
            </p>
          </div>
        </div>
      </section>

      {/* ABOUT THE HOTEL */}
      <section className="taj-section taj-about" id="about-hotel">
        <div className="container">
          <div className="taj-split">
            <div className="taj-split__content fade-reveal">
              <p className="taj-kicker">About The Property</p>
              <h2>{hotel.tagline}</h2>
              <div className="taj-rule"></div>
              
              <div className="taj-about-text">
                {hotel.fullDescription.map((pText, i) => (
                  <p key={i}>{pText}</p>
                ))}
              </div>

              <div className="taj-highlights">
                {hotel.highlights.map((hl, i) => (
                  <div key={i} className="taj-highlight">
                    <i className="fa-solid fa-check"></i>
                    <span>{hl}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="taj-split__image fade-reveal" style={{ animationDelay: '0.2s' }}>
              <div className="taj-img-frame">
                <img
                  src={resolveImageUrl(hotel.aboutImage, '/images/kushal-bagh-palace.jpg')}
                  alt={hotel.name}
                  loading="lazy"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    if (!target.dataset.fallback) {
                      target.dataset.fallback = 'true';
                      target.src = '/images/kushal-bagh-palace.jpg';
                    }
                  }}
                />
              </div>
              
              {/* Quick Info Box */}
              <div className="taj-quick-info">
                <h4>At a Glance</h4>
                <div className="taj-rule" style={{ margin: '0.8rem 0' }}></div>
                <ul className="taj-quick-list">
                  <li><i className="fa-solid fa-city"></i> <strong>City:</strong> {hotel.city}</li>
                  {hotel.landmark && (
                    <li><i className="fa-solid fa-map-pin"></i> <strong>Near:</strong> {hotel.landmark}</li>
                  )}
                  <li><i className="fa-solid fa-phone"></i> <strong>Phone:</strong> {hotel.phone}</li>
                  <li><i className="fa-solid fa-envelope"></i> <strong>Email:</strong> {hotel.email}</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* IMMERSIVE IMAGE SEPARATOR */}
      <section className="taj-detail-hero" style={{ height: '45vh', minHeight: '320px' }}>
        <img
          src={resolveImageUrl(hotel.rooms[0]?.image || (hotel.rooms[0]?.images && hotel.rooms[0].images[0]) || hotel.heroImage)}
          className="taj-detail-hero__img"
          style={{ filter: 'brightness(0.5)' }}
          loading="lazy"
          alt="Property ambiance"
        />
        <div className="taj-detail-hero__content container" style={{ textAlign: 'center' }}>
          <i className="fa-solid fa-crown" style={{ fontSize: '2.5rem', color: 'var(--color-gold)', marginBottom: '1rem' }}></i>
          <h2 style={{ fontFamily: 'var(--font-heading)', color: '#fff', fontSize: 'clamp(2rem, 4vw, 3.2rem)', fontWeight: 300, letterSpacing: '0.02em' }}>Experience Unmatched Luxury</h2>
          <div className="taj-rule taj-rule--center"></div>
        </div>
      </section>

      {/* ACCOMMODATION */}
      <section className="taj-section taj-section--light taj-premium-rooms" id="accommodation">
        <div className="container">
          <div className="taj-section-header fade-reveal">
            <p className="taj-kicker">Accommodation</p>
            <h2>Rooms &amp; Suites</h2>
            <div className="taj-rule taj-rule--center"></div>
            <p>Designed for absolute privacy, comfort, and magnificent views.</p>
          </div>

          <div className="taj-grid taj-grid--3">
            {hotel.rooms.map((room, idx) => {
              const tags = room.tags || room.amenities || [];
              const rawImg = room.image || (room.images && room.images[0]) || '/images/Home/super delux.png';
              const roomImg = resolveImageUrl(rawImg, '/images/Home/super delux.png');

              const isPriceHidden = settings?.hideRoomPrices || hotel?.hideRoomPrices || room.hidePrice || !room.price;
              const priceLabel = settings?.priceOnRequestText || 'Tariff on Request';

              return (
                <div key={room.id} className="taj-premium-card fade-reveal" style={{ animationDelay: `${idx * 0.1}s` }}>
                  <div className="taj-card__img" style={{ position: 'relative' }}>
                    <img
                      src={roomImg}
                      alt={room.name}
                      loading="lazy"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        if (!target.dataset.fallback) {
                          target.dataset.fallback = 'true';
                          target.src = '/images/Home/super delux.png';
                        }
                      }}
                    />
                    {isPriceHidden ? (
                      <div
                        style={{
                          position: 'absolute',
                          bottom: '12px',
                          right: '12px',
                          background: 'rgba(15, 23, 42, 0.88)',
                          backdropFilter: 'blur(8px)',
                          border: '1px solid rgba(212, 175, 55, 0.5)',
                          padding: '5px 12px',
                          borderRadius: '4px',
                          color: '#fff',
                          fontSize: '0.825rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                        }}
                      >
                        <i className="fa-solid fa-crown" style={{ color: 'var(--color-gold)', fontSize: '0.75rem' }}></i>
                        <strong style={{ color: 'var(--color-gold)', fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.02em' }}>
                          {priceLabel}
                        </strong>
                      </div>
                    ) : (
                      <div
                        style={{
                          position: 'absolute',
                          bottom: '12px',
                          right: '12px',
                          background: 'rgba(15, 23, 42, 0.85)',
                          backdropFilter: 'blur(8px)',
                          border: '1px solid rgba(212, 175, 55, 0.4)',
                          padding: '4px 10px',
                          borderRadius: '4px',
                          color: '#fff',
                          fontSize: '0.85rem',
                          display: 'flex',
                          alignItems: 'baseline',
                          gap: '6px',
                        }}
                      >
                        {room.originalPrice && (
                          <span style={{ textDecoration: 'line-through', opacity: 0.6, fontSize: '0.75rem' }}>
                            ₹{room.originalPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                        <strong style={{ color: 'var(--color-gold)', fontSize: '1rem', fontWeight: 600 }}>
                          ₹{room.price?.toLocaleString('en-IN')}
                        </strong>
                        <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>/ night</span>
                      </div>
                    )}
                  </div>
                  <div className="taj-premium-card__inner">
                    <h3 className="taj-card__title">{room.name}</h3>
                    <div className="taj-rule"></div>
                    <p className="taj-card__desc">{room.description}</p>
                    
                    {(room.bedType || room.size) && (
                      <div style={{ display: 'flex', gap: '12px', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.8rem' }}>
                        {room.bedType && (
                          <span><i className="fa-solid fa-bed" style={{ color: 'var(--color-gold)', marginRight: '4px' }}></i>{room.bedType}</span>
                        )}
                        {room.size && (
                          <span><i className="fa-solid fa-maximize" style={{ color: 'var(--color-gold)', marginRight: '4px' }}></i>{room.size}</span>
                        )}
                      </div>
                    )}

                    <div className="taj-card__amenities">
                      {tags.map((tag, tIdx) => (
                        <span key={tIdx} className="taj-room-tag">{tag}</span>
                      ))}
                    </div>
                    
                    <a href="#hotel-contact" className="taj-btn taj-btn--outline" style={{ width: '100%', marginTop: '1.5rem', textAlign: 'center' }}>
                      Enquire Now
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* AMENITIES */}
      <section className="taj-section taj-section--light" id="amenities">
        <div className="container">
          <div className="taj-section-header fade-reveal">
            <p className="taj-kicker">Facilities</p>
            <h2>Property Amenities</h2>
            <div className="taj-rule taj-rule--center"></div>
          </div>

          <div className="taj-amenities-grid fade-reveal">
            {hotel.amenities.map((am, idx) => (
              <div key={idx} className="taj-amenity-item">
                <i className={am.icon}></i>
                <h4>{am.title}</h4>
                <p>{am.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      {hotel.gallery && hotel.gallery.length > 0 && (
        <section className="taj-section taj-section--light" id="hotel-gallery">
          <div className="container">
            <div className="taj-section-header fade-reveal">
              <p className="taj-kicker">Gallery</p>
              <h2>Images &amp; Gallery</h2>
              <div className="taj-rule taj-rule--center"></div>
            </div>
            <div className="fade-reveal">
              <GalleryCarousel
                images={hotel.gallery.map(g => ({ url: resolveImageUrl(g.url), alt: g.alt }))}
                onImageClick={openLightbox}
              />
            </div>
          </div>
        </section>
      )}

      {/* LOCATION & CONTACT */}
      <section className="taj-section taj-section--light" id="hotel-contact">
        <div className="container">
          <div className="taj-split">
            <div className="taj-split__content fade-reveal">
              <p className="taj-kicker">Get In Touch</p>
              <h2>Location &amp; Contact</h2>
              <div className="taj-rule"></div>
              
              <div className="taj-contact-info" style={{ marginTop: '2rem' }}>
                <p style={{ fontSize: '1.1rem', marginBottom: '2rem' }}>{hotel.address}</p>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                  <a href={`tel:${hotel.phone.replace(/\s+/g, '')}`} className="taj-contact-link">
                    <i className="fa-solid fa-phone"></i> {hotel.phone}
                  </a>
                  <a href={`mailto:${hotel.email}`} className="taj-contact-link">
                    <i className="fa-solid fa-envelope"></i> {hotel.email}
                  </a>
                </div>

                <div className="taj-map-container">
                  <iframe
                    src={hotel.mapEmbedUrl}
                    title={`${hotel.name} Map`}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>
                </div>
              </div>
            </div>

            <div className="taj-split__form fade-reveal" style={{ animationDelay: '0.2s' }}>
              <div className="taj-contact-card">
                <h3>Send Property Enquiry</h3>
                <div className="taj-rule" style={{ margin: '1rem 0 2rem 0' }}></div>
                <ContactForm defaultProperty={`${hotel.name}, ${hotel.city}`} isHotelForm={true} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      <GalleryLightbox
        isOpen={lightboxState.isOpen}
        imageSrc={lightboxState.src}
        imageAlt={lightboxState.alt}
        onClose={closeLightbox}
      />
    </main>
  );
};
