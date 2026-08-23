import React, { useState, useEffect } from 'react';
import { Mail, Phone, Calendar, User, MessageCircle, MapPin, CheckCircle } from 'lucide-react';
import { IEnquiry } from '../../types';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';

interface EnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (id: string, status: IEnquiry['status'], notes?: string) => Promise<boolean>;
  enquiry?: IEnquiry | null;
}

export const EnquiryModal: React.FC<EnquiryModalProps> = ({
  isOpen,
  onClose,
  onUpdateStatus,
  enquiry,
}) => {
  const [status, setStatus] = useState<IEnquiry['status']>('new');
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (enquiry) {
      setStatus(enquiry.status);
      setNotes(enquiry.notes || '');
    }
  }, [enquiry, isOpen]);

  if (!enquiry) return null;

  const handleSave = async () => {
    setIsSubmitting(true);
    const ok = await onUpdateStatus(enquiry.id, status, notes);
    setIsSubmitting(false);
    if (ok) onClose();
  };

  const cleanPhone = enquiry.phone.replace(/[^0-9]/g, '');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Booking Inquiry & Lead Details"
      subtitle={`Reference: #${enquiry.id} • Received on ${new Date(enquiry.createdAt).toLocaleDateString('en-IN')}`}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose} disabled={isSubmitting}>
            Close
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleSave} disabled={isSubmitting}>
            {isSubmitting ? 'Updating...' : 'Update Status & Notes'}
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Guest Summary Card */}
        <div
          style={{
            padding: '1.25rem',
            backgroundColor: 'var(--bg-surface-elevated)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-gold-subtle)',
                  color: 'var(--accent-gold-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '1.1rem',
                }}
              >
                {enquiry.name.charAt(0)}
              </div>
              <div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {enquiry.name}
                </h4>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {enquiry.guests || 2} Guests • Destination: {enquiry.destination || 'Rajasthan'}
                </div>
              </div>
            </div>
            <Badge status={status} />
          </div>

          <div className="form-row" style={{ gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <Phone size={15} color="var(--accent-gold)" />
              <a href={`tel:${cleanPhone}`} style={{ color: 'var(--text-primary)', textDecoration: 'underline' }}>
                {enquiry.phone}
              </a>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <Mail size={15} color="var(--accent-gold)" />
              <a href={`mailto:${enquiry.email}`} style={{ color: 'var(--text-primary)', textDecoration: 'underline' }}>
                {enquiry.email}
              </a>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{ display: 'flex', gap: '0.65rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            <a
              href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hello ${enquiry.name}, thank you for inquiring with Namo Hotel & Travel! Regarding your request for ${enquiry.hotel || 'Rajasthan Stays'}...`)}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-sm"
              style={{ backgroundColor: '#25D366', color: '#fff' }}
            >
              <MessageCircle size={14} /> WhatsApp Guest
            </a>
            <a href={`tel:${cleanPhone}`} className="btn btn-secondary btn-sm">
              <Phone size={14} /> Call Phone
            </a>
            <a href={`mailto:${enquiry.email}`} className="btn btn-secondary btn-sm">
              <Mail size={14} /> Send Email
            </a>
          </div>
        </div>

        {/* Booking Itinerary Specifics */}
        <div className="form-row">
          <div
            style={{
              padding: '1rem',
              backgroundColor: 'var(--bg-surface-elevated)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
              Travel Dates
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 600 }}>
              <Calendar size={16} color="var(--accent-gold)" />
              <span>{enquiry.checkIn || 'Flexible'} → {enquiry.checkOut || 'Flexible'}</span>
            </div>
          </div>

          <div
            style={{
              padding: '1rem',
              backgroundColor: 'var(--bg-surface-elevated)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
              Selected Property / Package
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 600 }}>
              <MapPin size={16} color="var(--accent-gold)" />
              <span>{enquiry.selectedItem || enquiry.hotel || 'General Inquiry'}</span>
            </div>
          </div>
        </div>

        {/* Guest Message */}
        <div className="form-group">
          <label className="form-label">Customer Note / Message</label>
          <div
            style={{
              padding: '0.9rem 1.1rem',
              backgroundColor: 'var(--bg-main)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-primary)',
              fontSize: '0.875rem',
              lineHeight: 1.6,
            }}
          >
            {enquiry.message || 'No additional note provided by guest.'}
          </div>
        </div>

        {/* Status Selector & Internal Notes */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Inquiry Pipeline Status</label>
            <select
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as IEnquiry['status'])}
            >
              <option value="new">New / Uncontacted</option>
              <option value="contacted">Contacted / In Discussion</option>
              <option value="confirmed">Confirmed / Booked</option>
              <option value="closed">Closed / Archived</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Internal Staff Notes</label>
          <textarea
            className="form-textarea"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add internal followup remarks, quoted rates, room assignment notes..."
          />
        </div>
      </div>
    </Modal>
  );
};
