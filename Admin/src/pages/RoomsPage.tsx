import React, { useState, useMemo } from 'react';
import {
  BedDouble,
  Plus,
  Search,
  Edit2,
  Trash2,
  Users,
  Building,
  Check,
  DollarSign,
  Tag,
  LayoutGrid,
  List,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { IRoom } from '../types';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { RoomModal } from '../components/forms/RoomModal';
import { resolveImageUrl } from '../utils/imageUrl';

export const RoomsPage: React.FC = () => {
  const {
    rooms,
    hotels,
    hotelSettings,
    isLoading,
    saveRoom,
    deleteRoom,
    saveHotel,
    quickUpdateRoomPrice,
    selectedHotelSlug,
    setSelectedHotelSlug,
    activeHotel,
  } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<IRoom | null>(null);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Quick Inline Price Edit State
  const [editingPriceRoomId, setEditingPriceRoomId] = useState<string | null>(null);
  const [quickPriceValue, setQuickPriceValue] = useState<number>(0);
  const [isSavingQuickPrice, setIsSavingQuickPrice] = useState(false);

  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      const matchesSearch =
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.description?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesHotel =
        selectedHotelSlug === 'all' || r.hotelSlug.toLowerCase() === selectedHotelSlug.toLowerCase();
      const matchesStatus = selectedStatus === 'all' || r.status === selectedStatus;

      return matchesSearch && matchesHotel && matchesStatus;
    });
  }, [rooms, searchQuery, selectedHotelSlug, selectedStatus]);

  const handleOpenAdd = () => {
    setEditingRoom(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (room: IRoom) => {
    setEditingRoom(room);
    setIsModalOpen(true);
  };

  const handleStartQuickPrice = (room: IRoom) => {
    setEditingPriceRoomId(room.id);
    setQuickPriceValue(room.price);
  };

  const handleSaveQuickPrice = async (roomId: string) => {
    if (quickPriceValue <= 0) return;
    setIsSavingQuickPrice(true);
    await quickUpdateRoomPrice(roomId, quickPriceValue);
    setIsSavingQuickPrice(false);
    setEditingPriceRoomId(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    await deleteRoom(deleteId);
    setIsDeleting(false);
    setDeleteId(null);
  };

  const getHotelName = (slug: string) => {
    const found = hotels.find((h) => h.slug.toLowerCase() === slug.toLowerCase());
    return found ? found.name : slug;
  };

  if (isLoading && rooms.length === 0) {
    return <LoadingSpinner message="Loading rooms inventory..." />;
  }

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {activeHotel ? `Rooms & Rates — ${activeHotel.name}` : 'Rooms Inventory & Rates'}
          </h1>
          <p className="page-subtitle">
            {activeHotel
              ? `Manage nightly pricing, suite titles, amenities, and availability for ${activeHotel.city}`
              : 'Select a property below to view and update its specific rooms'}
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={16} /> Add Room {activeHotel ? `for ${activeHotel.city}` : ''}
        </button>
      </div>

      {/* Property Tabs for 1-Click Filtering */}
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
          <span>All Properties ({rooms.length})</span>
        </button>
        {hotels.map((h) => {
          const hotelRoomCount = rooms.filter((r) => r.hotelSlug.toLowerCase() === h.slug.toLowerCase()).length;
          const isSelected = selectedHotelSlug.toLowerCase() === h.slug.toLowerCase();
          return (
            <button
              key={h.slug}
              type="button"
              onClick={() => setSelectedHotelSlug(h.slug)}
              className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: 'var(--radius-full)', whiteSpace: 'nowrap' }}
            >
              <span>{h.name} ({hotelRoomCount})</span>
            </button>
          );
        })}
      </div>

      {/* Property Price Visibility Banner when a property is active */}
      {activeHotel && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.75rem 1.25rem',
            backgroundColor: activeHotel.hideRoomPrices ? 'var(--accent-gold-subtle)' : '#ffffff',
            borderRadius: 'var(--radius-md)',
            border: activeHotel.hideRoomPrices ? '1.5px solid var(--accent-gold)' : '1px solid var(--border-medium)',
            marginBottom: '1.25rem',
            boxShadow: 'var(--shadow-sm)',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              🏨 {activeHotel.name} — Pricing Mode:
              <span style={{ color: activeHotel.hideRoomPrices ? 'var(--accent-gold)' : 'var(--color-success)', fontWeight: 800 }}>
                {activeHotel.hideRoomPrices ? '🔒 Tariff on Request (Hidden on Website)' : '👁️ Rates Visible on Website'}
              </span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {activeHotel.hideRoomPrices
                ? 'All rooms for this property currently show "Tariff on Request" on the public website.'
                : 'Nightly rates are publicly visible on the website for this property.'}
            </div>
          </div>

          <button
            type="button"
            className={`btn btn-sm ${activeHotel.hideRoomPrices ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => saveHotel({ ...activeHotel, hideRoomPrices: !activeHotel.hideRoomPrices }, true)}
            style={{ fontSize: '0.78rem' }}
          >
            {activeHotel.hideRoomPrices ? '👁️ Turn Prices ON' : '🔒 Hide Prices (Tariff on Request)'}
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="search-input-wrapper">
          <Search size={16} />
          <input
            type="text"
            className="form-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search room by name or amenities..."
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <select
            className="form-select"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            style={{ width: 'auto', minWidth: '130px' }}
          >
            <option value="all">All Statuses</option>
            <option value="available">Available</option>
            <option value="booked">Booked</option>
            <option value="maintenance">Maintenance</option>
          </select>

          <div style={{ display: 'flex', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
            <button
              type="button"
              className={`btn btn-icon btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setViewMode('grid')}
              title="Card Grid View"
              style={{ borderRadius: 0 }}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type="button"
              className={`btn btn-icon btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setViewMode('table')}
              title="Table View"
              style={{ borderRadius: 0 }}
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content View */}
      {filteredRooms.length === 0 ? (
        <EmptyState
          title="No rooms found"
          description={
            activeHotel
              ? `No rooms added yet for ${activeHotel.name}. Add your first room or suite to start receiving bookings.`
              : 'No rooms match your filter criteria.'
          }
          icon={BedDouble}
          actionText={activeHotel ? `Add Room for ${activeHotel.name}` : 'Add Room'}
          onAction={handleOpenAdd}
        />
      ) : viewMode === 'grid' ? (
        /* Visual Card Grid View */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {filteredRooms.map((room) => {
            const roomImg = (room.images && room.images[0]) || '/images/Home/super delux.png';
            const isEditingPrice = editingPriceRoomId === room.id;

            return (
              <div
                key={room.id}
                className="card"
                style={{
                  padding: 0,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {/* Image & Price Tag Overlay */}
                <div style={{ position: 'relative', height: '180px', width: '100%', backgroundColor: '#f1f5f9' }}>
                  <img
                    src={resolveImageUrl(roomImg)}
                    alt={room.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80';
                    }}
                  />
                  <div style={{ position: 'absolute', top: '10px', left: '10px' }}>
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
                      {getHotelName(room.hotelSlug)}
                    </span>
                  </div>

                  <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
                    <Badge status={room.status || 'available'} />
                  </div>
                </div>

                {/* Card Details */}
                <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                    {room.name}
                  </h3>

                  {/* Pricing Box with Instant 1-Click Editor */}
                  <div
                    style={{
                      padding: '0.65rem 0.85rem',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      borderRadius: 'var(--radius-md)',
                      margin: '0.5rem 0 1rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      border: (hotelSettings?.hideRoomPrices || room.hidePrice) ? '1px dashed var(--accent-gold)' : '1px solid transparent',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                          Nightly Rate
                        </span>
                        {(hotelSettings?.hideRoomPrices || room.hidePrice) && (
                          <span
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              color: 'var(--accent-gold)',
                              backgroundColor: 'var(--accent-gold-subtle)',
                              padding: '1px 5px',
                              borderRadius: '3px',
                            }}
                          >
                            🔒 {hotelSettings?.hideRoomPrices ? 'Global: Tariff on Request' : 'Hidden on Website'}
                          </span>
                        )}
                      </div>
                      {isEditingPrice ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.2rem' }}>
                          <span style={{ fontWeight: 700, color: 'var(--accent-gold)' }}>₹</span>
                          <input
                            type="number"
                            className="form-input"
                            style={{ width: '100px', padding: '0.2rem 0.4rem', fontSize: '0.9rem', fontWeight: 700 }}
                            value={quickPriceValue}
                            onChange={(e) => setQuickPriceValue(Number(e.target.value))}
                            autoFocus
                          />
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            style={{ padding: '0.25rem 0.5rem' }}
                            onClick={() => handleSaveQuickPrice(room.id)}
                            disabled={isSavingQuickPrice}
                          >
                            <Check size={14} />
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem', marginTop: '0.1rem' }}>
                          <strong style={{ fontSize: '1.25rem', color: 'var(--accent-gold)', fontWeight: 800 }}>
                            ₹{room.price.toLocaleString('en-IN')}
                          </strong>
                          {room.originalPrice && (
                            <span style={{ textDecoration: 'line-through', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              ₹{room.originalPrice.toLocaleString('en-IN')}
                            </span>
                          )}
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>/ night</span>
                        </div>
                      )}
                    </div>

                    {!isEditingPrice && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
                        onClick={() => handleStartQuickPrice(room)}
                      >
                        Change Price
                      </button>
                    )}
                  </div>

                  {/* Room Features */}
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Users size={13} color="var(--text-muted)" /> Max {room.maxGuests || 2} Guests
                    </span>
                    {room.bedType && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        • {room.bedType}
                      </span>
                    )}
                    {room.size && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        • {room.size}
                      </span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ flex: 1, justifyContent: 'center' }}
                      onClick={() => handleOpenEdit(room)}
                    >
                      <Edit2 size={14} /> Edit Room Details
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-icon"
                      onClick={() => setDeleteId(room.id)}
                      title="Delete Room"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Room / Suite</th>
                <th>Property</th>
                <th>Nightly Rate</th>
                <th>Capacity</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRooms.map((room) => {
                const roomImg = (room.images && room.images[0]) || '/images/Home/super delux.png';
                return (
                  <tr key={room.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img
                          src={resolveImageUrl(roomImg)}
                          alt={room.name}
                          style={{ width: '48px', height: '40px', borderRadius: '4px', objectFit: 'cover' }}
                        />
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{room.name}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{room.bedType || 'King Bed'}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontWeight: 600 }}>{getHotelName(room.hotelSlug)}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 800, color: 'var(--accent-gold)' }}>
                        ₹{room.price.toLocaleString('en-IN')}
                      </div>
                    </td>
                    <td>{room.maxGuests || 2} Guests</td>
                    <td>
                      <Badge status={room.status || 'available'} />
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'flex-end' }}>
                        <button
                          className="btn btn-secondary btn-icon btn-sm"
                          onClick={() => handleOpenEdit(room)}
                          title="Edit Room"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          className="btn btn-danger btn-icon btn-sm"
                          onClick={() => setDeleteId(room.id)}
                          title="Delete Room"
                        >
                          <Trash2 size={13} />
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

      {/* Room Modal */}
      <RoomModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={saveRoom}
        initialRoom={editingRoom}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Room"
        message="Are you sure you want to remove this room from inventory? This action is permanent."
        confirmText="Delete Room"
        isLoading={isDeleting}
      />
    </div>
  );
};
