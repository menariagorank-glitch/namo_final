import { Router } from 'express';
import { ContentController } from '../controllers/content.controller.js';
import { requireAdminAuth } from '../middleware/adminAuth.middleware.js';
import { validateRequest } from '../middleware/validation.middleware.js';
import {
  roomSchema,
  updateRoomSchema,
  packageSchema,
  updatePackageSchema,
  galleryItemSchema,
  updateGalleryItemSchema,
  hotelSettingsSchema,
  homepageContentSchema,
  hotelSchema,
  updateHotelSchema,
} from '../validators/content.validator.js';

const router = Router();

// Apply admin authentication protection to ALL routes in this router
router.use(requireAdminAuth);

// ── Admin Hotel Settings ──
router.put(
  '/hotel-settings',
  validateRequest(hotelSettingsSchema),
  ContentController.updateHotelSettings
);

// ── Admin Homepage Content ──
router.put(
  '/homepage',
  validateRequest(homepageContentSchema),
  ContentController.updateHomepageContent
);

// ── Admin Rooms ──
router.post(
  '/rooms',
  validateRequest(roomSchema),
  ContentController.createRoom
);
router.put(
  '/rooms/:id',
  validateRequest(updateRoomSchema),
  ContentController.updateRoom
);
router.delete(
  '/rooms/:id',
  ContentController.deleteRoom
);

// ── Admin Packages ──
router.post(
  '/packages',
  validateRequest(packageSchema),
  ContentController.createPackage
);
router.put(
  '/packages/:id',
  validateRequest(updatePackageSchema),
  ContentController.updatePackage
);
router.delete(
  '/packages/:id',
  ContentController.deletePackage
);

// ── Admin Gallery ──
router.post(
  '/gallery',
  validateRequest(galleryItemSchema),
  ContentController.createGalleryItem
);
router.put(
  '/gallery/:id',
  validateRequest(updateGalleryItemSchema),
  ContentController.updateGalleryItem
);
router.delete(
  '/gallery/:id',
  ContentController.deleteGalleryItem
);

// ── Admin Hotels (Multi-property Stays) ──
router.post(
  '/hotels',
  validateRequest(hotelSchema),
  ContentController.createHotel
);
router.put(
  '/hotels/:slug',
  validateRequest(updateHotelSchema),
  ContentController.updateHotel
);
router.delete(
  '/hotels/:slug',
  ContentController.deleteHotel
);

// ── Admin Image Upload ──
router.post(
  '/upload',
  ContentController.uploadImage
);

// ── Admin Enquiries / Guest Inquiries ──
router.get(
  '/enquiries',
  ContentController.getEnquiries
);
router.put(
  '/enquiries/:id',
  ContentController.updateEnquiry
);
router.delete(
  '/enquiries/:id',
  ContentController.deleteEnquiry
);

export default router;
