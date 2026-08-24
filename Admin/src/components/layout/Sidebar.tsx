import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  BedDouble,
  Gift,
  Image as ImageIcon,
  MessageSquareQuote,
  LayoutTemplate,
  Sliders,
  Settings as SettingsIcon,
  LogOut,
  X,
  Crown,
  MapPin,
  LucideIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  badge?: number;
  badgeVariant?: 'gold' | 'default';
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { logout, user } = useAuth();
  const { enquiries, activeHotel, filteredRooms, filteredPackages, filteredGallery, hotels } = useData();

  const pendingEnquiriesCount = enquiries.filter((e) => e.status === 'new').length;

  const propertyNavItems: NavItem[] = [
    { label: 'Properties Hub', path: '/hotels', icon: Building2, badge: hotels.length },
    { label: 'Rooms & Rates', path: '/rooms', icon: BedDouble, badge: filteredRooms.length },
    { label: 'Packages & Offers', path: '/packages', icon: Gift, badge: filteredPackages.length },
    { label: 'Photo Gallery', path: '/gallery', icon: ImageIcon, badge: filteredGallery.length },
  ];

  const websiteNavItems: NavItem[] = [
    { label: 'Homepage & Hero', path: '/homepage', icon: LayoutTemplate },
    { label: 'Hotel Brand Settings', path: '/hotel-settings', icon: Sliders },
    {
      label: 'Guest Inquiries',
      path: '/enquiries',
      icon: MessageSquareQuote,
      badge: pendingEnquiriesCount > 0 ? pendingEnquiriesCount : undefined,
      badgeVariant: 'gold',
    },
    { label: 'System & API Config', path: '/settings', icon: SettingsIcon },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="modal-backdrop"
          style={{ zIndex: 45 }}
          onClick={onClose}
        />
      )}

      <aside className={`admin-sidebar ${isOpen ? 'open' : ''}`}>
        {/* Brand Header */}
        <div className="sidebar-header">
          <div className="sidebar-logo-icon">
            <Crown size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1 className="sidebar-brand-name">NAMO HOTEL</h1>
            <div className="sidebar-brand-sub">Management Portal</div>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-icon sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        {/* Currently Active Property Indicator Card */}
        <div style={{ padding: '0.85rem 1rem 0.25rem' }}>
          <div
            style={{
              padding: '0.75rem 0.85rem',
              backgroundColor: activeHotel ? 'var(--accent-gold-subtle)' : 'var(--bg-surface-elevated)',
              borderRadius: 'var(--radius-md)',
              border: activeHotel ? '1px solid rgba(217, 119, 6, 0.2)' : '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: 700 }}>
              Active Workspace:
            </div>
            <div
              style={{
                fontSize: '0.85rem',
                fontWeight: 700,
                color: activeHotel ? 'var(--accent-gold-light)' : 'var(--text-primary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                marginTop: '0.15rem',
              }}
            >
              {activeHotel ? activeHotel.name : '🌐 All Properties'}
            </div>
            {activeHotel && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                <MapPin size={11} color="var(--accent-gold)" /> {activeHotel.city}
              </div>
            )}
          </div>
        </div>

        {/* Navigation Sections */}
        <div className="sidebar-nav">
          {/* Dashboard Home Link */}
          <NavLink
            to="/"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={onClose}
            end
          >
            <div className="nav-link-content">
              <LayoutDashboard size={18} />
              <span>Overview Dashboard</span>
            </div>
          </NavLink>

          <div className="sidebar-section-title" style={{ marginTop: '0.65rem' }}>
            Property Management
          </div>
          {propertyNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <div className="nav-link-content">
                <item.icon size={18} />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '0.15rem 0.5rem',
                    borderRadius: '999px',
                    backgroundColor:
                      item.badgeVariant === 'gold'
                        ? 'var(--accent-gold)'
                        : 'var(--bg-surface-elevated)',
                    color: item.badgeVariant === 'gold' ? '#fff' : 'var(--text-secondary)',
                  }}
                >
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}

          <div className="sidebar-section-title" style={{ marginTop: '0.85rem' }}>
            Website &amp; Brand
          </div>
          {websiteNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <div className="nav-link-content">
                <item.icon size={18} />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '0.15rem 0.5rem',
                    borderRadius: '999px',
                    backgroundColor: 'var(--accent-gold)',
                    color: '#fff',
                  }}
                >
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </div>

        {/* Footer with user info & logout */}
        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-gold-subtle)',
                  border: '1px solid var(--accent-gold)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  color: 'var(--accent-gold-light)',
                }}
              >
                {user?.name ? user.name.charAt(0) : 'A'}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <div
                  style={{
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                    maxWidth: '120px',
                  }}
                >
                  {user?.name || 'Administrator'}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Hotel Owner / Admin</div>
              </div>
            </div>

            <button
              className="btn btn-ghost btn-icon"
              onClick={logout}
              title="Logout from Admin"
              aria-label="Logout"
            >
              <LogOut size={16} color="var(--color-danger)" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
