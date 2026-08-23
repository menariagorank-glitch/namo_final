import React, { useEffect, useRef, useState, useMemo } from 'react';
import { CinematicHero } from '../components/CinematicHero';
import { PropertiesCarousel } from '../components/PropertiesCarousel';
import { HotelGlobe } from '../components/HotelGlobe';
import { ContactForm } from '../components/ContactForm';
import { GalleryLightbox } from '../components/GalleryLightbox';
import { GalleryCarousel } from '../components/GalleryCarousel';
import { useHotelData } from '../context/HotelDataContext';
import { resolveImageUrl } from '../utils/imageUrl';
import {
  EXPERIENCES_DATA,
  DESTINATIONS_DATA,
  DEFAULT_HOMEPAGE,
  DEFAULT_SETTINGS,
} from '../data/hotels';

type LenisWindow = Window & { __lenis?: { scrollTo: (target: string | HTMLElement | number, options?: object) => void } };

const DEFAULT_GALLERY_IMAGES = [
  { url: '/images/home-gallery/gallery-1.png', alt: 'The Kushal Bagh Palace — Royal Suite & Bedroom' },
  { url: '/images/home-gallery/gallery-2.png', alt: 'Heritage Courtyard & Manicured Garden Lawns' },
  { url: '/images/home-gallery/gallery-3.png', alt: 'Sparkling Luxury Swimming Pool & Sun Loungers' },
  { url: '/images/home-gallery/gallery-4.png', alt: 'Royal Palace Architecture & Fine Dining' },
  { url: '/images/home-gallery/gallery-5.png', alt: 'Namo Desert Camp — Starlit Dune Experience' },
  { url: '/images/home-gallery/gallery-6.png', alt: 'Jawai Wilderness Camp & Granite Safari Views' },
  { url: '/images/home-gallery/gallery-7.png', alt: 'Royal Wedding Lawns & Celebration Grandeur' },
];

const scrollToId = (id: string) => {
  const element = document.getElementById(id);
  if (!element) return;
  const lenis = (window as LenisWindow).__lenis;
  if (lenis) lenis.scrollTo(element, { offset: -70 });
  else element.scrollIntoView({ behavior: 'smooth' });
};

export const HomePage: React.FC = () => {
  const { homepage: dynamicHomepage, settings: dynamicSettings, hotels, loading, error, refreshData } = useHotelData();
  const homepage = dynamicHomepage || DEFAULT_HOMEPAGE;
  const settings = dynamicSettings || DEFAULT_SETTINGS;

  const [lightbox, setLightbox] = useState({ isOpen: false, src: '', alt: '' });
  const [activeExperience, setActiveExperience] = useState(0);
  const revealRef = useRef<HTMLElement>(null);

  const experiences = homepage.experiences && homepage.experiences.length > 0 ? homepage.experiences : EXPERIENCES_DATA;
  const destinations = homepage.destinations && homepage.destinations.length > 0 ? homepage.destinations : DESTINATIONS_DATA;
  const featuredExperience = experiences[activeExperience] || experiences[0];

  const portfolioStats = useMemo(() => {
    if (homepage.portfolioStats && homepage.portfolioStats.length > 0) {
      return homepage.portfolioStats;
    }
    return [
      { value: `${hotels.length || 5}+`, label: 'Properties' },
      { value: '10k+', label: 'Happy Guests' },
      { value: '15+', label: 'Years Excellence' },
      { value: '5★', label: 'Premium Service' },
    ];
  }, [homepage.portfolioStats, hotels.length]);

  // Simple IntersectionObserver for fade-in reveals
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.12 }
    );
    const targets = document.querySelectorAll('.fade-reveal');
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, [loading]);

  // Loading State
  if (loading && !homepage) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '2.5rem', color: 'var(--color-gold)', marginBottom: '1.5rem' }}></i>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 400, color: 'var(--color-text)' }}>Welcome to {settings.hotelName}...</h2>
      </div>
    );
  }

  // Critical Error State (only if completely no data available)
  if (error && !homepage) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem 1rem', textAlign: 'center' }}>
        <i className="fa-solid fa-triangle-exclamation" style={{ fontSize: '3rem', color: 'var(--color-gold)', marginBottom: '1.5rem' }}></i>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontWeight: 400, marginBottom: '1rem', color: 'var(--color-text)' }}>Unable to Load Content</h1>
        <p style={{ maxWidth: '500px', marginBottom: '2rem', color: 'var(--color-text-muted)' }}>{error}</p>
        <button onClick={() => refreshData()} className="taj-btn taj-btn--outline">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <main ref={revealRef} className="taj-site">
      {/* ── HERO: Full-bleed image carousel ── */}
      <CinematicHero />

      {/* ── PROPERTIES CAROUSEL ── */}
      <PropertiesCarousel />

      {/* ── INTERACTIVE GLOBE ── */}
      <HotelGlobe />

      {/* ── ABOUT ── */}
      <section className="taj-section taj-about" id="about" aria-labelledby="about-heading">
        <div className="container">
          <div className="taj-split">
            <div className="taj-split__copy fade-reveal">
              <p className="taj-kicker">{homepage.aboutKicker || 'About NAMO'}</p>
              <h2 id="about-heading">{homepage.aboutHeading || 'A Legacy of Royal Hospitality in Rajasthan'}</h2>
              <div className="taj-rule" aria-hidden="true" />
              {homepage.aboutText && homepage.aboutText.length > 0 ? (
                homepage.aboutText.map((paragraph, pIdx) => <p key={pIdx}>{paragraph}</p>)
              ) : (
                <p>
                  NAMO Hotel &amp; Travel is a distinguished multi-property hospitality group rooted in
                  the timeless grandeur of Rajasthan. From Udaipur palaces to Jaisalmer dunes and
                  Jawai wilderness, we curate stays that connect guests with the soul of India's royal heartland.
                </p>
              )}
              <div className="taj-stats fade-reveal fade-reveal--delay-1">
                {portfolioStats.map((stat) => (
                  <div key={stat.label} className="taj-stat">
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <figure className="taj-split__media fade-reveal fade-reveal--delay-1">
              <img
                src={resolveImageUrl(
                  homepage.aboutImage,
                  'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=900&q=80'
                )}
                alt="Palace corridor with royal arches"
              />
            </figure>
          </div>
        </div>
      </section>

      {/* ── EXPERIENCES ── */}
      <section className="taj-section taj-experiences" id="experiences" aria-labelledby="experiences-heading">
        <div className="container">
          <div className="taj-section-header fade-reveal">
            <p className="taj-kicker">Experiences</p>
            <h2 id="experiences-heading">Crafted to Be Remembered</h2>
            <div className="taj-rule taj-rule--center" aria-hidden="true" />
          </div>

          <div className="taj-exp-stage">
            {/* Tab selectors */}
            <div className="taj-exp-tabs fade-reveal">
              {experiences.map((exp, idx) => (
                <button
                  key={exp.id}
                  className={`taj-exp-tab${idx === activeExperience ? ' taj-exp-tab--active' : ''}`}
                  onClick={() => setActiveExperience(idx)}
                  aria-label={exp.title}
                  id={`exp-tab-${idx}`}
                >
                  <i className={exp.icon} />
                  <span>{exp.category}</span>
                </button>
              ))}
            </div>

            <div className="taj-exp-content fade-reveal fade-reveal--delay-1">
              <figure className="taj-exp-media">
                <img
                  key={featuredExperience.id}
                  src={featuredExperience.image}
                  alt={featuredExperience.title}
                />
              </figure>
              <div className="taj-exp-copy">
                <p className="taj-kicker">{featuredExperience.category}</p>
                <h3>{featuredExperience.title}</h3>
                <div className="taj-rule" aria-hidden="true" />
                <p>{featuredExperience.description}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── DESTINATIONS ── */}
      <section className="taj-section taj-destinations" aria-labelledby="destinations-heading">
        <div className="container">
          <div className="taj-section-header fade-reveal">
            <p className="taj-kicker">Destination Path</p>
            <h2 id="destinations-heading">Explore Royal Rajasthan</h2>
            <div className="taj-rule taj-rule--center" aria-hidden="true" />
            <p>From lake city romance to desert horizons — every NAMO stay becomes part of one journey.</p>
          </div>
          <div className="taj-dest-grid fade-reveal">
            {destinations.map((destination) => (
              <article key={destination.id} className="taj-dest-card">
                <figure className="taj-dest-card__media">
                  <img src={destination.image} alt={destination.name} loading="lazy" />
                </figure>
                <div className="taj-dest-card__body">
                  <h3>{destination.name}</h3>
                  <p>{destination.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── GALLERY ── */}
      <section className="taj-section taj-gallery" id="gallery" aria-labelledby="gallery-heading">
        <div className="container">
          <div className="taj-section-header fade-reveal">
            <p className="taj-kicker">Gallery</p>
            <h2 id="gallery-heading">Images &amp; Gallery</h2>
            <div className="taj-rule taj-rule--center" aria-hidden="true" />
            <p>Palaces, pools, dunes, safaris and the warmth of Rajasthani hospitality.</p>
          </div>
          <div className="fade-reveal">
            <GalleryCarousel
              images={DEFAULT_GALLERY_IMAGES}
              onImageClick={(src, alt) => setLightbox({ isOpen: true, src, alt })}
            />
          </div>
        </div>
      </section>

      {/* ── EVENTS ── */}
      <section className="taj-section taj-events" id="events" aria-labelledby="events-heading">
        <div className="container">
          <div className="taj-split">
            <div className="taj-split__copy fade-reveal">
              <p className="taj-kicker">Events &amp; Conferences</p>
              <h2 id="events-heading">Celebrate Life's Greatest Moments With Royal Grandeur</h2>
              <div className="taj-rule" aria-hidden="true" />
              <p>
                Our properties offer unforgettable backdrops for destination weddings, corporate
                meetings, family functions, conferences and private celebrations.
              </p>
              <div className="taj-event-tags fade-reveal fade-reveal--delay-1">
                {['Destination Weddings', 'Corporate Meetings', 'Family Functions', 'Private Celebrations'].map((label) => (
                  <span key={label} className="taj-tag">{label}</span>
                ))}
              </div>
              <button
                className="taj-btn taj-btn--gold"
                onClick={() => scrollToId('contact')}
                style={{ marginTop: '2rem' }}
              >
                Enquire Now
              </button>
            </div>
            <figure className="taj-split__media fade-reveal fade-reveal--delay-1">
              <img
                src="/images/wedding.png"
                alt="Royal wedding celebration"
              />
            </figure>
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section className="taj-section taj-contact" id="contact" aria-labelledby="contact-heading">
        <div className="container">
          <div className="taj-split">
            <div className="taj-split__copy fade-reveal">
              <p className="taj-kicker">Get In Touch</p>
              <h2 id="contact-heading">Your Rajasthan Story Begins Here</h2>
              <div className="taj-rule" aria-hidden="true" />
              <p>
                Reach our reservations team for stays, events, destination weddings
                and custom Rajasthan travel experiences.
              </p>
              <div className="taj-contact-pods fade-reveal fade-reveal--delay-1">
                <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="taj-contact-pod">
                  <i className="fa-solid fa-phone" />
                  <span>{settings.phone}</span>
                </a>
                <a href={`mailto:${settings.email}`} className="taj-contact-pod">
                  <i className="fa-solid fa-envelope" />
                  <span>{settings.email}</span>
                </a>
                <div className="taj-contact-pod">
                  <i className="fa-solid fa-location-dot" />
                  <span>{settings.address}</span>
                </div>
              </div>
            </div>
            <div className="taj-contact-form fade-reveal fade-reveal--delay-1">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      <GalleryLightbox
        isOpen={lightbox.isOpen}
        imageSrc={lightbox.src}
        imageAlt={lightbox.alt}
        onClose={() => setLightbox({ isOpen: false, src: '', alt: '' })}
      />
    </main>
  );
};

export default HomePage;
