import { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { ContentService } from '../services/content.service.js';
import { sendSuccess, sendError } from '../utils/api-response.js';
import { logger } from '../utils/logger.js';

export class ContentController {
  // ── Hotel Settings ──
  public static async getHotelSettings(_req: Request, res: Response): Promise<void> {
    try {
      const settings = await ContentService.getHotelSettings();
      sendSuccess(res, 'Hotel settings retrieved successfully', settings);
    } catch (error) {
      logger.error('Error fetching hotel settings:', error);
      sendError(res, 'Failed to fetch hotel settings', undefined, 500);
    }
  }

  public static async updateHotelSettings(req: Request, res: Response): Promise<void> {
    try {
      const updated = await ContentService.updateHotelSettings(req.body);
      sendSuccess(res, 'Hotel settings updated successfully', updated);
    } catch (error) {
      logger.error('Error updating hotel settings:', error);
      sendError(res, 'Failed to update hotel settings', undefined, 500);
    }
  }

  // ── Homepage Content ──
  public static async getHomepageContent(_req: Request, res: Response): Promise<void> {
    try {
      const homepage = await ContentService.getHomepageContent();
      sendSuccess(res, 'Homepage content retrieved successfully', homepage);
    } catch (error) {
      logger.error('Error fetching homepage content:', error);
      sendError(res, 'Failed to fetch homepage content', undefined, 500);
    }
  }

  public static async updateHomepageContent(req: Request, res: Response): Promise<void> {
    try {
      const updated = await ContentService.updateHomepageContent(req.body);
      sendSuccess(res, 'Homepage content updated successfully', updated);
    } catch (error) {
      logger.error('Error updating homepage content:', error);
      sendError(res, 'Failed to update homepage content', undefined, 500);
    }
  }

  // ── Rooms ──
  public static async getRooms(req: Request, res: Response): Promise<void> {
    try {
      const hotelSlug = req.query.hotel as string | undefined;
      const rooms = await ContentService.getRooms(hotelSlug);
      sendSuccess(res, 'Rooms retrieved successfully', rooms);
    } catch (error) {
      logger.error('Error fetching rooms:', error);
      sendError(res, 'Failed to fetch rooms', undefined, 500);
    }
  }

  public static async getRoomByIdOrSlug(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const room = await ContentService.getRoomByIdOrSlug(id);
      if (!room) {
        sendError(res, `Room '${id}' not found`, undefined, 404);
        return;
      }
      sendSuccess(res, 'Room retrieved successfully', room);
    } catch (error) {
      logger.error(`Error fetching room ${req.params.id}:`, error);
      sendError(res, 'Failed to fetch room', undefined, 500);
    }
  }

  public static async createRoom(req: Request, res: Response): Promise<void> {
    try {
      const newRoom = await ContentService.createRoom(req.body);
      sendSuccess(res, 'Room created successfully', newRoom, 201);
    } catch (error) {
      logger.error('Error creating room:', error);
      sendError(res, 'Failed to create room', undefined, 500);
    }
  }

  public static async updateRoom(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updated = await ContentService.updateRoom(id, req.body);
      if (!updated) {
        sendError(res, `Room '${id}' not found`, undefined, 404);
        return;
      }
      sendSuccess(res, 'Room updated successfully', updated);
    } catch (error) {
      logger.error(`Error updating room ${req.params.id}:`, error);
      sendError(res, 'Failed to update room', undefined, 500);
    }
  }

  public static async deleteRoom(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = await ContentService.deleteRoom(id);
      if (!deleted) {
        sendError(res, `Room '${id}' not found`, undefined, 404);
        return;
      }
      sendSuccess(res, 'Room deleted successfully', { id });
    } catch (error) {
      logger.error(`Error deleting room ${req.params.id}:`, error);
      sendError(res, 'Failed to delete room', undefined, 500);
    }
  }

  // ── Packages ──
  public static async getPackages(req: Request, res: Response): Promise<void> {
    try {
      const hotelSlug = req.query.hotel as string | undefined;
      const packages = await ContentService.getPackages(hotelSlug);
      sendSuccess(res, 'Packages retrieved successfully', packages);
    } catch (error) {
      logger.error('Error fetching packages:', error);
      sendError(res, 'Failed to fetch packages', undefined, 500);
    }
  }

  public static async getPackageByIdOrSlug(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const pkg = await ContentService.getPackageByIdOrSlug(id);
      if (!pkg) {
        sendError(res, `Package '${id}' not found`, undefined, 404);
        return;
      }
      sendSuccess(res, 'Package retrieved successfully', pkg);
    } catch (error) {
      logger.error(`Error fetching package ${req.params.id}:`, error);
      sendError(res, 'Failed to fetch package', undefined, 500);
    }
  }

  public static async createPackage(req: Request, res: Response): Promise<void> {
    try {
      const newPkg = await ContentService.createPackage(req.body);
      sendSuccess(res, 'Package created successfully', newPkg, 201);
    } catch (error) {
      logger.error('Error creating package:', error);
      sendError(res, 'Failed to create package', undefined, 500);
    }
  }

  public static async updatePackage(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updated = await ContentService.updatePackage(id, req.body);
      if (!updated) {
        sendError(res, `Package '${id}' not found`, undefined, 404);
        return;
      }
      sendSuccess(res, 'Package updated successfully', updated);
    } catch (error) {
      logger.error(`Error updating package ${req.params.id}:`, error);
      sendError(res, 'Failed to update package', undefined, 500);
    }
  }

  public static async deletePackage(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = await ContentService.deletePackage(id);
      if (!deleted) {
        sendError(res, `Package '${id}' not found`, undefined, 404);
        return;
      }
      sendSuccess(res, 'Package deleted successfully', { id });
    } catch (error) {
      logger.error(`Error deleting package ${req.params.id}:`, error);
      sendError(res, 'Failed to delete package', undefined, 500);
    }
  }

  // ── Gallery ──
  public static async getGallery(req: Request, res: Response): Promise<void> {
    try {
      const hotelSlug = req.query.hotel as string | undefined;
      const category = req.query.category as string | undefined;
      const gallery = await ContentService.getGallery(hotelSlug, category);
      sendSuccess(res, 'Gallery retrieved successfully', gallery);
    } catch (error) {
      logger.error('Error fetching gallery:', error);
      sendError(res, 'Failed to fetch gallery', undefined, 500);
    }
  }

  public static async getGalleryItemById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const item = await ContentService.getGalleryItemById(id);
      if (!item) {
        sendError(res, `Gallery item '${id}' not found`, undefined, 404);
        return;
      }
      sendSuccess(res, 'Gallery item retrieved successfully', item);
    } catch (error) {
      logger.error(`Error fetching gallery item ${req.params.id}:`, error);
      sendError(res, 'Failed to fetch gallery item', undefined, 500);
    }
  }

  public static async createGalleryItem(req: Request, res: Response): Promise<void> {
    try {
      const newItem = await ContentService.createGalleryItem(req.body);
      sendSuccess(res, 'Gallery item created successfully', newItem, 201);
    } catch (error) {
      logger.error('Error creating gallery item:', error);
      sendError(res, 'Failed to create gallery item', undefined, 500);
    }
  }

  public static async updateGalleryItem(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updated = await ContentService.updateGalleryItem(id, req.body);
      if (!updated) {
        sendError(res, `Gallery item '${id}' not found`, undefined, 404);
        return;
      }
      sendSuccess(res, 'Gallery item updated successfully', updated);
    } catch (error) {
      logger.error(`Error updating gallery item ${req.params.id}:`, error);
      sendError(res, 'Failed to update gallery item', undefined, 500);
    }
  }

  public static async deleteGalleryItem(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = await ContentService.deleteGalleryItem(id);
      if (!deleted) {
        sendError(res, `Gallery item '${id}' not found`, undefined, 404);
        return;
      }
      sendSuccess(res, 'Gallery item deleted successfully', { id });
    } catch (error) {
      logger.error(`Error deleting gallery item ${req.params.id}:`, error);
      sendError(res, 'Failed to delete gallery item', undefined, 500);
    }
  }

  // ── Hotels ──
  public static async getHotels(_req: Request, res: Response): Promise<void> {
    try {
      const hotels = await ContentService.getHotels();
      sendSuccess(res, 'Hotels retrieved successfully', hotels);
    } catch (error) {
      logger.error('Error fetching hotels:', error);
      sendError(res, 'Failed to fetch hotels', undefined, 500);
    }
  }

  public static async getHotelBySlug(req: Request, res: Response): Promise<void> {
    try {
      const { slug } = req.params;
      const hotel = await ContentService.getHotelBySlug(slug);
      if (!hotel) {
        sendError(res, `Hotel with slug '${slug}' not found`, undefined, 404);
        return;
      }
      sendSuccess(res, 'Hotel retrieved successfully', hotel);
    } catch (error) {
      logger.error(`Error fetching hotel ${req.params.slug}:`, error);
      sendError(res, 'Failed to fetch hotel', undefined, 500);
    }
  }

  public static async createHotel(req: Request, res: Response): Promise<void> {
    try {
      const newHotel = await ContentService.createHotel(req.body);
      sendSuccess(res, 'Hotel created successfully', newHotel, 201);
    } catch (error: any) {
      logger.error('Error creating hotel:', error);
      sendError(res, error.message || 'Failed to create hotel', undefined, 400);
    }
  }

  public static async updateHotel(req: Request, res: Response): Promise<void> {
    try {
      const { slug } = req.params;
      const updated = await ContentService.updateHotel(slug, req.body);
      if (!updated) {
        sendError(res, `Hotel '${slug}' not found`, undefined, 404);
        return;
      }
      sendSuccess(res, 'Hotel updated successfully', updated);
    } catch (error) {
      logger.error(`Error updating hotel ${req.params.slug}:`, error);
      sendError(res, 'Failed to update hotel', undefined, 500);
    }
  }

  public static async deleteHotel(req: Request, res: Response): Promise<void> {
    try {
      const { slug } = req.params;
      const deleted = await ContentService.deleteHotel(slug);
      if (!deleted) {
        sendError(res, `Hotel '${slug}' not found`, undefined, 404);
        return;
      }
      sendSuccess(res, 'Hotel deleted successfully', { slug });
    } catch (error) {
      logger.error(`Error deleting hotel ${req.params.slug}:`, error);
      sendError(res, 'Failed to delete hotel', undefined, 500);
    }
  }

  // ── Image Upload ──
  public static async uploadImage(req: Request, res: Response): Promise<void> {
    try {
      const { image, filename } = req.body;
      if (!image || typeof image !== 'string') {
        sendError(res, 'Image data (base64) is required', undefined, 400);
        return;
      }

      let ext = 'jpg';
      let base64Data = image;

      if (image.startsWith('data:image/')) {
        const mimeMatch = image.match(/^data:image\/([a-zA-Z0-9+]+);base64,/);
        if (mimeMatch && mimeMatch[1]) {
          ext = mimeMatch[1] === 'jpeg' ? 'jpg' : mimeMatch[1];
          base64Data = image.replace(/^data:image\/[a-zA-Z0-9+]+;base64,/, '');
        }
      }

      const safeBaseName = (filename || 'upload')
        .replace(/\.[^/.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      const uniqueFilename = `${Date.now()}-${safeBaseName}.${ext}`;

      let frontendImagesPath = path.resolve(process.cwd(), '../Frontend/public/images');
      if (!fs.existsSync(frontendImagesPath)) {
        frontendImagesPath = path.resolve(process.cwd(), 'public/images');
      }
      const uploadsDir = path.join(frontendImagesPath, 'uploads');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const filePath = path.join(uploadsDir, uniqueFilename);
      const buffer = Buffer.from(base64Data, 'base64');
      fs.writeFileSync(filePath, buffer);

      const publicUrl = `/images/uploads/${uniqueFilename}`;
      sendSuccess(res, 'Image uploaded successfully', { url: publicUrl, filename: uniqueFilename }, 201);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to upload image';
      logger.error('Error uploading image:', error);
      sendError(res, message, undefined, 500);
    }
  }

  // ── Admin Enquiries / Guest Inquiries ──
  public static async getEnquiries(_req: Request, res: Response): Promise<void> {
    try {
      const { jsonStore } = await import('../storage/jsonStore.js');
      const enquiries = await jsonStore.getEnquiries();
      sendSuccess(res, 'Enquiries retrieved successfully', enquiries);
    } catch (error) {
      logger.error('Error fetching enquiries:', error);
      sendError(res, 'Failed to fetch enquiries', undefined, 500);
    }
  }

  public static async updateEnquiry(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { jsonStore } = await import('../storage/jsonStore.js');
      const updated = await jsonStore.updateEnquiry(id, req.body);
      if (!updated) {
        sendError(res, `Enquiry '${id}' not found`, undefined, 404);
        return;
      }
      sendSuccess(res, 'Enquiry updated successfully', updated);
    } catch (error) {
      logger.error(`Error updating enquiry ${req.params.id}:`, error);
      sendError(res, 'Failed to update enquiry', undefined, 500);
    }
  }

  public static async deleteEnquiry(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { jsonStore } = await import('../storage/jsonStore.js');
      const deleted = await jsonStore.deleteEnquiry(id);
      if (!deleted) {
        sendError(res, `Enquiry '${id}' not found`, undefined, 404);
        return;
      }
      sendSuccess(res, 'Enquiry deleted successfully', { id });
    } catch (error) {
      logger.error(`Error deleting enquiry ${req.params.id}:`, error);
      sendError(res, 'Failed to delete enquiry', undefined, 500);
    }
  }
}
