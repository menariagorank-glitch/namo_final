import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { ToastContainer } from '../common/Toast';
import { useData } from '../../context/DataContext';

export const AdminLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { error, refreshAll, isLoading } = useData();

  return (
    <div className="admin-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="admin-main">
        <Topbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <main className="admin-content">
          {error && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.85rem 1.25rem',
                backgroundColor: 'var(--color-danger-bg)',
                border: '1px solid rgba(220, 38, 38, 0.3)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--color-danger)',
                fontSize: '0.875rem',
                marginBottom: '1.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <AlertTriangle size={18} />
                <span>
                  <strong>Backend Sync Notice:</strong> {error}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => refreshAll()}
                disabled={isLoading}
                style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
              >
                <RefreshCw size={13} className={isLoading ? 'spinner' : ''} />
                <span>Retry Connection</span>
              </button>
            </div>
          )}
          <Outlet />
        </main>
      </div>
      <ToastContainer />
    </div>
  );
};
