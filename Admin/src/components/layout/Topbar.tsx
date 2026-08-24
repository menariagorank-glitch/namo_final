import React, { useState, useRef, useEffect } from 'react';
import { Menu, RefreshCw, Database, Globe, Sliders, Building2, ChevronDown, Check, ExternalLink } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useData } from '../../context/DataContext';

interface TopbarProps {
  onToggleSidebar: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onToggleSidebar }) => {
  const { refreshAll, isLoading, hotels, selectedHotelSlug, setSelectedHotelSlug, activeHotel } = useData();
  const location = useLocation();
  const [isPropertyMenuOpen, setIsPropertyMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsPropertyMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'Executive Dashboard';
      case '/hotels':
        return 'Properties Hub & Stays';
      case '/rooms':
        return activeHotel ? `Rooms & Rates — ${activeHotel.name}` : 'Rooms Inventory Management';
      case '/packages':
        return activeHotel ? `Packages & Offers — ${activeHotel.name}` : 'Packages & Special Offers';
      case '/gallery':
        return activeHotel ? `Photo Gallery — ${activeHotel.name}` : 'Media & Gallery Library';
      case '/enquiries':
        return 'Guest Booking Inquiries';
      case '/homepage':
        return 'Website Homepage & Hero';
      case '/hotel-settings':
        return 'Hotel Brand Settings & Contacts';
      case '/settings':
        return 'System & API Settings';
      default:
        return 'Namo Admin Portal';
    }
  };

  const getPublicWebsiteUrl = () => {
    if (activeHotel) {
      return `http://localhost:5173/hotels/${activeHotel.slug}`;
    }
    return 'http://localhost:5173';
  };

  return (
    <header className="admin-topbar">
      {/* Left: Menu toggle & Page Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
        <button
          className="btn btn-ghost btn-icon"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
          style={{ flexShrink: 0 }}
        >
          <Menu size={20} />
        </button>

        <div style={{ minWidth: 0 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {getPageTitle()}
          </h2>
          <div className="hide-mobile" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            {activeHotel ? `Managing ${activeHotel.city} Location` : 'All 5 Luxury Properties'}
          </div>
        </div>
      </div>

      {/* Center/Right: Property Selector & Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
        {/* Prominent Property Switcher */}
        <div style={{ position: 'relative' }} ref={dropdownRef}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setIsPropertyMenuOpen(!isPropertyMenuOpen)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.4rem 0.65rem',
              borderRadius: 'var(--radius-full)',
              border: activeHotel ? '1px solid var(--accent-gold)' : '1px solid var(--border-medium)',
              backgroundColor: activeHotel ? 'var(--accent-gold-subtle)' : '#ffffff',
              color: activeHotel ? 'var(--accent-gold-light)' : 'var(--text-primary)',
              fontWeight: 600,
              fontSize: '0.8rem',
            }}
            aria-label="Select property"
          >
            <Building2 size={14} color="var(--accent-gold)" />
            <span style={{ maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {activeHotel ? activeHotel.name : 'Properties'}
            </span>
            <ChevronDown size={13} />
          </button>

          {/* Property Dropdown Menu */}
          {isPropertyMenuOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                right: 0,
                width: 'min(310px, calc(100vw - 1.5rem))',
                maxHeight: '80vh',
                overflowY: 'auto',
                backgroundColor: '#ffffff',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-subtle)',
                boxShadow: '0 12px 28px -4px rgba(0, 0, 0, 0.12), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                zIndex: 100,
                padding: '0.5rem',
                animation: 'fadeIn 0.15s ease-out',
              }}
            >
              <div
                style={{
                  padding: '0.4rem 0.75rem 0.3rem',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                  letterSpacing: '0.05em',
                }}
              >
                Select Property To Manage:
              </div>

              {/* All Properties Option */}
              <button
                type="button"
                onClick={() => {
                  setSelectedHotelSlug('all');
                  setIsPropertyMenuOpen(false);
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.6rem 0.75rem',
                  borderRadius: 'var(--radius-md)',
                  border: 'none',
                  backgroundColor: selectedHotelSlug === 'all' ? 'var(--bg-surface-elevated)' : 'transparent',
                  color: 'var(--text-primary)',
                  fontWeight: selectedHotelSlug === 'all' ? 700 : 500,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <Building2 size={16} color="var(--text-muted)" />
                  <span>All Properties (Global)</span>
                </div>
                {selectedHotelSlug === 'all' && <Check size={16} color="var(--accent-gold)" />}
              </button>

              <div style={{ height: '1px', backgroundColor: 'var(--border-subtle)', margin: '0.35rem 0' }} />

              {/* Individual 5 Properties */}
              {hotels.map((hotel) => {
                const isSelected = selectedHotelSlug.toLowerCase() === hotel.slug.toLowerCase();
                return (
                  <button
                    key={hotel.slug}
                    type="button"
                    onClick={() => {
                      setSelectedHotelSlug(hotel.slug);
                      setIsPropertyMenuOpen(false);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.6rem 0.75rem',
                      borderRadius: 'var(--radius-md)',
                      border: 'none',
                      backgroundColor: isSelected ? 'var(--accent-gold-subtle)' : 'transparent',
                      color: isSelected ? 'var(--accent-gold)' : 'var(--text-primary)',
                      fontWeight: isSelected ? 700 : 500,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      textAlign: 'left',
                      marginBottom: '2px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
                      <span style={{ fontSize: '1rem' }}>
                        {hotel.slug.includes('palace') ? '👑' : hotel.slug.includes('hill') ? '🌄' : hotel.slug.includes('desert') ? '⛺' : hotel.slug.includes('adventure') ? '🐆' : '🛕'}
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.85rem' }}>
                          {hotel.name}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          {hotel.city} • {hotel.propertyType}
                        </div>
                      </div>
                    </div>
                    {isSelected && <Check size={16} color="var(--accent-gold)" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Backend Indicator */}
        <Link
          to="/settings"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            padding: '0.35rem 0.55rem',
            borderRadius: '999px',
            fontSize: '0.75rem',
            fontWeight: 600,
            backgroundColor: 'var(--color-success-bg)',
            color: 'var(--color-success)',
            border: '1px solid rgba(5, 150, 105, 0.25)',
          }}
          title="Backend API Connected"
        >
          <Database size={13} />
          <span className="hide-mobile">Live API</span>
        </Link>

        {/* Refresh button */}
        <button
          className="btn btn-secondary btn-icon"
          onClick={() => refreshAll()}
          disabled={isLoading}
          title="Refresh Data"
          aria-label="Refresh data"
          style={{ width: '32px', height: '32px' }}
        >
          <RefreshCw size={14} className={isLoading ? 'spinner' : ''} />
        </button>

        {/* View on Public Website Button */}
        <a
          href={getPublicWebsiteUrl()}
          target="_blank"
          rel="noreferrer"
          className="btn btn-secondary btn-sm"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.55rem', color: 'var(--text-secondary)' }}
          title="Open page on public website"
          aria-label="View public website"
        >
          <ExternalLink size={14} />
          <span className="hide-mobile" style={{ fontSize: '0.8rem' }}>View</span>
        </a>
      </div>
    </header>
  );
};
