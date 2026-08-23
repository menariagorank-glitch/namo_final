# Namo Hotel & Travel — Admin Management Portal

A full-featured, dedicated administrative dashboard frontend for managing hotel website content, rooms inventory, multi-property stays, packages, gallery media, homepage layout, and customer inquiries for **NAMO Hotel & Travel**.

---

## 1. Quick Start / How to Run

### Install Dependencies
```bash
cd Admin
npm install
```

### Start Development Server
```bash
npm run dev
```
The admin panel will launch at: **`http://localhost:5174`** (or next available port).

### Build for Production
```bash
npm run build
```

---

## 2. Authentication & Demo Access

- **Login Route:** `/login`
- **Demo Email:** `admin@namohotels.com`
- **Demo Password:** `admin123`
- A convenient **"Auto-fill Demo Credentials"** button is built into the login screen.
- Authentication tokens and sessions are stored in `localStorage` and protect all dashboard routes.

---

## 3. Available Modules & Features

1. **Executive Dashboard (`/`)**
   - Live metrics summary: Total properties, room inventory, active packages, media count, and customer leads.
   - Quick property cards with room totals and locations.
   - Recent customer booking inquiries with status indicators.
   - Direct quick-action creation modals for Rooms, Packages, and Media.

2. **Properties & Stays Management (`/hotels`)**
   - Manage multi-destination properties:
     - The Kushal Bagh Palace (Udaipur)
     - Sun Hill Resort (Kumbhalgarh)
     - Namo Desert Camp Talai (Jaisalmer)
     - Namo Adventure Camp (Jawai)
     - Pushkar Dhani Resort (Pushkar)
   - Add, edit, and delete properties with full brand details, addresses, and highlight tags.

3. **Rooms Inventory Management (`/rooms`)**
   - List and search all rooms across properties.
   - Filter by Property / Hotel and Status (`Available`, `Booked`, `Under Maintenance`).
   - Switch between **Table View** and **Card Grid View**.
   - Add/Edit room modal with dynamic image URL manager, amenity tags, room dimensions, bed types, and pricing.
   - Delete room with confirmation dialog.

4. **Packages & Special Offers (`/packages`)**
   - Curate experiential tour packages (e.g. Royal Udaipur Heritage Experience, Thar Desert Safari, Jawai Leopard Safari).
   - Filter by property and active/inactive status.
   - Inclusions list manager with interactive addition and removal.
   - Featured on Homepage toggle.
   - Full CRUD support with validation.

5. **Media & Gallery Library (`/gallery`)**
   - High-resolution photo gallery grid with live previews.
   - Category filtering tabs: *Palace, Gardens, Pool, Dining, Desert, Wilderness, Events, Rooms*.
   - Copy Image URL helper button.
   - Add, edit captions/alt text, and delete media assets.

6. **Customer Inquiries & Leads (`/enquiries`)**
   - Review incoming booking requests and guest details.
   - Filter by status: *New, Contacted, Confirmed, Closed*.
   - Direct **1-click WhatsApp Guest**, **Call Phone**, and **Send Email** action buttons.
   - Internal staff notes editor for tracking communications and quoted prices.

7. **Homepage Content Editor (`/homepage`)**
   - Tabbed editor for:
     - **Hero & Slides:** Headline, subtitle, and dynamic carousel slides (image, title, link).
     - **About Brand Story:** Kicker, main heading, photo, and multiple narrative paragraphs.
     - **Key Metrics / Stats:** Values and labels (e.g. 5+ Properties, 10k+ Guests).
     - **Featured Showcases:** Interactive checkboxes to select which rooms and packages appear on the public homepage.
     - **Curated Experiences:** Add and edit heritage, leisure, adventure, and dining experiences.

8. **Global Hotel Settings (`/hotel-settings`)**
   - Brand name, tagline, official website.
   - Central contact phone, WhatsApp concierge number, email, and physical address.
   - Standard check-in and check-out policies.
   - Google Maps iframe embed URL.
   - Social media links (Facebook, Instagram, Twitter, YouTube, WhatsApp).

9. **System & API Configuration (`/settings`)**
   - API Base URL configuration.
   - Admin Authorization Key / Bearer token configuration.
   - **Live Backend REST Connection Tester:** Real-time health check with latency measurement.
   - **Local Mock Storage vs Live API Toggle:** Seamlessly switch between persistent in-browser storage and live Express backend.
   - **Reset to Default Seed Data:** Restore original rich Rajasthan dataset at any time.

---

## 4. Architecture & Dual-Mode API Service

The application implements a dedicated service layer in `src/services/adminApi.ts`.

### Dual-Mode Capability:
- **Live REST Backend Mode (Default):**
  - Performs direct HTTP `fetch` requests to `http://localhost:5000/api` with configured `Authorization: Bearer <ADMIN_API_KEY>` and `x-admin-key: <ADMIN_API_KEY>` headers.
  - Changes instantly persist to the backend data store and appear on the public website.
- **Mock / Local Storage Mode (Optional Fallback):**
  - Can be activated in `/settings` or via `VITE_USE_MOCK_API=true`.
  - Uses `src/services/storage.ts` with browser `localStorage`.
  - Fully pre-seeded with complete authentic Rajasthan heritage data (`src/services/seedData.ts`).

### API Endpoints Supported:
- `GET /api/hotel-settings` & `PUT /api/admin/hotel-settings`
- `GET /api/homepage` & `PUT /api/admin/homepage`
- `GET /api/rooms` & `POST /api/admin/rooms`, `PUT /api/admin/rooms/:id`, `DELETE /api/admin/rooms/:id`
- `GET /api/packages` & `POST /api/admin/packages`, `PUT /api/admin/packages/:id`, `DELETE /api/admin/packages/:id`
- `GET /api/gallery` & `POST /api/admin/gallery`, `PUT /api/admin/gallery/:id`, `DELETE /api/admin/gallery/:id`
- `GET /api/hotels` & `POST /api/admin/hotels`, `PUT /api/admin/hotels/:slug`, `DELETE /api/admin/hotels/:slug`

---

## 5. Environment Variables

Create an `.env` file in `Admin/` if you want to override defaults:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_ADMIN_API_KEY=your_admin_api_key_here
VITE_USE_MOCK_API=false
```
*(Note: These can also be configured dynamically from the in-app `/settings` screen at runtime).*
