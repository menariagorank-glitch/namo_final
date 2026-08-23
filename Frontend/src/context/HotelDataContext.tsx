import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Hotel,
  Package,
  HotelSettings,
  HomepageContent,
} from '../types/hotel';
import {
  HOTELS_DATA,
  DEFAULT_SETTINGS,
  DEFAULT_HOMEPAGE,
  PACKAGES_DATA,
} from '../data/hotels';
import { api } from '../services/api';

interface HotelDataContextType {
  settings: HotelSettings;
  homepage: HomepageContent;
  hotels: Hotel[];
  packages: Package[];
  loading: boolean;
  error: string | null;
  isOffline: boolean;
  refreshData: () => Promise<void>;
}

const HotelDataContext = createContext<HotelDataContextType>({
  settings: DEFAULT_SETTINGS,
  homepage: DEFAULT_HOMEPAGE,
  hotels: HOTELS_DATA,
  packages: PACKAGES_DATA,
  loading: true,
  error: null,
  isOffline: false,
  refreshData: async () => {},
});

export const HotelDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<HotelSettings>(DEFAULT_SETTINGS);
  const [homepage, setHomepage] = useState<HomepageContent>(DEFAULT_HOMEPAGE);
  const [hotels, setHotels] = useState<Hotel[]>(HOTELS_DATA);
  const [packages, setPackages] = useState<Package[]>(PACKAGES_DATA);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [settingsRes, homepageRes, hotelsRes, packagesRes] = await Promise.all([
        api.getHotelSettings(),
        api.getHomepageContent(),
        api.getHotels(),
        api.getPackages(),
      ]);

      setSettings(settingsRes.data);
      setHomepage(homepageRes.data);
      setHotels(hotelsRes.data);
      setPackages(packagesRes.data);

      const anyFallback =
        settingsRes.isFallback ||
        homepageRes.isFallback ||
        hotelsRes.isFallback ||
        packagesRes.isFallback;

      setIsOffline(anyFallback);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load hotel data';
      setError(message);
      setIsOffline(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <HotelDataContext.Provider
      value={{
        settings,
        homepage,
        hotels,
        packages,
        loading,
        error,
        isOffline,
        refreshData: loadData,
      }}
    >
      {children}
    </HotelDataContext.Provider>
  );
};

export const useHotelData = (): HotelDataContextType => {
  const context = useContext(HotelDataContext);
  if (!context) {
    throw new Error('useHotelData must be used within a HotelDataProvider');
  }
  return context;
};
