import React, { useState } from 'react';
import {
  Building2,
  Plus,
  Edit2,
  Trash2,
  MapPin,
  Phone,
  Mail,
  BedDouble,
  Gift,
  Image as ImageIcon,
  ArrowRight,
  ExternalLink,
  Sliders,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { IHotel } from '../types';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { HotelModal } from '../components/forms/HotelModal';
import { resolveImageUrl } from '../utils/imageUrl';

export const HotelsPage: React.FC = () => {
  const { hotels, rooms, packages, gallery, isLoading, saveHotel, deleteHotel, setSelectedHotelSlug } = useData();
  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHotel, setEditingHotel] = useState<IHotel | null>(null);

  const [deleteSlug, setDeleteSlug] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleOpenAdd = () => {
    setEditingHotel(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (hotel: IHotel) => {
    setEditingHotel(hotel);
    setIsModalOpen(true);
  };

  const handleManageProperty = (slug: string) => {
    setSelectedHotelSlug(slug);
    navigate('/rooms');
  };

  const handleConfirmDelete = async () => {
    if (!deleteSlug) return;
    setIsDeleting(true);
    await deleteHotel(deleteSlug);
    setIsDeleting(false);
    setDeleteSlug(null);
  };

  if (isLoading && hotels.length === 0) {
    return <LoadingSpinner message="Loading properties and resorts..." />;
  }

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Properties &amp; Stays Hub</h1>
          <p className="page-subtitle">
            Choose any of the 5 properties below to manage its dedicated rooms, rates, packages, and photos
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={16} /> Add New Property
        </button>
      </div>

      {hotels.length === 0 ? (
        <EmptyState
          title="No properties added yet"
          description="Create your first property stay to begin managing rooms, packages, and rates."
          icon={Building2}
          actionText="Add Property"
          onAction={handleOpenAdd}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.5rem' }}>
          {hotels.map((hotel) => {
            const propertyRooms = rooms.filter((r) => r.hotelSlug.toLowerCase() === hotel.slug.toLowerCase());
            const propertyPackages = packages.filter((p) => p.hotelSlug?.toLowerCase() === hotel.slug.toLowerCase());
            const propertyGallery = gallery.filter((g) => g.hotelSlug && g.hotelSlug.toLowerCase() === hotel.slug.toLowerCase());

            return (
              <div
                key={hotel.slug}
                className="card"
                style={{
                  padding: 0,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {/* Hero Photo Banner */}
                <div style={{ position: 'relative', height: '180px', width: '100%', backgroundColor: '#f1f5f9' }}>
                  <img
                    src={resolveImageUrl(hotel.heroImage)}
                    alt={hotel.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80';
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12px',
                      display: 'flex',
                      gap: '0.4rem',
                    }}
                  >
                    <span
                      style={{
                        backgroundColor: 'rgba(15, 23, 42, 0.85)',
                        color: '#fff',
                        padding: '3px 8px',
                        borderRadius: '4px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        backdropFilter: 'blur(4px)',
                      }}
                    >
                      {hotel.city}
                    </span>
                    {hotel.badge && (
                      <span
                        style={{
                          backgroundColor: 'var(--accent-gold)',
                          color: '#fff',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                        }}
                      >
                        {hotel.badge}
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Content */}
                <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                    {hotel.name}
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.85rem' }}>
                    <MapPin size={13} color="var(--accent-gold)" />
                    <span>{hotel.location || `${hotel.city}, Rajasthan`}</span>
                  </div>

                  <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginBottom: '1.25rem', flex: 1, lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {hotel.shortDescription || hotel.tagline}
                  </p>

                  {/* Property Quick Metrics */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: '0.5rem',
                      padding: '0.75rem',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      borderRadius: 'var(--radius-md)',
                      marginBottom: '1.25rem',
                      textAlign: 'center',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                        {propertyRooms.length}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600 }}>Rooms</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                        {propertyPackages.length}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600 }}>Packages</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                        {propertyGallery.length}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600 }}>Photos</div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={() => saveHotel({ ...hotel, hideRoomPrices: !hotel.hideRoomPrices }, true)}
                      className={`btn btn-sm ${hotel.hideRoomPrices ? 'btn-secondary' : 'btn-ghost'}`}
                      style={{
                        width: '100%',
                        fontSize: '0.75rem',
                        justifyContent: 'center',
                        color: hotel.hideRoomPrices ? 'var(--accent-gold)' : 'var(--text-secondary)',
                        border: hotel.hideRoomPrices ? '1px solid var(--accent-gold)' : '1px solid var(--border-medium)',
                      }}
                      title="Click to toggle price visibility for this property"
                    >
                      {hotel.hideRoomPrices ? '🔒 Room Rates: Tariff on Request' : '👁️ Room Rates: Visible on Website'}
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ flex: 1, justifyContent: 'center' }}
                      onClick={() => handleManageProperty(hotel.slug)}
                    >
                      <span>Manage Property</span>
                      <ArrowRight size={15} />
                    </button>

                    <button
                      type="button"
                      className="btn btn-secondary btn-icon"
                      onClick={() => handleOpenEdit(hotel)}
                      title="Edit Property Info"
                    >
                      <Edit2 size={15} />
                    </button>

                    <a
                      href={`http://localhost:5173/hotels/${hotel.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary btn-icon"
                      title="View on Website"
                    >
                      <ExternalLink size={15} />
                    </a>

                    <button
                      type="button"
                      className="btn btn-danger btn-icon"
                      onClick={() => setDeleteSlug(hotel.slug)}
                      title="Delete Property"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Hotel Add/Edit Modal */}
      <HotelModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={saveHotel}
        initialHotel={editingHotel}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteSlug}
        onClose={() => setDeleteSlug(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Property"
        message="Are you sure you want to remove this property? All associated rooms and media will also be affected."
        confirmText="Delete Property"
        isLoading={isDeleting}
      />
    </div>
  );
};
