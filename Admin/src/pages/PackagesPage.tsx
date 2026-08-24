import React, { useState, useMemo } from 'react';
import {
  Gift,
  Plus,
  Search,
  Edit2,
  Trash2,
  Clock,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { IPackage } from '../types';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { PackageModal } from '../components/forms/PackageModal';
import { resolveImageUrl } from '../utils/imageUrl';

export const PackagesPage: React.FC = () => {
  const {
    packages,
    hotels,
    isLoading,
    savePackage,
    deletePackage,
    selectedHotelSlug,
    setSelectedHotelSlug,
    activeHotel,
  } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<IPackage | null>(null);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredPackages = useMemo(() => {
    return packages.filter((p) => {
      const matchesSearch =
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = selectedStatus === 'all' || p.status === selectedStatus;
      const matchesHotel =
        selectedHotelSlug === 'all' ||
        (p.hotelSlug && p.hotelSlug.toLowerCase() === selectedHotelSlug.toLowerCase());

      return matchesSearch && matchesStatus && matchesHotel;
    });
  }, [packages, searchQuery, selectedStatus, selectedHotelSlug]);

  const handleOpenAdd = () => {
    setEditingPackage(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (pkg: IPackage) => {
    setEditingPackage(pkg);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    await deletePackage(deleteId);
    setIsDeleting(false);
    setDeleteId(null);
  };

  const getHotelName = (slug?: string) => {
    if (!slug) return 'Global Offer';
    const found = hotels.find((h) => h.slug.toLowerCase() === slug.toLowerCase());
    return found ? found.name : slug;
  };

  if (isLoading && packages.length === 0) {
    return <LoadingSpinner message="Loading special packages and offers..." />;
  }

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {activeHotel ? `Tour Packages & Offers — ${activeHotel.name}` : 'Tour Packages & Special Offers'}
          </h1>
          <p className="page-subtitle">
            {activeHotel
              ? `Manage special retreats, safari experiences, and holiday deals for ${activeHotel.city}`
              : 'Select a property below to view and update its specific packages'}
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={16} /> Create Package {activeHotel ? `for ${activeHotel.city}` : ''}
        </button>
      </div>

      {/* Property Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '0.4rem',
          marginBottom: '1.25rem',
          overflowX: 'auto',
          paddingBottom: '0.35rem',
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none',
        }}
      >
        <button
          type="button"
          onClick={() => setSelectedHotelSlug('all')}
          className={`btn btn-sm ${selectedHotelSlug === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: 'var(--radius-full)', flexShrink: 0 }}
        >
          <span>All Properties ({packages.length})</span>
        </button>
        {hotels.map((h) => {
          const hotelPkgCount = packages.filter(
            (p) => p.hotelSlug && p.hotelSlug.toLowerCase() === h.slug.toLowerCase()
          ).length;
          const isSelected = selectedHotelSlug.toLowerCase() === h.slug.toLowerCase();
          return (
            <button
              key={h.slug}
              type="button"
              onClick={() => setSelectedHotelSlug(h.slug)}
              className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: 'var(--radius-full)', whiteSpace: 'nowrap' }}
            >
              <span>{h.name} ({hotelPkgCount})</span>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="search-input-wrapper">
          <Search size={16} />
          <input
            type="text"
            className="form-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search packages by title or inclusions..."
          />
        </div>

        <select
          className="form-select"
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          style={{ width: 'auto', minWidth: '130px' }}
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Content View */}
      {filteredPackages.length === 0 ? (
        <EmptyState
          title="No packages found"
          description={
            activeHotel
              ? `No packages created yet for ${activeHotel.name}. Create your first experiential package to attract guests.`
              : 'No packages match your search filter.'
          }
          icon={Gift}
          actionText={activeHotel ? `Create Package for ${activeHotel.name}` : 'Create Package'}
          onAction={handleOpenAdd}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' }}>
          {filteredPackages.map((pkg) => (
            <div
              key={pkg.id}
              className="card"
              style={{
                padding: 0,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {/* Photo Banner */}
              <div style={{ position: 'relative', height: '170px', width: '100%', backgroundColor: '#f1f5f9' }}>
                <img
                  src={resolveImageUrl(pkg.image)}
                  alt={pkg.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80';
                  }}
                />
                <div style={{ position: 'absolute', top: '10px', left: '10px', display: 'flex', gap: '0.4rem' }}>
                  <span
                    style={{
                      backgroundColor: 'rgba(15, 23, 42, 0.85)',
                      color: '#fff',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                    }}
                  >
                    {getHotelName(pkg.hotelSlug)}
                  </span>
                  {pkg.featured && (
                    <span
                      style={{
                        backgroundColor: 'var(--accent-gold)',
                        color: '#fff',
                        padding: '3px 8px',
                        borderRadius: '4px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.2rem',
                      }}
                    >
                      <Sparkles size={11} /> Featured
                    </span>
                  )}
                </div>

                <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
                  <Badge status={pkg.status || 'active'} />
                </div>
              </div>

              {/* Card Details */}
              <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  <Clock size={13} color="var(--accent-gold)" />
                  <span>{pkg.duration || '3 Days / 2 Nights'}</span>
                </div>

                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                  {pkg.title}
                </h3>

                <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {pkg.description}
                </p>

                {/* Price Display */}
                <div
                  style={{
                    padding: '0.65rem 0.85rem',
                    backgroundColor: 'var(--bg-surface-elevated)',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: '1rem',
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: '0.5rem',
                  }}
                >
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                    Total Package:
                  </span>
                  <strong style={{ fontSize: '1.25rem', color: 'var(--accent-gold)', fontWeight: 800 }}>
                    ₹{pkg.price.toLocaleString('en-IN')}
                  </strong>
                  {pkg.originalPrice && (
                    <span style={{ textDecoration: 'line-through', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      ₹{pkg.originalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>

                {/* Inclusions checklist preview */}
                {pkg.includedItems && pkg.includedItems.length > 0 && (
                  <div style={{ marginBottom: '1.25rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                      Key Inclusions ({pkg.includedItems.length})
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      {pkg.includedItems.slice(0, 3).map((item, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          <CheckCircle2 size={13} color="var(--color-success)" />
                          <span>{item}</span>
                        </div>
                      ))}
                      {pkg.includedItems.length > 3 && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          + {pkg.includedItems.length - 3} more items included
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => handleOpenEdit(pkg)}
                  >
                    <Edit2 size={14} /> Edit Package
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-icon"
                    onClick={() => setDeleteId(pkg.id)}
                    title="Delete Package"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Package Modal */}
      <PackageModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={savePackage}
        initialPackage={editingPackage}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Package"
        message="Are you sure you want to remove this package offer? This action is permanent."
        confirmText="Delete Package"
        isLoading={isDeleting}
      />
    </div>
  );
};
