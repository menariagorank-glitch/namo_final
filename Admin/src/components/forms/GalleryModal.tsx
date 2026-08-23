import React, { useState, useEffect } from 'react';
import { IGalleryItem, IHotel } from '../../types';
import { Modal } from '../common/Modal';
import { ImageUploader } from '../common/ImageUploader';
import { useData } from '../../context/DataContext';

interface GalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Omit<IGalleryItem, 'id'> | IGalleryItem, isEdit: boolean) => Promise<boolean>;
  initialItem?: IGalleryItem | null;
  hotels?: IHotel[];
}

export const CATEGORIES = ['Palace', 'Gardens', 'Pool', 'Dining', 'Desert', 'Wilderness', 'Events', 'Rooms', 'General'];

export const GalleryModal: React.FC<GalleryModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialItem,
  hotels: propHotels,
}) => {
  const { hotels: contextHotels, selectedHotelSlug } = useData();
  const hotels = propHotels || contextHotels;
  const isEdit = !!initialItem;

  const defaultHotelSlug =
    selectedHotelSlug && selectedHotelSlug !== 'all'
      ? selectedHotelSlug
      : hotels[0]?.slug || '';

  const [formData, setFormData] = useState<Partial<IGalleryItem>>({
    url: '',
    title: '',
    alt: '',
    category: 'Palace',
    hotelSlug: defaultHotelSlug,
    caption: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (initialItem) {
      setFormData({ ...initialItem });
    } else {
      setFormData({
        url: '',
        title: '',
        alt: '',
        category: 'Palace',
        hotelSlug: defaultHotelSlug,
        caption: '',
      });
    }
    setFormError(null);
  }, [initialItem, isOpen, hotels, defaultHotelSlug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.url?.trim()) {
      setFormError('Image URL is required');
      return;
    }
    if (!formData.title?.trim()) {
      setFormError('Image title / label is required');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    const payload: IGalleryItem = {
      id: initialItem?.id || `gallery-${Date.now().toString(36)}`,
      url: formData.url.trim(),
      title: formData.title.trim(),
      alt: formData.alt?.trim() || formData.title.trim(),
      category: formData.category || 'General',
      hotelSlug: formData.hotelSlug || undefined,
      caption: formData.caption?.trim() || undefined,
    };

    const success = await onSave(payload, isEdit);
    setIsSubmitting(false);
    if (success) {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Gallery Image' : 'Add Image to Gallery'}
      subtitle="Upload or link high-resolution photography for hotel media library"
      size="md"
      footer={
        <>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Image'}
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

        {/* Drag and Drop Image Uploader */}
        <ImageUploader
          label="Gallery Photo *"
          helperText="Drag & drop photo or choose from your computer (PNG, JPG, WEBP)"
          value={formData.url || ''}
          onChange={(url) => setFormData((prev) => ({ ...prev, url }))}
        />

        <div className="form-group">
          <label className="form-label">
            Image Title / Heading <span className="required">*</span>
          </label>
          <input
            type="text"
            className="form-input"
            value={formData.title || ''}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. The Kushal Bagh Palace Illumination at Dusk"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              value={formData.category || 'Palace'}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Associated Property</label>
            <select
              className="form-select"
              value={formData.hotelSlug || ''}
              onChange={(e) => setFormData({ ...formData, hotelSlug: e.target.value })}
            >
              <option value="">General / All Properties</option>
              {hotels.map((h) => (
                <option key={h.slug} value={h.slug}>
                  {h.name} ({h.city})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Alt Text (Accessibility & SEO)</label>
          <input
            type="text"
            className="form-input"
            value={formData.alt || ''}
            onChange={(e) => setFormData({ ...formData, alt: e.target.value })}
            placeholder="Descriptive image text for screen readers"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Caption / Description</label>
          <input
            type="text"
            className="form-input"
            value={formData.caption || ''}
            onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
            placeholder="Optional subtitle or location note"
          />
        </div>
      </form>
    </Modal>
  );
};
