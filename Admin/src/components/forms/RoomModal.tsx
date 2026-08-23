import React, { useState, useEffect } from 'react';
import { Plus, Trash2, BedDouble } from 'lucide-react';
import { IRoom, IHotel } from '../../types';
import { Modal } from '../common/Modal';
import { ImageUploader } from '../common/ImageUploader';
import { useData } from '../../context/DataContext';

interface RoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (room: Omit<IRoom, 'id'> | IRoom, isEdit: boolean) => Promise<boolean>;
  initialRoom?: IRoom | null;
  hotels?: IHotel[];
}

export const RoomModal: React.FC<RoomModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialRoom,
  hotels: propHotels,
}) => {
  const { hotels: contextHotels, selectedHotelSlug } = useData();
  const hotels = propHotels || contextHotels;
  const isEdit = !!initialRoom;

  const defaultHotelSlug =
    selectedHotelSlug && selectedHotelSlug !== 'all'
      ? selectedHotelSlug
      : hotels[0]?.slug || '';

  const [formData, setFormData] = useState<Partial<IRoom>>({
    name: '',
    slug: '',
    hotelSlug: defaultHotelSlug,
    price: '' as unknown as number,
    originalPrice: undefined,
    currency: 'INR',
    description: '',
    images: [],
    amenities: [],
    maxGuests: 2,
    bedType: 'King Bed',
    size: '',
    countBadge: '',
    badge: '',
    status: 'available',
  });

  const [newImageInput, setNewImageInput] = useState('');
  const [newAmenityInput, setNewAmenityInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (initialRoom) {
      setFormData({
        ...initialRoom,
        images: initialRoom.images?.length ? [...initialRoom.images] : [],
        amenities: initialRoom.amenities?.length ? [...initialRoom.amenities] : [],
      });
    } else {
      setFormData({
        name: '',
        slug: '',
        hotelSlug: defaultHotelSlug,
        price: '' as unknown as number,
        originalPrice: undefined,
        currency: 'INR',
        description: '',
        images: [],
        amenities: [],
        maxGuests: 2,
        bedType: 'King Bed',
        size: '',
        countBadge: '',
        badge: '',
        status: 'available',
      });
    }
    setFormError(null);
  }, [initialRoom, isOpen, hotels, defaultHotelSlug]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setFormData((prev) => ({
      ...prev,
      name,
      slug: isEdit ? prev.slug : name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    }));
  };

  const handleAddImage = () => {
    if (newImageInput.trim()) {
      setFormData((prev) => ({
        ...prev,
        images: [...(prev.images || []), newImageInput.trim()],
      }));
      setNewImageInput('');
    }
  };

  const handleRemoveImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: (prev.images || []).filter((_, i) => i !== index),
    }));
  };

  const handleAddAmenity = () => {
    if (newAmenityInput.trim() && !(formData.amenities || []).includes(newAmenityInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        amenities: [...(prev.amenities || []), newAmenityInput.trim()],
      }));
      setNewAmenityInput('');
    }
  };

  const handleRemoveAmenity = (amenity: string) => {
    setFormData((prev) => ({
      ...prev,
      amenities: (prev.amenities || []).filter((a) => a !== amenity),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      setFormError('Room name is required');
      return;
    }
    if (!formData.hotelSlug) {
      setFormError('Please select an associated property/hotel');
      return;
    }
    if (!formData.price || Number(formData.price) <= 0) {
      setFormError('Price must be greater than 0');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    const roomPayload: IRoom = {
      id: initialRoom?.id || `room-${Date.now().toString(36)}`,
      name: formData.name.trim(),
      slug: formData.slug?.trim() || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      hotelSlug: formData.hotelSlug,
      price: Number(formData.price),
      originalPrice: formData.originalPrice && Number(formData.originalPrice) > 0 ? Number(formData.originalPrice) : undefined,
      currency: formData.currency || 'INR',
      hidePrice: !!formData.hidePrice,
      description: formData.description?.trim() || `${formData.name.trim()} room with comfortable accommodations and amenities.`,
      images: formData.images && formData.images.length > 0 ? formData.images : ['/images/accomodation.png'],
      amenities: formData.amenities || [],
      maxGuests: Number(formData.maxGuests) || 2,
      bedType: formData.bedType || 'King Bed',
      size: formData.size?.trim() || '',
      countBadge: formData.countBadge?.trim() || undefined,
      badge: formData.badge?.trim() || undefined,
      status: formData.status || 'available',
    };

    const success = await onSave(roomPayload, isEdit);
    setIsSubmitting(false);
    if (success) {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit Room: ${initialRoom?.name}` : 'Add New Room'}
      subtitle="Fill in room details, amenities, gallery images, and rates"
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Room'}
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
              Room Name <span className="required">*</span>
            </label>
            <input
              type="text"
              className="form-input"
              value={formData.name || ''}
              onChange={handleNameChange}
              placeholder="e.g. Royal Heritage Suite"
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
              placeholder="e.g. royal-heritage-suite"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">
              Property / Hotel <span className="required">*</span>
            </label>
            <select
              className="form-select"
              value={formData.hotelSlug || ''}
              onChange={(e) => setFormData({ ...formData, hotelSlug: e.target.value })}
              required
            >
              {hotels.map((h) => (
                <option key={h.slug} value={h.slug}>
                  {h.name} ({h.city})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Status & Availability</label>
            <select
              className="form-select"
              value={formData.status || 'available'}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as IRoom['status'] })}
            >
              <option value="available">Available / Bookable</option>
              <option value="booked">Booked / Occupied</option>
              <option value="maintenance">Under Maintenance</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">
              Nightly Rate (₹) <span className="required">*</span>
            </label>
            <input
              type="number"
              className="form-input"
              value={formData.price || ''}
              onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
              placeholder="e.g. 4999"
              min="0"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Original / Rack Rate (₹)</label>
            <input
              type="number"
              className="form-input"
              value={formData.originalPrice || ''}
              onChange={(e) => setFormData({ ...formData, originalPrice: Number(e.target.value) })}
              placeholder="e.g. 6500"
              min="0"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Badge / Highlight</label>
            <input
              type="text"
              className="form-input"
              value={formData.badge || ''}
              onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
              placeholder="e.g. Popular, Heritage, Hill View"
            />
          </div>
        </div>

        {/* Individual Room Price Visibility */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer', fontSize: '0.875rem' }}>
            <input
              type="checkbox"
              checked={!!formData.hidePrice}
              onChange={(e) => setFormData({ ...formData, hidePrice: e.target.checked })}
              style={{ width: '18px', height: '18px', accentColor: 'var(--accent-gold)' }}
            />
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              🔒 Hide price for this room (Display "Tariff on Request" on website)
            </span>
          </label>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Max Guests</label>
            <input
              type="number"
              className="form-input"
              value={formData.maxGuests || 2}
              onChange={(e) => setFormData({ ...formData, maxGuests: Number(e.target.value) })}
              min="1"
              max="10"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Bed Type</label>
            <input
              type="text"
              className="form-input"
              value={formData.bedType || ''}
              onChange={(e) => setFormData({ ...formData, bedType: e.target.value })}
              placeholder="e.g. 1 King Bed, 2 Double Beds"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Room Dimensions</label>
            <input
              type="text"
              className="form-input"
              value={formData.size || ''}
              onChange={(e) => setFormData({ ...formData, size: e.target.value })}
              placeholder="e.g. 380 sq.ft"
            />
          </div>
        </div>

        {/* Primary Room Image Uploader */}
        <ImageUploader
          label="Primary Room Photo *"
          helperText="Drag & drop room photo or choose from your computer (PNG, JPG, WEBP)"
          value={formData.images && formData.images[0] ? formData.images[0] : ''}
          onChange={(url) => {
            if (url) {
              setFormData((prev) => ({
                ...prev,
                images: [url, ...(prev.images ? prev.images.slice(1) : [])],
              }));
            } else {
              setFormData((prev) => ({
                ...prev,
                images: prev.images ? prev.images.slice(1) : [],
              }));
            }
          }}
        />

        {/* Description */}
        <div className="form-group">
          <label className="form-label">Room Description</label>
          <textarea
            className="form-textarea"
            rows={3}
            value={formData.description || ''}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Detailed description of room decor, views, architectural elements, and comfort features..."
          />
        </div>

        {/* Amenities Manager */}
        <div className="form-group">
          <label className="form-label">Room Amenities & Features</label>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <input
              type="text"
              className="form-input"
              value={newAmenityInput}
              onChange={(e) => setNewAmenityInput(e.target.value)}
              placeholder="Type amenity and press Enter (e.g. Balcony, Jacuzzi)..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddAmenity();
                }
              }}
            />
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddAmenity}>
              <Plus size={16} /> Add
            </button>
          </div>

          {/* Quick Clickable Amenity Suggestions */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
            {['AC', 'Free WiFi', 'King Bed', 'Palace View', 'Garden View', 'Mini Bar', 'Flat Screen TV', 'Private Veranda'].map((amenity) => {
              const isSelected = (formData.amenities || []).includes(amenity);
              return (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      setFormData((prev) => ({
                        ...prev,
                        amenities: (prev.amenities || []).filter((a) => a !== amenity),
                      }));
                    } else {
                      setFormData((prev) => ({
                        ...prev,
                        amenities: [...(prev.amenities || []), amenity],
                      }));
                    }
                  }}
                  className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '0.75rem', padding: '0.2rem 0.55rem', borderRadius: 'var(--radius-full)' }}
                >
                  {isSelected ? `✓ ${amenity}` : `+ ${amenity}`}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {(formData.amenities || []).map((amenity, idx) => (
              <span
                key={idx}
                className="badge badge-gold"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.35rem 0.65rem' }}
              >
                {amenity}
                <button
                  type="button"
                  onClick={() => handleRemoveAmenity(amenity)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'inherit',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
};
