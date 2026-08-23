import React, { useState, useEffect } from 'react';
import { Sliders, Save, Phone, Mail, MapPin, Globe, Clock, Share2 } from 'lucide-react';
import { useData } from '../context/DataContext';
import { IHotelSettings } from '../types';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export const HotelSettingsPage: React.FC = () => {
  const { hotelSettings, isLoading, saveHotelSettings } = useData();

  const [formData, setFormData] = useState<IHotelSettings | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (hotelSettings) {
      setFormData({
        ...hotelSettings,
        socialLinks: { ...(hotelSettings.socialLinks || {}) },
      });
    }
  }, [hotelSettings]);

  if (isLoading && !formData) {
    return <LoadingSpinner message="Loading global hotel settings..." />;
  }

  if (!formData) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await saveHotelSettings(formData);
    setIsSubmitting(false);
  };

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Global Hotel Settings & Contacts</h1>
          <p className="page-subtitle">
            Configure central brand identity, global contact info, WhatsApp numbers, map embeds and social links
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleSubmit}
          disabled={isSubmitting}
        >
          <Save size={16} />
          <span>{isSubmitting ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
        {/* Brand & Identity Card */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Brand Identity</h3>
              <p className="card-subtitle">General business name, marketing tagline, and website URL</p>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Hospitality Brand Name</label>
              <input
                type="text"
                className="form-input"
                value={formData.hotelName || ''}
                onChange={(e) => setFormData({ ...formData, hotelName: e.target.value })}
                placeholder="NAMO HOTEL & TRAVEL"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Official Website URL</label>
              <input
                type="url"
                className="form-input"
                value={formData.websiteUrl || ''}
                onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                placeholder="https://www.namohotelsandtravel.com"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Marketing Tagline</label>
            <input
              type="text"
              className="form-input"
              value={formData.brandTagline || ''}
              onChange={(e) => setFormData({ ...formData, brandTagline: e.target.value })}
              placeholder="Royal Heritage, Hilltop Serenity & Wilderness Camps Across Rajasthan"
            />
          </div>
        </div>

        {/* Website Pricing & Rates Display Card */}
        <div className="card" style={{ border: '1px solid rgba(217, 119, 6, 0.3)', backgroundColor: '#fffdfa' }}>
          <div className="card-header">
            <div>
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-gold)' }}>
                💰 Website Pricing &amp; Rates Display
              </h3>
              <p className="card-subtitle">
                Control whether room nightly rates are displayed or hidden across the public website
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Main Toggle Switch */}
            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.85rem',
                cursor: 'pointer',
                padding: '1rem',
                backgroundColor: formData.hideRoomPrices ? 'var(--accent-gold-subtle)' : '#ffffff',
                borderRadius: 'var(--radius-md)',
                border: formData.hideRoomPrices ? '1.5px solid var(--accent-gold)' : '1px solid var(--border-medium)',
                transition: 'all 0.2s ease',
              }}
            >
              <input
                type="checkbox"
                checked={!!formData.hideRoomPrices}
                onChange={(e) => setFormData({ ...formData, hideRoomPrices: e.target.checked })}
                style={{ width: '20px', height: '20px', accentColor: 'var(--accent-gold)', marginTop: '2px', cursor: 'pointer' }}
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: '0.2rem' }}>
                  🔒 Hide All Room Prices on Website (Show "Tariff on Request")
                </div>
                <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                  When enabled, numerical room prices (e.g. ₹4,999/night) are hidden across the entire public website. Guests will see a luxury <strong>Tariff on Request</strong> badge and can directly click to enquire.
                  <br />
                  <span style={{ color: 'var(--accent-gold)', fontWeight: 600, display: 'inline-block', marginTop: '0.35rem' }}>
                    ✨ Note: Specific Tour &amp; Experiential Packages will still display their package rates (e.g. ₹11,999) to attract bookings.
                  </span>
                </div>
              </div>
            </label>

            {/* Custom Label Input */}
            <div className="form-group" style={{ maxWidth: '400px' }}>
              <label className="form-label">Price-on-Request Badge Text</label>
              <input
                type="text"
                className="form-input"
                value={formData.priceOnRequestText || ''}
                onChange={(e) => setFormData({ ...formData, priceOnRequestText: e.target.value })}
                placeholder="Tariff on Request (or Price on Request)"
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Default: "Tariff on Request"
              </span>
            </div>
          </div>
        </div>

        {/* Global Contacts Card */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Contact Information</h3>
              <p className="card-subtitle">Official phone lines, WhatsApp concierge, and central email</p>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Central Telephone</label>
              <input
                type="text"
                className="form-input"
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 86902 78979"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Official WhatsApp Number (No Spaces / +)</label>
              <input
                type="text"
                className="form-input"
                value={formData.whatsAppNumber || ''}
                onChange={(e) => setFormData({ ...formData, whatsAppNumber: e.target.value })}
                placeholder="918690278979"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Central Email</label>
              <input
                type="email"
                className="form-input"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="namohotelandtravel@gmail.com"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Main Physical Address</label>
            <input
              type="text"
              className="form-input"
              value={formData.address || ''}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="The Kushal Bagh Palace, Savina, Udaipur, Rajasthan 313002"
            />
          </div>
        </div>

        {/* Operations & Map Embed */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Stay Policies & Map Coordinates</h3>
              <p className="card-subtitle">Check-in times and Google Maps embed frame</p>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Standard Check-In Time</label>
              <input
                type="text"
                className="form-input"
                value={formData.checkInTime || '12:00 PM'}
                onChange={(e) => setFormData({ ...formData, checkInTime: e.target.value })}
                placeholder="12:00 PM"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Standard Check-Out Time</label>
              <input
                type="text"
                className="form-input"
                value={formData.checkOutTime || '10:00 AM'}
                onChange={(e) => setFormData({ ...formData, checkOutTime: e.target.value })}
                placeholder="10:00 AM"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Google Maps Embed URL</label>
            <input
              type="url"
              className="form-input"
              value={formData.mapEmbedUrl || ''}
              onChange={(e) => setFormData({ ...formData, mapEmbedUrl: e.target.value })}
              placeholder="https://www.google.com/maps/embed?pb=..."
            />
          </div>
        </div>

        {/* Social Media Links */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Social Media Presence</h3>
              <p className="card-subtitle">Official social platform links displayed in public footer</p>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Facebook Profile URL</label>
              <input
                type="url"
                className="form-input"
                value={formData.socialLinks?.facebook || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    socialLinks: { ...formData.socialLinks, facebook: e.target.value },
                  })
                }
                placeholder="https://facebook.com/namohotel"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Instagram Profile URL</label>
              <input
                type="url"
                className="form-input"
                value={formData.socialLinks?.instagram || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    socialLinks: { ...formData.socialLinks, instagram: e.target.value },
                  })
                }
                placeholder="https://instagram.com/namohotel"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Twitter / X URL</label>
              <input
                type="url"
                className="form-input"
                value={formData.socialLinks?.twitter || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    socialLinks: { ...formData.socialLinks, twitter: e.target.value },
                  })
                }
                placeholder="https://twitter.com/namohotel"
              />
            </div>

            <div className="form-group">
              <label className="form-label">YouTube Channel URL</label>
              <input
                type="url"
                className="form-input"
                value={formData.socialLinks?.youtube || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    socialLinks: { ...formData.socialLinks, youtube: e.target.value },
                  })
                }
                placeholder="https://youtube.com/namohotel"
              />
            </div>
          </div>
        </div>

        {/* Bottom Save Action */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={isSubmitting}
          >
            <Save size={18} />
            <span>{isSubmitting ? 'Saving Settings...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
