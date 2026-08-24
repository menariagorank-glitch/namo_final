import React, { useState } from 'react';
import {
  BedDouble,
  Gift,
  Image as ImageIcon,
  Building2,
  MessageSquareQuote,
  Plus,
  ArrowRight,
  Sparkles,
  MapPin,
  ExternalLink,
  Crown,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { RoomModal } from '../components/forms/RoomModal';
import { PackageModal } from '../components/forms/PackageModal';
import { GalleryModal } from '../components/forms/GalleryModal';
import { resolveImageUrl } from '../utils/imageUrl';

export const DashboardPage: React.FC = () => {
  const {
    rooms,
    packages,
    gallery,
    hotels,
    enquiries,
    isLoading,
    saveRoom,
    savePackage,
    saveGalleryItem,
    setSelectedHotelSlug,
  } = useData();

  const navigate = useNavigate();
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [isPkgModalOpen, setIsPkgModalOpen] = useState(false);
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);

  if (isLoading && rooms.length === 0) {
    return <LoadingSpinner message="Loading Namo Hotel dashboard..." />;
  }

  const activePackages = packages.filter((p) => p.status === 'active').length;
  const availableRooms = rooms.filter((r) => r.status === 'available').length;
  const pendingEnquiries = enquiries.filter((e) => e.status === 'new').length;

  const handleSelectAndNavigate = (slug: string, targetPath = '/rooms') => {
    setSelectedHotelSlug(slug);
    navigate(targetPath);
  };

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Executive Dashboard</h1>
          <p className="page-subtitle">
            Welcome to Namo Hotel & Travel. Select any property below to update rooms, prices, packages, and gallery
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button className="btn btn-primary btn-sm" onClick={() => setIsRoomModalOpen(true)}>
            <Plus size={15} /> Add New Room
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => setIsPkgModalOpen(true)}>
            <Plus size={15} /> New Package
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => setIsGalleryModalOpen(true)}>
            <Plus size={15} /> Add Media
          </button>
        </div>
      </div>

      {/* Primary Metrics */}
      <div className="stat-grid">
        <StatCard
          label="Total Properties"
          value={hotels.length}
          description="Palaces, Hill Resorts & Desert Camps"
          icon={Building2}
          trend={{ value: '5 active stays', isPositive: true }}
        />
        <StatCard
          label="Rooms Inventory"
          value={rooms.length}
          description={`${availableRooms} available for booking`}
          icon={BedDouble}
        />
        <StatCard
          label="Active Packages"
          value={activePackages}
          description={`${packages.length} curated total offers`}
          icon={Gift}
        />
        <StatCard
          label="Media Assets"
          value={gallery.length}
          description="High-res photos across categories"
          icon={ImageIcon}
        />
        <StatCard
          label="Customer Inquiries"
          value={enquiries.length}
          description={`${pendingEnquiries} pending review`}
          icon={MessageSquareQuote}
          trend={pendingEnquiries > 0 ? { value: `${pendingEnquiries} new leads`, isPositive: true } : undefined}
        />
      </div>

      {/* Property Workspaces Selection Hub */}
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Choose Property To Manage
            </h2>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
              Each property contains only its own rooms, packages, and gallery with zero mixing
            </p>
          </div>
          <Link to="/hotels" className="btn btn-ghost btn-sm" style={{ color: 'var(--accent-gold)' }}>
            View Properties Hub <ArrowRight size={14} />
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '1.25rem' }}>
          {hotels.map((hotel) => {
            const hRooms = rooms.filter((r) => r.hotelSlug.toLowerCase() === hotel.slug.toLowerCase());
            const hPackages = packages.filter((p) => p.hotelSlug?.toLowerCase() === hotel.slug.toLowerCase());

            return (
              <div
                key={hotel.slug}
                className="card"
                style={{
                  padding: 0,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: 'pointer',
                  border: '1px solid var(--border-subtle)',
                  transition: 'all 0.2s ease',
                }}
                onClick={() => handleSelectAndNavigate(hotel.slug)}
              >
                <div style={{ position: 'relative', height: '140px', width: '100%', backgroundColor: '#f1f5f9' }}>
                  <img
                    src={resolveImageUrl(hotel.heroImage)}
                    alt={hotel.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80';
                    }}
                  />
                  <div style={{ position: 'absolute', top: '8px', left: '8px' }}>
                    <span
                      style={{
                        backgroundColor: 'rgba(15, 23, 42, 0.85)',
                        color: '#fff',
                        padding: '2px 7px',
                        borderRadius: '4px',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                      }}
                    >
                      {hotel.city}
                    </span>
                  </div>
                </div>

                <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.2rem' }}>
                    {hotel.name}
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.85rem' }}>
                    <MapPin size={12} color="var(--accent-gold)" /> {hotel.location || hotel.city}
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                    <span><strong>{hRooms.length}</strong> Rooms</span>
                    <span>•</span>
                    <span><strong>{hPackages.length}</strong> Packages</span>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ flex: 1, justifyContent: 'center' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectAndNavigate(hotel.slug, '/rooms');
                      }}
                    >
                      Manage Rooms <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Grid: Recent Inquiries & Website Shortcuts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.5rem' }}>
        {/* Recent Inquiries */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Recent Guest Inquiries</h3>
              <p className="card-subtitle">Booking leads submitted from website</p>
            </div>
            <Link to="/enquiries" className="btn btn-ghost btn-sm" style={{ color: 'var(--accent-gold)' }}>
              All Inquiries ({enquiries.length}) <ArrowRight size={14} />
            </Link>
          </div>

          {enquiries.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              No inquiries received yet. They will appear here when website visitors submit booking forms.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {enquiries.slice(0, 4).map((enq) => (
                <div
                  key={enq.id}
                  style={{
                    padding: '0.75rem',
                    backgroundColor: 'var(--bg-surface-elevated)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                      {enq.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {enq.hotel || enq.destination || 'General Inquiry'} • {enq.guests || 2} Guests
                    </div>
                  </div>
                  <Badge status={enq.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Website Content Quick Access */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Website Content & Brand</h3>
              <p className="card-subtitle">Manage homepage hero, global WhatsApp and contact numbers</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Link
              to="/homepage"
              style={{
                padding: '0.85rem 1rem',
                backgroundColor: 'var(--bg-surface-elevated)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: 'var(--text-primary)',
                fontWeight: 600,
                fontSize: '0.875rem',
              }}
            >
              <span>🌐 Edit Homepage Hero Banner &amp; Stories</span>
              <ArrowRight size={15} color="var(--accent-gold)" />
            </Link>

            <Link
              to="/hotel-settings"
              style={{
                padding: '0.85rem 1rem',
                backgroundColor: 'var(--bg-surface-elevated)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: 'var(--text-primary)',
                fontWeight: 600,
                fontSize: '0.875rem',
              }}
            >
              <span>⚙️ Update Global WhatsApp &amp; Phone Numbers</span>
              <ArrowRight size={15} color="var(--accent-gold)" />
            </Link>

            <a
              href="http://localhost:5173"
              target="_blank"
              rel="noreferrer"
              style={{
                padding: '0.85rem 1rem',
                backgroundColor: 'var(--accent-gold-subtle)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: 'var(--accent-gold-light)',
                fontWeight: 700,
                fontSize: '0.875rem',
                border: '1px solid rgba(217, 119, 6, 0.2)',
              }}
            >
              <span>🚀 Open Live Public Website in New Tab</span>
              <ExternalLink size={15} />
            </a>
          </div>
        </div>
      </div>

      {/* Modals */}
      <RoomModal
        isOpen={isRoomModalOpen}
        onClose={() => setIsRoomModalOpen(false)}
        onSave={saveRoom}
      />
      <PackageModal
        isOpen={isPkgModalOpen}
        onClose={() => setIsPkgModalOpen(false)}
        onSave={savePackage}
      />
      <GalleryModal
        isOpen={isGalleryModalOpen}
        onClose={() => setIsGalleryModalOpen(false)}
        onSave={saveGalleryItem}
      />
    </div>
  );
};
