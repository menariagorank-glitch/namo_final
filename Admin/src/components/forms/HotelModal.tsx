import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Building2 } from 'lucide-react';
import { IHotel } from '../../types';
import { Modal } from '../common/Modal';
import { ImageUploader } from '../common/ImageUploader';

interface HotelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (hotel: IHotel, isEdit: boolean) => Promise<boolean>;
  initialHotel?: IHotel | null;
}

export const HotelModal: React.FC<HotelModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialHotel,
}) => {
  const isEdit = !!initialHotel;

  const [formData, setFormData] = useState<Partial<IHotel>>({
    name: '',
    slug: '',
    tagline: '',
    propertyType: 'Heritage Property',
    propertyTypeIcon: 'fa-solid fa-hotel',
    location: '',
    city: '',
    heroImage: '',
    aboutImage: '',
    badge: '',
    address: '',
    landmark: '',
    phone: '',
    email: '',
    mapEmbedUrl: '',
    shortDescription: '',
    fullDescription: [''],
    highlights: [],
    rooms: [],
    amenities: [],
    gallery: [],
  });

  const [newHighlightInput, setNewHighlightInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (initialHotel) {
      setFormData({
        ...initialHotel,
        highlights: initialHotel.highlights?.length ? [...initialHotel.highlights] : [],
        fullDescription: initialHotel.fullDescription?.length ? [...initialHotel.fullDescription] : [''],
      });
    } else {
      setFormData({
        name: '',
        slug: '',
        tagline: '',
        propertyType: 'Heritage Property',
        propertyTypeIcon: 'fa-solid fa-hotel',
        location: '',
        city: '',
        heroImage: '',
        aboutImage: '',
        badge: '',
        address: '',
        landmark: '',
        phone: '',
        email: '',
        mapEmbedUrl: '',
        shortDescription: '',
        fullDescription: [''],
        highlights: [],
        rooms: [],
        amenities: [],
        gallery: [],
      });
    }
    setFormError(null);
  }, [initialHotel, isOpen]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setFormData((prev) => ({
      ...prev,
      name,
      slug: isEdit ? prev.slug : name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    }));
  };

  const handleAddHighlight = () => {
    if (newHighlightInput.trim()) {
      setFormData((prev) => ({
        ...prev,
        highlights: [...(prev.highlights || []), newHighlightInput.trim()],
      }));
      setNewHighlightInput('');
    }
  };

  const handleRemoveHighlight = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      highlights: (prev.highlights || []).filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      setFormError('Property name is required');
      return;
    }
    if (!formData.slug?.trim()) {
      setFormError('Property slug identifier is required');
      return;
    }
    if (!formData.city?.trim()) {
      setFormError('City is required');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    const hotelPayload: IHotel = {
      slug: formData.slug.trim().toLowerCase(),
      name: formData.name.trim(),
      tagline: formData.tagline?.trim() || 'Royal Heritage Hotel & Resort in Rajasthan',
      propertyType: formData.propertyType || 'Heritage Property',
      propertyTypeIcon: formData.propertyTypeIcon || 'fa-solid fa-hotel',
      location: formData.location?.trim() || `${formData.city}, Rajasthan`,
      city: formData.city.trim(),
      heroImage: formData.heroImage?.trim() || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
      aboutImage: formData.aboutImage?.trim() || 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=900&q=80',
      badge: formData.badge?.trim() || undefined,
      address: formData.address?.trim() || '',
      landmark: formData.landmark?.trim() || undefined,
      phone: formData.phone?.trim() || '+91 86902 78979',
      email: formData.email?.trim() || 'namohotelandtravel@gmail.com',
      mapEmbedUrl: formData.mapEmbedUrl?.trim() || '',
      shortDescription: formData.shortDescription?.trim() || '',
      fullDescription: (formData.fullDescription || []).filter((d) => !!d.trim()),
      highlights: formData.highlights || [],
      rooms: initialHotel?.rooms || [],
      amenities: initialHotel?.amenities || [],
      gallery: initialHotel?.gallery || [],
      hideRoomPrices: !!formData.hideRoomPrices,
    };

    const success = await onSave(hotelPayload, isEdit);
    setIsSubmitting(false);
    if (success) {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit Property: ${initialHotel?.name}` : 'Add New Property / Hotel'}
      subtitle="Configure property branding, location, media and descriptions"
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Property'}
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
              Property Name <span className="required">*</span>
            </label>
            <input
              type="text"
              className="form-input"
              value={formData.name || ''}
              onChange={handleNameChange}
              placeholder="e.g. The Kushal Bagh Palace"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Slug Identifier <span className="required">*</span>
            </label>
            <input
              type="text"
              className="form-input"
              value={formData.slug || ''}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              placeholder="e.g. kushal-bagh-palace"
              disabled={isEdit}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Brand Tagline</label>
            <input
              type="text"
              className="form-input"
              value={formData.tagline || ''}
              onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
              placeholder="e.g. Royal Heritage Hotel in Udaipur"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Property Category / Type</label>
            <input
              type="text"
              className="form-input"
              value={formData.propertyType || ''}
              onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
              placeholder="e.g. Heritage Palace, Hill Resort, Desert Camp"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">
              City <span className="required">*</span>
            </label>
            <input
              type="text"
              className="form-input"
              value={formData.city || ''}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              placeholder="e.g. Udaipur, Jaisalmer, Kumbhalgarh"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Area / Location Subtitle</label>
            <input
              type="text"
              className="form-input"
              value={formData.location || ''}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="e.g. Savina, Udaipur, Rajasthan"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Badge Label</label>
            <input
              type="text"
              className="form-input"
              value={formData.badge || ''}
              onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
              placeholder="e.g. Heritage Palace, Luxury Resort"
            />
          </div>
        </div>

        {/* Property Price Visibility Switch */}
        <div style={{ marginBottom: '1.25rem', padding: '0.75rem 1rem', backgroundColor: formData.hideRoomPrices ? 'var(--accent-gold-subtle)' : '#f8fafc', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer', fontSize: '0.875rem' }}>
            <input
              type="checkbox"
              checked={!!formData.hideRoomPrices}
              onChange={(e) => setFormData({ ...formData, hideRoomPrices: e.target.checked })}
              style={{ width: '18px', height: '18px', accentColor: 'var(--accent-gold)' }}
            />
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              🔒 Hide all room rates for this property on website (Display "Tariff on Request")
            </span>
          </label>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Contact Phone</label>
            <input
              type="text"
              className="form-input"
              value={formData.phone || ''}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+91 86902 78979"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Contact Email</label>
            <input
              type="email"
              className="form-input"
              value={formData.email || ''}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="namohotelandtravel@gmail.com"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Physical Address</label>
          <input
            type="text"
            className="form-input"
            value={formData.address || ''}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            placeholder="Complete postal address..."
          />
        </div>

        <div className="form-row">
          <ImageUploader
            label="Hero Cover Photo *"
            helperText="Drag & drop or choose property main cover photo (PNG, JPG, WEBP)"
            value={formData.heroImage || ''}
            onChange={(url) => setFormData((prev) => ({ ...prev, heroImage: url }))}
          />

          <ImageUploader
            label="About / Architecture Photo"
            helperText="Drag & drop or choose property secondary architecture photo (PNG, JPG, WEBP)"
            value={formData.aboutImage || ''}
            onChange={(url) => setFormData((prev) => ({ ...prev, aboutImage: url }))}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Short Summary Description</label>
          <textarea
            className="form-textarea"
            rows={2}
            value={formData.shortDescription || ''}
            onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
            placeholder="A magnificent heritage palace in the City of Lakes..."
          />
        </div>

        {/* Highlights Manager */}
        <div className="form-group">
          <label className="form-label">Property Highlights</label>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <input
              type="text"
              className="form-input"
              value={newHighlightInput}
              onChange={(e) => setNewHighlightInput(e.target.value)}
              placeholder="e.g. Royal Heritage Suite accommodation, Swimming pool"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddHighlight();
                }
              }}
            />
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddHighlight}>
              <Plus size={16} /> Add Highlight
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {(formData.highlights || []).map((hl, idx) => (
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
                <span>★ {hl}</span>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon btn-sm"
                  onClick={() => handleRemoveHighlight(idx)}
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
