import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { DataProvider } from './context/DataContext';

import { ProtectedRoute } from './components/common/ProtectedRoute';
import { AdminLayout } from './components/layout/AdminLayout';

import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { RoomsPage } from './pages/RoomsPage';
import { PackagesPage } from './pages/PackagesPage';
import { GalleryPage } from './pages/GalleryPage';
import { HotelsPage } from './pages/HotelsPage';
import { EnquiriesPage } from './pages/EnquiriesPage';
import { HotelSettingsPage } from './pages/HotelSettingsPage';
import { HomepageContentPage } from './pages/HomepageContentPage';
import { SettingsPage } from './pages/SettingsPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <DataProvider>
            <Routes>
              {/* Public Auth Route */}
              <Route path="/login" element={<LoginPage />} />

              {/* Protected Administration Routes */}
              <Route element={<ProtectedRoute />}>
                <Route element={<AdminLayout />}>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/hotels" element={<HotelsPage />} />
                  <Route path="/rooms" element={<RoomsPage />} />
                  <Route path="/packages" element={<PackagesPage />} />
                  <Route path="/gallery" element={<GalleryPage />} />
                  <Route path="/enquiries" element={<EnquiriesPage />} />
                  <Route path="/homepage" element={<HomepageContentPage />} />
                  <Route path="/hotel-settings" element={<HotelSettingsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                </Route>
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </DataProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
};

export default App;
