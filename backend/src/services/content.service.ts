import { jsonStore } from '../storage/jsonStore.js';
import {
  IRoom,
  IPackage,
  IGalleryItem,
  IHotelSettings,
  IHomepageContent,
  IHotel,
} from '../types/content.types.js';

export class ContentService {
  // ── Hotel Settings ──
  public static async getHotelSettings(): Promise<IHotelSettings> {
    return jsonStore.getHotelSettings();
  }

  public static async updateHotelSettings(update: Partial<IHotelSettings>): Promise<IHotelSettings> {
    return jsonStore.updateHotelSettings(update);
  }

  // ── Homepage Content ──
  public static async getHomepageContent(): Promise<IHomepageContent> {
    return jsonStore.getHomepageContent();
  }

  public static async updateHomepageContent(update: Partial<IHomepageContent>): Promise<IHomepageContent> {
    return jsonStore.updateHomepageContent(update);
  }

  // ── Rooms ──
  public static async getRooms(hotelSlug?: string): Promise<IRoom[]> {
    return jsonStore.getRooms(hotelSlug);
  }

  public static async getRoomByIdOrSlug(idOrSlug: string): Promise<IRoom | null> {
    return jsonStore.getRoomByIdOrSlug(idOrSlug);
  }

  public static async createRoom(roomData: Omit<IRoom, 'id'> & { id?: string }): Promise<IRoom> {
    return jsonStore.createRoom(roomData);
  }

  public static async updateRoom(idOrSlug: string, update: Partial<IRoom>): Promise<IRoom | null> {
    return jsonStore.updateRoom(idOrSlug, update);
  }

  public static async deleteRoom(idOrSlug: string): Promise<boolean> {
    return jsonStore.deleteRoom(idOrSlug);
  }

  // ── Packages ──
  public static async getPackages(hotelSlug?: string): Promise<IPackage[]> {
    return jsonStore.getPackages(hotelSlug);
  }

  public static async getPackageByIdOrSlug(idOrSlug: string): Promise<IPackage | null> {
    return jsonStore.getPackageByIdOrSlug(idOrSlug);
  }

  public static async createPackage(pkgData: Omit<IPackage, 'id'> & { id?: string }): Promise<IPackage> {
    return jsonStore.createPackage(pkgData);
  }

  public static async updatePackage(idOrSlug: string, update: Partial<IPackage>): Promise<IPackage | null> {
    return jsonStore.updatePackage(idOrSlug, update);
  }

  public static async deletePackage(idOrSlug: string): Promise<boolean> {
    return jsonStore.deletePackage(idOrSlug);
  }

  // ── Gallery ──
  public static async getGallery(hotelSlug?: string, category?: string): Promise<IGalleryItem[]> {
    return jsonStore.getGallery(hotelSlug, category);
  }

  public static async getGalleryItemById(id: string): Promise<IGalleryItem | null> {
    return jsonStore.getGalleryItemById(id);
  }

  public static async createGalleryItem(itemData: Omit<IGalleryItem, 'id'> & { id?: string }): Promise<IGalleryItem> {
    return jsonStore.createGalleryItem(itemData);
  }

  public static async updateGalleryItem(id: string, update: Partial<IGalleryItem>): Promise<IGalleryItem | null> {
    return jsonStore.updateGalleryItem(id, update);
  }

  public static async deleteGalleryItem(id: string): Promise<boolean> {
    return jsonStore.deleteGalleryItem(id);
  }

  // ── Hotels ──
  public static async getHotels(): Promise<IHotel[]> {
    return jsonStore.getHotels();
  }

  public static async getHotelBySlug(slug: string): Promise<IHotel | null> {
    return jsonStore.getHotelBySlug(slug);
  }

  public static async createHotel(hotelData: IHotel): Promise<IHotel> {
    return jsonStore.createHotel(hotelData);
  }

  public static async updateHotel(slug: string, update: Partial<IHotel>): Promise<IHotel | null> {
    return jsonStore.updateHotel(slug, update);
  }

  public static async deleteHotel(slug: string): Promise<boolean> {
    return jsonStore.deleteHotel(slug);
  }
}
