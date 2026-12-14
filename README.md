# RentEasy — Online Rental Property Listing & Management Platform

Mini Project implementation based on the problem statement:
*"Property owners and tenants often depend on informal channels... The proposed
Rental Property Platform should allow owners to list properties, tenants to
search/filter/book viewings, while administrators verify listings and manage
disputes."*

## Tech Stack (as specified)
| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js + Bootstrap 5 | Component-based, responsive UI |
| Backend | Node.js + Express.js | REST APIs, role-based access |
| Database | MongoDB (Mongoose) | Flexible schema for listings/bookings |
| Auth & Storage | Firebase Auth + Cloud Storage | Secure login, lease document storage |

## Functional requirements covered
- **Property listing management**: images, amenities, pricing (`propertyRoutes.js`, `AddProperty.jsx`)
- **Search & filter** by location, budget, property type (`GET /api/properties`, `SearchFilter.jsx`)
- **Booking/viewing requests** with owner approval workflow (`bookingRoutes.js`, `OwnerDashboard.jsx`)
- **Lease upload + e-signature** support (`leaseRoutes.js`)
- **Notifications** on booking confirmations / lease events (`utils/notify.js` — stubbed, easy to wire to email/FCM)
- **Admin verification** of listings to block fraudulent postings (`adminRoutes.js`, `AdminDashboard.jsx`)
- **Conflict-free concurrent bookings**: atomic `findOneAndUpdate` locking on the property when a lease booking is approved, auto-rejecting other pending requests for the same property (`bookingRoutes.js`)
- **Reporting dashboard**: occupancy rate, price trends by city, listing counts (`GET /api/admin/dashboard`)

## Project structure
```
rental-platform/
├── backend/            Node.js + Express + MongoDB + Firebase Admin
│   ├── config/         db.js, firebase.js
│   ├── models/         User, Property, Booking, Lease
│   ├── middleware/      authMiddleware (Firebase token + RBAC), uploadMiddleware
│   ├── routes/         auth, properties, bookings, leases, admin
│   ├── utils/          storage.js (Firebase upload), notify.js
│   └── server.js
└── frontend/           React + Bootstrap 5
    └── src/
        ├── components/ Navbar, PropertyCard, SearchFilter
        ├── pages/       Home, Login, PropertyList, PropertyDetail,
        │                AddProperty, OwnerDashboard, MyBookings, AdminDashboard
        ├── context/     AuthContext (Firebase user + role)
        ├── api/         axios instance (auto-attaches Firebase ID token)
        └── firebase.js
```

## Setup

### 1. Firebase
Create a Firebase project → enable **Authentication** (Email/Password + Google)
and **Storage**. Generate a service account key for the backend
(Project settings → Service accounts → Generate new private key).

### 2. Backend
```bash
cd backend
cp .env.example .env    # fill in MONGO_URI + Firebase service account values
npm install
npm run dev              # nodemon, http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
cp .env.example .env     # fill in REACT_APP_API_URL + Firebase web config
npm install
npm start                 # http://localhost:3000
```

### 4. First admin user
There's no public "become admin" button by design. After registering a user,
promote them manually in MongoDB:
```js
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```
(or use `PUT /api/admin/users/:id/role` once you already have one admin).

## Notes / next steps
- Notifications are logged server-side (`utils/notify.js`) — swap in
  Nodemailer/FCM without touching route logic.
- E-signature here is a simple "mark as signed" flag; a production build
  would integrate a provider like DocuSign or HelloSign.
- Pagination, image gallery carousels, and map-based search are natural
  follow-ups once the core workflow is validated.
