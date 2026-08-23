import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Gift } from 'lucide-react';
import { IPackage, IHotel } from '../../types';
import { Modal } from '../common/Modal';
import { ImageUploader } from '../common/ImageUploader';
import { useData } from '../../context/DataContext';

interface PackageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (pkg: Omit<IPackage, 'id'> | IPackage, isEdit: boolean) => Promise<boolean>;
  initialPackage?: IPackage | null;
  hotels?: IHotel[];
}

export const PackageModal: React.FC<PackageModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialPackage,
  hotels: propHotels,
}) => {
  const { hotels: contextHotels, selectedHotelSlug } = useData();
  const hotels = propHotels || contextHotels;
  const isEdit = !!initialPackage;

  const defaultHotelSlug =
    selectedHotelSlug && selectedHotelSlug !== 'all'
      ? selectedHotelSlug
      : hotels[0]?.slug || '';

  const [formData, setFormData] = useState<Partial<IPackage>>({
    title: '',
    slug: '',
    hotelSlug: defaultHotelSlug,
    price: '' as unknown as number,
    originalPrice: undefined,
    currency: 'INR',
    description: '',
    duration: '',
    image: '',
    includedItems: [],
    status: 'active',
    featured: false,
  });

  const [newItemInput, setNewItemInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (initialPackage) {
      setFormData({
        ...initialPackage,
        includedItems: initialPackage.includedItems?.length ? [...initialPackage.includedItems] : [],
      });
    } else {
      setFormData({
        title: '',
        slug: '',
        hotelSlug: defaultHotelSlug,
        price: '' as unknown as number,
        originalPrice: undefined,
        currency: 'INR',
        description: '',
        duration: '',
        image: '',
        includedItems: [],
        status: 'active',
        featured: false,
      });
    }
    setFormError(null);
  }, [initialPackage, isOpen, defaultHotelSlug]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setFormData((prev) => ({
      ...prev,
      title,
      slug: isEdit ? prev.slug : title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    }));
  };

  const handleAddItem = () => {
    if (newItemInput.trim() && !(formData.includedItems || []).includes(newItemInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        includedItems: [...(prev.includedItems || []), newItemInput.trim()],
      }));
      setNewItemInput('');
    }
  };

  const handleRemoveItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      includedItems: (prev.includedItems || []).filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title?.trim()) {
      setFormError('Package title is required');
      return;
    }
    if (!formData.price || Number(formData.price) <= 0) {
      setFormError('Package price must be greater than 0');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    const pkgPayload: IPackage = {
      id: initialPackage?.id || `pkg-${Date.now().toString(36)}`,
      title: formData.title.trim(),
      slug: formData.slug?.trim() || formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      hotelSlug: formData.hotelSlug?.trim() || undefined,
      price: Number(formData.price),
      originalPrice: formData.originalPrice && Number(formData.originalPrice) > 0 ? Number(formData.originalPrice) : undefined,
      currency: formData.currency || 'INR',
      description: formData.description?.trim() || `${formData.title.trim()} holiday package offering curated experiences and stays.`,
      duration: formData.duration?.trim() || 'Custom Duration',
      image: formData.image?.trim() || '/images/accomodation.png',
      includedItems: formData.includedItems || [],
      status: formData.status || 'active',
      featured: !!formData.featured,
    };

    const success = await onSave(pkgPayload, isEdit);
    setIsSubmitting(false);
    if (success) {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit Package: ${initialPackage?.title}` : 'Add New Package / Offer'}
      subtitle="Configure package pricing, inclusions, destination, and highlights"
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Package'}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        {formError && (
          <div
            style={{
              padding: '0.75rem 1rem',
              backgroundColor: 'var(--color-danger-bg)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: 'var(--radius-md)',
              color: '#f87171',
              fontSize: '0.875rem',
              marginBottom: '1.25rem',
            }}
          >
            {formError}
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">
              Package Title <span className="required">*</span>
            </label>
            <input
              type="text"
              className="form-input"
              value={formData.title || ''}
              onChange={handleTitleChange}
              placeholder="e.g. Royal Udaipur Heritage Experience"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Slug / URL Identifier</label>
            <input
              type="text"
              className="form-input"
              value={formData.slug || ''}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              placeholder="e.g. royal-udaipur-heritage-experience"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Associated Property</label>
            <select
              className="form-select"
              value={formData.hotelSlug || ''}
              onChange={(e) => setFormData({ ...formData, hotelSlug: e.target.value })}
            >
              <option value="">All / Group Wide</option>
              {hotels.map((h) => (
                <option key={h.slug} value={h.slug}>
                  {h.name} ({h.city})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Duration</label>
            <input
              type="text"
              className="form-input"
              value={formData.duration || ''}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              placeholder="e.g. 3 Days / 2 Nights"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">
              Package Price (₹) <span className="required">*</span>
            </label>
            <input
              type="number"
              className="form-input"
              value={formData.price || ''}
              onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
              placeholder="e.g. 11999"
              min="0"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Original Price (₹)</label>
            <input
              type="number"
              className="form-input"
              value={formData.originalPrice || ''}
              onChange={(e) => setFormData({ ...formData, originalPrice: Number(e.target.value) })}
              placeholder="e.g. 15500"
              min="0"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              className="form-select"
              value={formData.status || 'active'}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as IPackage['status'] })}
            >
              <option value="active">Active & Available</option>
              <option value="inactive">Inactive / Hidden</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Featured on Homepage?</label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer', fontSize: '0.875rem' }}>
            <input
              type="checkbox"
              checked={!!formData.featured}
              onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
              style={{ width: '18px', height: '18px', accentColor: 'var(--accent-gold)' }}
            />
            <span>Highlight this package on the homepage showcase</span>
          </label>
        </div>

        {/* Cover Photo Uploader */}
        <ImageUploader
          label="Package Cover Photo *"
          helperText="Drag & drop package photo or choose from your computer (PNG, JPG, WEBP)"
          value={formData.image || ''}
          onChange={(url) => setFormData((prev) => ({ ...prev, image: url }))}
        />

        <div className="form-group">
          <label className="form-label">Package Description</label>
          <textarea
            className="form-textarea"
            rows={3}
            value={formData.description || ''}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Details on the experience, schedule, dining and luxury accommodations..."
          />
        </div>

        {/* Included Items Manager */}
        <div className="form-group">
          <label className="form-label">Inclusions & Highlights</label>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <input
              type="text"
              className="form-input"
              value={newItemInput}
              onChange={(e) => setNewItemInput(e.target.value)}
              placeholder="e.g. 2 Nights Palatial Accommodation, Sunset Safari"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddItem();
                }
              }}
            />
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddItem}>
              <Plus size={16} /> Add Inclusion
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {(formData.includedItems || []).map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.45rem 0.75rem',
                  backgroundColor: 'var(--bg-surface-elevated)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.825rem',
                }}
              >
                <span>✓ {item}</span>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon btn-sm"
                  onClick={() => handleRemoveItem(idx)}
                  style={{ color: 'var(--color-danger)' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
};
