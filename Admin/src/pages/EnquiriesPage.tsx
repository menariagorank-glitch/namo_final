import React, { useState, useMemo } from 'react';
import {
  MessageSquareQuote,
  Search,
  Phone,
  Mail,
  Calendar,
  MessageCircle,
  Eye,
  Trash2,
  Users,
  CheckCircle2,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { IEnquiry } from '../types';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EnquiryModal } from '../components/forms/EnquiryModal';

export const EnquiriesPage: React.FC = () => {
  const { enquiries, isLoading, updateEnquiryStatus, deleteEnquiry } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const [viewingEnquiry, setViewingEnquiry] = useState<IEnquiry | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((e) => {
      const matchesSearch =
        e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.message?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.destination?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = selectedStatus === 'all' || e.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [enquiries, searchQuery, selectedStatus]);

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    await deleteEnquiry(deleteId);
    setIsDeleting(false);
    setDeleteId(null);
  };

  if (isLoading && enquiries.length === 0) {
    return <LoadingSpinner message="Loading customer inquiries and booking leads..." />;
  }

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Customer Inquiries & Booking Leads</h1>
          <p className="page-subtitle">
            Review reservation requests, contact prospective guests, update status pipeline and staff notes
          </p>
        </div>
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
            placeholder="Search by guest name, phone, email, or destination..."
          />
        </div>

        <select
          className="form-select"
          style={{ width: 'auto', minWidth: '180px' }}
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
        >
          <option value="all">All Inquiries ({enquiries.length})</option>
          <option value="new">New / Uncontacted</option>
          <option value="contacted">Contacted</option>
          <option value="confirmed">Confirmed</option>
          <option value="closed">Closed / Archived</option>
        </select>
      </div>

      {/* Enquiries Table */}
      {filteredEnquiries.length === 0 ? (
        <EmptyState
          title="No booking inquiries found"
          description="Inquiries submitted by website visitors through booking forms will appear here."
          icon={MessageSquareQuote}
        />
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Guest</th>
                <th>Destination / Request</th>
                <th>Travel Dates</th>
                <th>Message Summary</th>
                <th>Status</th>
                <th>Date Received</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEnquiries.map((enq) => {
                const cleanPhone = enq.phone.replace(/[^0-9]/g, '');
                return (
                  <tr key={enq.id}>
                    <td>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{enq.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          {enq.phone}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {enq.email}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--accent-gold-light)', fontSize: '0.85rem' }}>
                        {enq.selectedItem || enq.hotel || enq.destination || 'Rajasthan Stay'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Users size={12} /> {enq.guests || 2} Guests
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.825rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Calendar size={13} color="var(--accent-gold)" />
                        <span>{enq.checkIn || 'Flexible'} → {enq.checkOut || 'Flexible'}</span>
                      </div>
                    </td>
                    <td>
                      <div
                        style={{
                          fontSize: '0.8rem',
                          color: 'var(--text-secondary)',
                          maxWidth: '260px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                        title={enq.message}
                      >
                        {enq.message || 'No note attached'}
                      </div>
                    </td>
                    <td>
                      <Badge status={enq.status} />
                    </td>
                    <td>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {new Date(enq.createdAt).toLocaleDateString('en-IN')}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.35rem', alignItems: 'center' }}>
                        <a
                          href={`https://wa.me/${cleanPhone}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-secondary btn-icon btn-sm"
                          style={{ color: '#25D366' }}
                          title="Open WhatsApp Chat"
                        >
                          <MessageCircle size={14} />
                        </a>
                        <button
                          className="btn btn-primary btn-icon btn-sm"
                          onClick={() => setViewingEnquiry(enq)}
                          title="View / Edit Inquiry Details"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          className="btn btn-danger btn-icon btn-sm"
                          onClick={() => setDeleteId(enq.id)}
                          title="Archive Inquiry"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* View / Status Update Modal */}
      <EnquiryModal
        isOpen={!!viewingEnquiry}
        onClose={() => setViewingEnquiry(null)}
        onUpdateStatus={updateEnquiryStatus}
        enquiry={viewingEnquiry}
      />

      {/* Delete / Archive Dialog */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleConfirmDelete}
        title="Archive Inquiry"
        message="Are you sure you want to remove this inquiry from the active dashboard list?"
        confirmText="Archive"
        isLoading={isDeleting}
      />
    </div>
  );
};
