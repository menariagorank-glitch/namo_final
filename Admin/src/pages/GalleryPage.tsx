import React, { useState, useMemo } from 'react';
import {
  Image as ImageIcon,
  Plus,
  Search,
  Edit2,
  Trash2,
  Copy,
  ExternalLink,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { IGalleryItem } from '../types';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { GalleryModal, CATEGORIES } from '../components/forms/GalleryModal';
import { resolveImageUrl } from '../utils/imageUrl';

export const GalleryPage: React.FC = () => {
  const {
    gallery,
    hotels,
    isLoading,
    saveGalleryItem,
    deleteGalleryItem,
    selectedHotelSlug,
    setSelectedHotelSlug,
    activeHotel,
  } = useData();
  const { showToast } = useToast();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<IGalleryItem | null>(null);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredGallery = useMemo(() => {
    return gallery.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.alt?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.caption?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCat = selectedCategory === 'all' || item.category?.toLowerCase() === selectedCategory.toLowerCase();
      const matchesHotel =
        selectedHotelSlug === 'all' ||
        (item.hotelSlug && item.hotelSlug.toLowerCase() === selectedHotelSlug.toLowerCase());

      return matchesSearch && matchesCat && matchesHotel;
    });
  }, [gallery, searchQuery, selectedCategory, selectedHotelSlug]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: IGalleryItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    showToast('Image URL copied to clipboard', 'info');
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    await deleteGalleryItem(deleteId);
    setIsDeleting(false);
    setDeleteId(null);
  };

  const getHotelName = (slug?: string) => {
    if (!slug) return 'Global Asset';
    const found = hotels.find((h) => h.slug.toLowerCase() === slug.toLowerCase());
    return found ? found.name : slug;
  };

  if (isLoading && gallery.length === 0) {
    return <LoadingSpinner message="Loading gallery assets..." />;
  }

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {activeHotel ? `Photo Gallery — ${activeHotel.name}` : 'Photo Gallery & Media Assets'}
          </h1>
          <p className="page-subtitle">
            {activeHotel
              ? `Manage high-resolution photography, room views, dining, and venue assets for ${activeHotel.city}`
              : 'Select a property below to view and organize its dedicated media assets'}
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={16} /> Add Photo {activeHotel ? `for ${activeHotel.city}` : ''}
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
          <span>All Properties ({gallery.length})</span>
        </button>
        {hotels.map((h) => {
          const count = gallery.filter((g) => g.hotelSlug && g.hotelSlug.toLowerCase() === h.slug.toLowerCase()).length;
          const isSelected = selectedHotelSlug.toLowerCase() === h.slug.toLowerCase();
          return (
            <button
              key={h.slug}
              type="button"
              onClick={() => setSelectedHotelSlug(h.slug)}
              className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: 'var(--radius-full)', whiteSpace: 'nowrap' }}
            >
              <span>{h.name} ({count})</span>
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
            placeholder="Search photos by title, caption or tags..."
          />
        </div>

        {/* Category Pills */}
        <div style={{ display: 'flex', gap: '0.35rem', overflowX: 'auto' }}>
          <button
            type="button"
            className={`btn btn-sm ${selectedCategory === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSelectedCategory('all')}
            style={{ borderRadius: 'var(--radius-full)' }}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`btn btn-sm ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSelectedCategory(cat)}
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Media Grid */}
      {filteredGallery.length === 0 ? (
        <EmptyState
          title="No photos found"
          description={
            activeHotel
              ? `No media assets uploaded yet for ${activeHotel.name}. Add high-res photos to showcase the property.`
              : 'No gallery assets match your filter.'
          }
          icon={ImageIcon}
          actionText={activeHotel ? `Add Photo for ${activeHotel.name}` : 'Add Photo'}
          onAction={handleOpenAdd}
        />
      ) : (
        <div className="media-grid">
          {filteredGallery.map((item) => (
            <div key={item.id} className="media-card">
              <div style={{ position: 'relative' }}>
                <img
                  src={resolveImageUrl(item.url)}
                  alt={item.alt || item.title}
                  className="media-thumbnail"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80';
                  }}
                />
                <div style={{ position: 'absolute', top: '8px', left: '8px' }}>
                  <span
                    style={{
                      backgroundColor: 'rgba(15, 23, 42, 0.85)',
                      color: '#fff',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                    }}
                  >
                    {item.category || 'General'}
                  </span>
                </div>
              </div>

              <div className="media-info">
                <h4
                  style={{
                    fontSize: '0.92rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    marginBottom: '0.2rem',
                  }}
                >
                  {item.title}
                </h4>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  {getHotelName(item.hotelSlug)}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.35rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleCopyUrl(item.url)}
                    style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
                    title="Copy Photo Link"
                  >
                    <Copy size={12} /> Copy Link
                  </button>

                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-icon btn-sm"
                      onClick={() => handleOpenEdit(item)}
                      title="Edit Caption"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-icon btn-sm"
                      onClick={() => setDeleteId(item.id)}
                      title="Delete Photo"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Gallery Modal */}
      <GalleryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={saveGalleryItem}
        initialItem={editingItem}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Gallery Photo"
        message="Are you sure you want to remove this media asset?"
        confirmText="Delete Photo"
        isLoading={isDeleting}
      />
    </div>
  );
};
