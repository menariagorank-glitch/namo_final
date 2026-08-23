import { Router } from 'express';
import { ContentController } from '../controllers/content.controller.js';

const router = Router();

// ── Public Hotel Settings ──
router.get('/hotel-settings', ContentController.getHotelSettings);

// ── Public Homepage Content ──
router.get('/homepage', ContentController.getHomepageContent);

// ── Public Rooms ──
router.get('/rooms', ContentController.getRooms);
router.get('/rooms/:id', ContentController.getRoomByIdOrSlug);

// ── Public Packages ──
router.get('/packages', ContentController.getPackages);
router.get('/packages/:id', ContentController.getPackageByIdOrSlug);

// ── Public Gallery ──
router.get('/gallery', ContentController.getGallery);
router.get('/gallery/:id', ContentController.getGalleryItemById);

// ── Public Hotels (Multi-property Stays) ──
router.get('/hotels', ContentController.getHotels);
router.get('/hotels/:slug', ContentController.getHotelBySlug);

export default router;
