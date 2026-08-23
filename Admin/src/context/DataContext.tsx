import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import {
  IRoom,
  IPackage,
  IGalleryItem,
  IHotelSettings,
  IHomepageContent,
  IHotel,
  IEnquiry,
} from '../types';
import { adminApi } from '../services/adminApi';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface DataContextType {
  rooms: IRoom[];
  packages: IPackage[];
  gallery: IGalleryItem[];
  hotels: IHotel[];
  enquiries: IEnquiry[];
  hotelSettings: IHotelSettings | null;
  homepage: IHomepageContent | null;
  isLoading: boolean;
  error: string | null;
  refreshAll: () => Promise<void>;

  // Property-Centric Scope
  selectedHotelSlug: string;
  setSelectedHotelSlug: (slug: string) => void;
  activeHotel: IHotel | null;
  filteredRooms: IRoom[];
  filteredPackages: IPackage[];
  filteredGallery: IGalleryItem[];

  // Room Actions
  saveRoom: (roomData: Omit<IRoom, 'id'> | IRoom, isEdit?: boolean) => Promise<boolean>;
  deleteRoom: (id: string) => Promise<boolean>;
  quickUpdateRoomPrice: (id: string, price: number, originalPrice?: number) => Promise<boolean>;

  // Package Actions
  savePackage: (pkgData: Omit<IPackage, 'id'> | IPackage, isEdit?: boolean) => Promise<boolean>;
  deletePackage: (id: string) => Promise<boolean>;

  // Gallery Actions
  saveGalleryItem: (itemData: Omit<IGalleryItem, 'id'> | IGalleryItem, isEdit?: boolean) => Promise<boolean>;
  deleteGalleryItem: (id: string) => Promise<boolean>;

  // Hotel Actions
  saveHotel: (hotelData: IHotel, isEdit?: boolean) => Promise<boolean>;
  deleteHotel: (slug: string) => Promise<boolean>;

  // Settings & Homepage
  saveHotelSettings: (settings: Partial<IHotelSettings>) => Promise<boolean>;
  saveHomepageContent: (content: Partial<IHomepageContent>) => Promise<boolean>;

  // Enquiry Actions
  updateEnquiryStatus: (id: string, status: IEnquiry['status'], notes?: string) => Promise<boolean>;
  deleteEnquiry: (id: string) => Promise<boolean>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [rooms, setRooms] = useState<IRoom[]>([]);
  const [packages, setPackages] = useState<IPackage[]>([]);
  const [gallery, setGallery] = useState<IGalleryItem[]>([]);
  const [hotels, setHotels] = useState<IHotel[]>([]);
  const [enquiries, setEnquiries] = useState<IEnquiry[]>([]);
  const [hotelSettings, setHotelSettings] = useState<IHotelSettings | null>(null);
  const [homepage, setHomepage] = useState<IHomepageContent | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Property Selection (defaults to first hotel or stored preference)
  const [selectedHotelSlug, setSelectedHotelSlugState] = useState<string>(() => {
    return localStorage.getItem('namo_admin_selected_property') || 'all';
  });

  const setSelectedHotelSlug = (slug: string) => {
    setSelectedHotelSlugState(slug);
    localStorage.setItem('namo_admin_selected_property', slug);
  };

  const refreshAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [
        fetchedRooms,
        fetchedPackages,
        fetchedGallery,
        fetchedHotels,
        fetchedEnquiries,
        fetchedSettings,
        fetchedHomepage,
      ] = await Promise.all([
        adminApi.getRooms(),
        adminApi.getPackages(),
        adminApi.getGallery(),
        adminApi.getHotels(),
        adminApi.getEnquiries(),
        adminApi.getHotelSettings(),
        adminApi.getHomepage(),
      ]);

      setRooms(fetchedRooms);
      setPackages(fetchedPackages);
      setGallery(fetchedGallery);
      setHotels(fetchedHotels);
      setEnquiries(fetchedEnquiries);
      setHotelSettings(fetchedSettings);
      setHomepage(fetchedHomepage);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch dashboard data';
      setError(message);
      showToast(message, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshAll();
    }
  }, [isAuthenticated, refreshAll]);

  // Derived Property-Centric Items
  const activeHotel = useMemo(() => {
    if (selectedHotelSlug === 'all') return null;
    return hotels.find((h) => h.slug.toLowerCase() === selectedHotelSlug.toLowerCase()) || null;
  }, [hotels, selectedHotelSlug]);

  const filteredRooms = useMemo(() => {
    if (selectedHotelSlug === 'all') return rooms;
    return rooms.filter((r) => r.hotelSlug.toLowerCase() === selectedHotelSlug.toLowerCase());
  }, [rooms, selectedHotelSlug]);

  const filteredPackages = useMemo(() => {
    if (selectedHotelSlug === 'all') return packages;
    return packages.filter((p) => p.hotelSlug?.toLowerCase() === selectedHotelSlug.toLowerCase());
  }, [packages, selectedHotelSlug]);

  const filteredGallery = useMemo(() => {
    if (selectedHotelSlug === 'all') return gallery;
    return gallery.filter((g) => g.hotelSlug && g.hotelSlug.toLowerCase() === selectedHotelSlug.toLowerCase());
  }, [gallery, selectedHotelSlug]);

  // ── Room CRUD ──
  const saveRoom = async (roomData: Omit<IRoom, 'id'> | IRoom, isEdit = false): Promise<boolean> => {
    try {
      if (isEdit && 'id' in roomData && roomData.id) {
        await adminApi.updateRoom(roomData.id, roomData);
        showToast('Room updated successfully', 'success');
      } else {
        await adminApi.createRoom(roomData);
        showToast('New room added successfully', 'success');
      }
      await refreshAll();
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error saving room';
      showToast(msg, 'error');
      return false;
    }
  };

  const quickUpdateRoomPrice = async (id: string, price: number, originalPrice?: number): Promise<boolean> => {
    try {
      await adminApi.updateRoom(id, { price, originalPrice });
      showToast(`Rate updated to ₹${price.toLocaleString('en-IN')}`, 'success');
      await refreshAll();
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error updating rate';
      showToast(msg, 'error');
      return false;
    }
  };

  const deleteRoom = async (id: string): Promise<boolean> => {
    try {
      await adminApi.deleteRoom(id);
      showToast('Room deleted successfully', 'info');
      await refreshAll();
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error deleting room';
      showToast(msg, 'error');
      return false;
    }
  };

  // ── Package CRUD ──
  const savePackage = async (pkgData: Omit<IPackage, 'id'> | IPackage, isEdit = false): Promise<boolean> => {
    try {
      if (isEdit && 'id' in pkgData && pkgData.id) {
        await adminApi.updatePackage(pkgData.id, pkgData);
        showToast('Package updated successfully', 'success');
      } else {
        await adminApi.createPackage(pkgData);
        showToast('New package created successfully', 'success');
      }
      await refreshAll();
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error saving package';
      showToast(msg, 'error');
      return false;
    }
  };

  const deletePackage = async (id: string): Promise<boolean> => {
    try {
      await adminApi.deletePackage(id);
      showToast('Package deleted successfully', 'info');
      await refreshAll();
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error deleting package';
      showToast(msg, 'error');
      return false;
    }
  };

  // ── Gallery CRUD ──
  const saveGalleryItem = async (itemData: Omit<IGalleryItem, 'id'> | IGalleryItem, isEdit = false): Promise<boolean> => {
    try {
      if (isEdit && 'id' in itemData && itemData.id) {
        await adminApi.updateGalleryItem(itemData.id, itemData);
        showToast('Gallery image updated successfully', 'success');
      } else {
        await adminApi.createGalleryItem(itemData);
        showToast('Gallery image added successfully', 'success');
      }
      await refreshAll();
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error saving gallery item';
      showToast(msg, 'error');
      return false;
    }
  };

  const deleteGalleryItem = async (id: string): Promise<boolean> => {
    try {
      await adminApi.deleteGalleryItem(id);
      showToast('Gallery image removed', 'info');
      await refreshAll();
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error removing gallery image';
      showToast(msg, 'error');
      return false;
    }
  };

  // ── Hotel CRUD ──
  const saveHotel = async (hotelData: IHotel, isEdit = false): Promise<boolean> => {
    try {
      if (isEdit) {
        await adminApi.updateHotel(hotelData.slug, hotelData);
        showToast('Property details updated', 'success');
      } else {
        await adminApi.createHotel(hotelData);
        showToast('New property created', 'success');
      }
      await refreshAll();
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error saving property';
      showToast(msg, 'error');
      return false;
    }
  };

  const deleteHotel = async (slug: string): Promise<boolean> => {
    try {
      await adminApi.deleteHotel(slug);
      showToast('Property deleted successfully', 'info');
      await refreshAll();
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error deleting property';
      showToast(msg, 'error');
      return false;
    }
  };

  // ── Settings & Homepage ──
  const saveHotelSettings = async (settings: Partial<IHotelSettings>): Promise<boolean> => {
    try {
      const updated = await adminApi.updateHotelSettings(settings);
      setHotelSettings(updated);
      showToast('Hotel settings saved successfully', 'success');
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error saving settings';
      showToast(msg, 'error');
      return false;
    }
  };

  const saveHomepageContent = async (content: Partial<IHomepageContent>): Promise<boolean> => {
    try {
      const updated = await adminApi.updateHomepage(content);
      setHomepage(updated);
      showToast('Homepage content updated successfully', 'success');
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error updating homepage';
      showToast(msg, 'error');
      return false;
    }
  };

  // ── Enquiry Actions ──
  const updateEnquiryStatus = async (id: string, status: IEnquiry['status'], notes?: string): Promise<boolean> => {
    try {
      await adminApi.updateEnquiry(id, { status, ...(notes !== undefined ? { notes } : {}) });
      showToast(`Enquiry marked as ${status}`, 'success');
      await refreshAll();
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error updating enquiry';
      showToast(msg, 'error');
      return false;
    }
  };

  const deleteEnquiry = async (id: string): Promise<boolean> => {
    try {
      await adminApi.deleteEnquiry(id);
      showToast('Enquiry removed', 'info');
      await refreshAll();
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error removing enquiry';
      showToast(msg, 'error');
      return false;
    }
  };

  return (
    <DataContext.Provider
      value={{
        rooms,
        packages,
        gallery,
        hotels,
        enquiries,
        hotelSettings,
        homepage,
        isLoading,
        error,
        refreshAll,
        selectedHotelSlug,
        setSelectedHotelSlug,
        activeHotel,
        filteredRooms,
        filteredPackages,
        filteredGallery,
        saveRoom,
        quickUpdateRoomPrice,
        deleteRoom,
        savePackage,
        deletePackage,
        saveGalleryItem,
        deleteGalleryItem,
        saveHotel,
        deleteHotel,
        saveHotelSettings,
        saveHomepageContent,
        updateEnquiryStatus,
        deleteEnquiry,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = (): DataContextType => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within a DataProvider');
  return ctx;
};
