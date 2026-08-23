# NAMO Hotel & Travel — API Documentation for Future Admin Panel

This document outlines the API specifications and contract for the NAMO Hotel & Travel website backend, designed to interface with a future standalone Admin Panel frontend.

---

## 1. Overview & Architecture

```
┌────────────────────────────────────────────────────────┐
│               Main Website Frontend                     │
│  (React 18 + Vite, Consumer of Public Read APIs)        │
└─────────────────────────┬──────────────────────────────┘
                          │
                          │ GET /api/rooms, /api/homepage, etc.
                          ▼
┌────────────────────────────────────────────────────────┐
│                  Backend API Engine                    │
│    (Node.js + Express + TypeScript + Zod Validation)    │
│  - Public Read Routes:   /api/* & /api/v1/*            │
│  - Protected Admin Routes: /api/admin/* & /api/v1/admin/*│
│  - Store / DB: Resilient JSON / Mongo / Atlas Ready    │
└─────────────────────────▲──────────────────────────────┘
                          │
                          │ POST / PUT / DELETE (Protected by Bearer Token)
                          │
┌─────────────────────────┴──────────────────────────────┐
│           Future Separate Admin Panel Frontend         │
│          (Dashboard, Room / Package / Gallery CMS)     │
└────────────────────────────────────────────────────────┘
```

### Base URLs
- **Local Development**: `http://localhost:5000/api` (or `http://localhost:5000/api/v1`)
- **Production**: `https://<your-backend-domain>/api` (or `/api/v1`)

---

## 2. Authentication & Admin Protection

All write endpoints under `/api/admin/*` and `/api/v1/admin/*` are protected by the `requireAdminAuth` middleware.

### Required Environment Variable Setup

To access protected admin endpoints, configure `ADMIN_API_KEY` in `backend/.env`:

```env
PORT=5000
ADMIN_API_KEY=change_this_to_a_strong_secret_key
```

- **Environment Variable**: `ADMIN_API_KEY` in `backend/.env`.
- **Security Rule**: Do not hardcode API keys or secrets in source files or version-controlled code. Always use environment variables.

### Authorization Headers

Admin API clients must send the API key in either of the following headers on all mutation requests:

1. **Authorization Bearer Header (Standard)**:
```http
Authorization: Bearer change_this_to_a_strong_secret_key
```

2. **Custom Admin Key Header**:
```http
x-admin-key: change_this_to_a_strong_secret_key
```
*(Also accepts `x-api-key: change_this_to_a_strong_secret_key`)*

### Authentication Error Responses

- **Missing Server Configuration (500 Internal Server Error)**:
  If `ADMIN_API_KEY` is not set or is empty in the server's environment variables, the server rejects requests with a clear error:
  ```json
  {
    "success": false,
    "message": "Server configuration error: ADMIN_API_KEY is not configured in server environment variables."
  }
  ```

- **Missing or Invalid API Key (401 Unauthorized)**:
  If the request provides an invalid or missing token:
  ```json
  {
    "success": false,
    "message": "Unauthorized: Valid admin API authorization token or x-admin-key header required to access this endpoint"
  }
  ```

### Future Integration
The `requireAdminAuth` middleware in `backend/src/middleware/adminAuth.middleware.ts` is structured so JWT authentication or session tokens can replace this token check seamlessly.

---

## 3. Public Read Endpoints (Main Website & Admin)

### 3.1 Hotel Settings
* **`GET /api/hotel-settings`**
* **Description**: Returns hotel brand settings, contact phone, email, address, WhatsApp number, and social links.
* **Response**: `200 OK`
```json
{
  "success": true,
  "message": "Hotel settings retrieved successfully",
  "data": {
    "hotelName": "NAMO HOTEL & TRAVEL",
    "brandTagline": "Royal Heritage, Hilltop Serenity & Wilderness Camps Across Rajasthan",
    "phone": "+91 86902 78979",
    "email": "namohotelandtravel@gmail.com",
    "address": "The Kushal Bagh Palace, Savina, Udaipur, Rajasthan 313002",
    "whatsAppNumber": "918690278979",
    "websiteUrl": "https://www.namohotelsandtravel.com",
    "socialLinks": {
      "facebook": "https://facebook.com/namohotel",
      "instagram": "https://instagram.com/namohotel",
      "whatsapp": "https://wa.me/918690278979"
    },
    "mapEmbedUrl": "https://www.google.com/maps/embed?...",
    "checkInTime": "12:00 PM",
    "checkOutTime": "10:00 AM"
  }
}
```

---

### 3.2 Homepage Content
* **`GET /api/homepage`**
* **Description**: Returns hero slides, about section text, portfolio stats, experiences, and destinations.
* **Response**: `200 OK`
```json
{
  "success": true,
  "message": "Homepage content retrieved successfully",
  "data": {
    "heroTitle": "A Legacy of Royal Grandeur & Wilderness in Rajasthan",
    "heroSubtitle": "Curated Heritage Palaces, Hill Resorts & Luxury Desert Camps Across Royal India",
    "heroSlides": [
      {
        "id": 0,
        "image": "/images/kushal-bagh-palace.jpg",
        "alt": "The Kushal Bagh Palace",
        "location": "The Kushal Bagh Palace",
        "sub": "Udaipur, Rajasthan",
        "link": "/hotels/kushal-bagh-palace"
      }
    ],
    "aboutHeading": "A Legacy of Royal Hospitality in Rajasthan",
    "aboutKicker": "About NAMO",
    "aboutText": [
      "NAMO Hotel & Travel is a distinguished multi-property hospitality group..."
    ],
    "portfolioStats": [
      { "value": "5+", "label": "Properties" },
      { "value": "10k+", "label": "Happy Guests" }
    ],
    "experiences": [],
    "destinations": []
  }
}
```

---

### 3.3 Rooms
* **`GET /api/rooms`**
  - **Query Parameters**: `?hotel=<hotelSlug>` (optional)
  - **Description**: Returns all rooms, optionally filtered by hotel property.
* **`GET /api/rooms/:id`**
  - **Path Parameters**: `id` (room ID or slug)
  - **Description**: Returns a single room by ID or slug.
* **Response**: `200 OK`
```json
{
  "success": true,
  "message": "Rooms retrieved successfully",
  "data": [
    {
      "id": "kushal-super-deluxe",
      "name": "Super Deluxe Room",
      "slug": "kushal-super-deluxe",
      "hotelSlug": "kushal-bagh-palace",
      "price": 4999,
      "originalPrice": 6500,
      "currency": "INR",
      "description": "Palatial super deluxe room featuring plush bedding...",
      "images": ["/images/Home/super delux.png"],
      "amenities": ["AC", "Free WiFi", "King Bed", "Palace View", "Mini Bar"],
      "maxGuests": 3,
      "bedType": "1 King Bed",
      "size": "380 sq.ft",
      "countBadge": "Super Deluxe Room",
      "badge": "Popular",
      "status": "available"
    }
  ]
}
```

---

### 3.4 Packages & Offers
* **`GET /api/packages`**
  - **Query Parameters**: `?hotel=<hotelSlug>` (optional)
* **`GET /api/packages/:id`**
* **Response**: `200 OK`
```json
{
  "success": true,
  "message": "Packages retrieved successfully",
  "data": [
    {
      "id": "pkg-royal-udaipur",
      "title": "Royal Udaipur Heritage Experience",
      "slug": "royal-udaipur-heritage-experience",
      "hotelSlug": "kushal-bagh-palace",
      "price": 11999,
      "originalPrice": 15500,
      "currency": "INR",
      "description": "A 2-Night / 3-Day royal palace getaway...",
      "includedItems": [
        "2 Nights Palatial Accommodation",
        "Daily Royal Breakfast & Dinner",
        "Poolside Candlelit Dinner"
      ],
      "image": "/images/kushalbagh-gallery/kushal-poolside-dining.png",
      "duration": "3 Days / 2 Nights",
      "status": "active",
      "featured": true
    }
  ]
}
```

---

### 3.5 Gallery
* **`GET /api/gallery`**
  - **Query Parameters**: `?hotel=<hotelSlug>&category=<category>` (optional)
* **`GET /api/gallery/:id`**
* **Response**: `200 OK`
```json
{
  "success": true,
  "message": "Gallery retrieved successfully",
  "data": [
    {
      "id": "g1",
      "url": "/images/home-gallery/gallery-1.png",
      "title": "The Kushal Bagh Palace",
      "alt": "The Kushal Bagh Palace — Royal Suite & Bedroom",
      "category": "Palace",
      "hotelSlug": "kushal-bagh-palace"
    }
  ]
}
```

---

### 3.6 Hotel Properties (Multi-Property)
* **`GET /api/hotels`**
* **`GET /api/hotels/:slug`**
* **Response**: `200 OK`
```json
{
  "success": true,
  "message": "Hotel retrieved successfully",
  "data": {
    "slug": "kushal-bagh-palace",
    "name": "The Kushal Bagh Palace",
    "tagline": "Royal Heritage Hotel in Udaipur",
    "propertyType": "Heritage Property",
    "propertyTypeIcon": "fa-solid fa-crown",
    "location": "Savina, Udaipur, Rajasthan",
    "city": "Udaipur",
    "heroImage": "/images/kushalbagh-gallery/kushal-palace-night-architecture.png",
    "aboutImage": "/images/kushalbagh-gallery/kushal-lawn-garden.png",
    "address": "The Kushal Bagh Palace, Savina, Udaipur, Rajasthan 313002",
    "phone": "+91 86902 78979",
    "email": "namohotelandtravel@gmail.com",
    "rooms": [],
    "amenities": [],
    "gallery": []
  }
}
```

---

## 4. Protected Admin Write Endpoints

All admin endpoints require `Authorization: Bearer <ADMIN_API_KEY>` or `x-admin-key: <ADMIN_API_KEY>`.

### 4.1 Update Hotel Settings
* **`PUT /api/admin/hotel-settings`**
* **Request Body**:
```json
{
  "hotelName": "NAMO HOTEL & TRAVEL",
  "phone": "+91 86902 78979",
  "email": "namohotelandtravel@gmail.com",
  "address": "The Kushal Bagh Palace, Savina, Udaipur, Rajasthan 313002",
  "whatsAppNumber": "918690278979",
  "socialLinks": {
    "facebook": "https://facebook.com/namohotel",
    "instagram": "https://instagram.com/namohotel",
    "whatsapp": "https://wa.me/918690278979"
  }
}
```
* **Response**: `200 OK`

---

### 4.2 Update Homepage Content
* **`PUT /api/admin/homepage`**
* **Request Body**:
```json
{
  "heroTitle": "A Legacy of Royal Grandeur & Wilderness in Rajasthan",
  "heroSubtitle": "Curated Heritage Palaces, Hill Resorts & Luxury Desert Camps Across Royal India",
  "heroSlides": [
    {
      "id": 0,
      "image": "/images/kushal-bagh-palace.jpg",
      "alt": "The Kushal Bagh Palace",
      "location": "The Kushal Bagh Palace",
      "sub": "Udaipur, Rajasthan"
    }
  ]
}
```
* **Response**: `200 OK`

---

### 4.3 Room Management

#### Create Room
* **`POST /api/admin/rooms`**
* **Request Body**:
```json
{
  "name": "Maharaja Luxury Suite",
  "slug": "maharaja-luxury-suite",
  "hotelSlug": "kushal-bagh-palace",
  "price": 6999,
  "originalPrice": 8999,
  "currency": "INR",
  "description": "Ultra luxurious suite with private terrace and lake views.",
  "images": ["/images/kushalbagh-gallery/kushal-luxury-bedroom.png"],
  "amenities": ["AC", "Free WiFi", "King Bed", "Terrace", "Butler Service"],
  "maxGuests": 4,
  "bedType": "1 King Bed + Sitting Area",
  "size": "500 sq.ft",
  "status": "available"
}
```
* **Response**: `201 Created`

#### Update Room
* **`PUT /api/admin/rooms/:id`**
* **Request Body**: (Partial room fields)
```json
{
  "price": 5499,
  "originalPrice": 7000,
  "status": "available"
}
```
* **Response**: `200 OK`

#### Delete Room
* **`DELETE /api/admin/rooms/:id`**
* **Response**: `200 OK`
```json
{
  "success": true,
  "message": "Room deleted successfully",
  "data": { "id": "maharaja-luxury-suite" }
}
```

---

### 4.4 Packages Management

#### Create Package
* **`POST /api/admin/packages`**
* **Request Body**:
```json
{
  "title": "Romantic Udaipur 3-Day Honeymoon",
  "slug": "romantic-udaipur-honeymoon",
  "hotelSlug": "kushal-bagh-palace",
  "price": 14999,
  "originalPrice": 18000,
  "description": "Candlelit dinners, luxury palace suite, and lake cruise.",
  "includedItems": [
    "2 Nights Heritage Suite Stay",
    "Private Poolside Candlelit Dinner",
    "Complimentary Wine & High Tea"
  ],
  "image": "/images/kushalbagh-gallery/kushal-poolside-dining.png",
  "duration": "3 Days / 2 Nights",
  "status": "active",
  "featured": true
}
```
* **Response**: `201 Created`

#### Update Package
* **`PUT /api/admin/packages/:id`**

#### Delete Package
* **`DELETE /api/admin/packages/:id`**

---

### 4.5 Gallery Management

#### Create Gallery Image
* **`POST /api/admin/gallery`**
* **Request Body**:
```json
{
  "url": "/images/kushalbagh-gallery/kushal-palace-facade-dusk.png",
  "title": "Palace Illumination",
  "alt": "The Kushal Bagh Palace Illumination at Dusk",
  "category": "Palace",
  "hotelSlug": "kushal-bagh-palace"
}
```
* **Response**: `201 Created`

#### Update Gallery Image
* **`PUT /api/admin/gallery/:id`**

#### Delete Gallery Image
* **`DELETE /api/admin/gallery/:id`**

---

### 4.6 Hotel Properties Management

#### Create Hotel
* **`POST /api/admin/hotels`**

#### Update Hotel
* **`PUT /api/admin/hotels/:slug`**

#### Delete Hotel
* **`DELETE /api/admin/hotels/:slug`**

---

## 5. Notes for Building the Future Admin Panel

1. **State Management**: The separate admin panel can fetch all properties, rooms, packages, settings, and enquiries via these endpoints.
2. **CORS Configuration**: The backend already allows requests from `http://localhost:5173`, `http://localhost:3000`, `http://127.0.0.1:5173`, and any origin configured via `FRONTEND_URL`. For the admin panel, add its port/domain to `allowedOrigins` in `backend/src/server.ts` or set `ADMIN_FRONTEND_URL`.
3. **Data Persistence**: All updates via admin write APIs are immediately saved to `backend/data/store.json` (and automatically reflected across the main website).
4. **Enquiry Leads**: The admin panel can also inspect enquiries at `GET /api/enquiry` or `/api/v1/enquiry` (with WhatsApp status indicators).
