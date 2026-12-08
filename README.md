# SwiftParcel — Courier Booking & Tracking System

**Student Name:** Charmi Desai  
**Enrollment Number:** 24CE023  
**University:** CHARUSAT (CSPIT, Semester 5)  
**Subject:** ITUE301 — Advanced Web Development Frameworks  
**Examination Set:** A (Academic Year 2026–27)

SwiftParcel is a full-stack courier booking, hub management, and shipment tracking platform built with React + Vite, Node.js + Express, and MongoDB + Mongoose. Customers can register, log in, estimate parcel charges live, book deliveries from operational dispatch hubs, filter and cancel `booked` shipments, while agents/admins manage hub availability and advance delivery stages sequentially.

---

## Technology Stack

- **Frontend:** React.js (v18) + Vite, React Router DOM v6, CSS, Fetch API
- **Backend:** Node.js + Express.js
- **Database:** MongoDB + Mongoose
- **Authentication & Security:** JWT (`jsonwebtoken`, 1h expiry), `bcrypt`
- **Caching:** `node-cache` (60s TTL)
- **Background Processing:** Node.js `EventEmitter`

---

## Folder Structure

```text
itue301-exam-24CE023-A/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── MyParcelsPage.jsx
│   │   │   └── AgentPanel.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── style.css
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── config/db.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── requestLogger.js
│   │   ├── validateParcel.js
│   │   └── errorHandler.js
│   ├── events/parcelEvents.js
│   ├── listeners/notificationListener.js
│   ├── seed/seedHubs.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── README.md
└── 24CE023_SetA_Report.pdf
```

---

## Setup & Run Instructions

### 1. MongoDB Configuration

Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or configure a MongoDB Atlas connection string in `backend/.env`).

Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel_24CE023
JWT_SECRET=your_super_secret_jwt_key_change_in_production
```

Seed the hubs collection (seeds 4 hubs, including 1 non-operational hub):

```bash
cd backend
npm install
node seed/seedHubs.js
```

### 2. Backend Installation & Run

```bash
cd backend
npm install
node server.js
```

Backend runs on `http://localhost:5000`.

### 3. Frontend Installation & Run

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

Run dev server and production build:

```bash
cd frontend
npm install
npm run dev
npm run build
```

Frontend runs on `http://localhost:5173`.

---

## REST API Endpoints

| # | Method | Endpoint | Access | Description |
|---|--------|----------|--------|-------------|
| 1 | `POST` | `/api/v1/auth/register` | Public | Registers a new customer (always forces `role: 'customer'`) |
| 2 | `POST` | `/api/v1/auth/login` | Public | Authenticates user and returns 1-hour JWT |
| 3 | `GET` | `/api/v1/hubs` | Public | Lists all hubs (cached 60s via `node-cache`, returns `X-Cache` header) |
| 4 | `PATCH` | `/api/v1/hubs/:id` | Agent / Admin | Updates hub details/operational flag & invalidates cache |
| 5 | `POST` | `/api/v1/parcels` | Authenticated | Books a parcel, computes charge server-side, emits `parcel-booked` |
| 6 | `GET` | `/api/v1/parcels` | Agent / Admin | Lists all parcels newest-first with populated origin hub and customer |
| 7 | `GET` | `/api/v1/parcels/my` | Authenticated | Fetches customer's parcels newest-first with populated origin hub |
| 8 | `PATCH` | `/api/v1/parcels/:id/cancel` | Owner / Admin | Cancels a parcel only if current status is `booked` |
| 9 | `PATCH` | `/api/v1/parcels/:id/status` | Agent / Admin | Advances parcel status sequentially (`booked` → `in-transit` → `out-for-delivery` → `delivered`) |
| 10 | `GET` | `/api/v1/health` | Public | Health check endpoint returning service status |

---

## Richardson Maturity Model (RMM) Level

**Level 2 — HTTP Verbs & Status Codes**  
The SwiftParcel API models domain resources using plural nouns (`/api/v1/hubs`, `/api/v1/parcels`), uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) with distinct HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), and does not implement full HATEOAS hypermedia links (Level 3).

---

## Lazy Loading Bundle-Size Comparison (`AgentPanel`)

Measured from `npm.cmd run build` (`vite v6.4.6`):

| Build Mode | Main Entry Chunk Size | Separate `AgentPanel` Chunk | Notes |
|------------|-----------------------|-----------------------------|-------|
| Without `React.lazy` (Baseline) | Not separately built (unavailable) | None (bundled in main) | Baseline build without code-splitting was not executed |
| With `React.lazy` + `Suspense` | `179.43 kB` (gzip `58.25 kB`) | `3.65 kB` (gzip `1.44 kB`) | `dist/assets/AgentPanel-BpmplIbN.js` split cleanly (`dist/assets/index-DIKSKj3f.js`) |

---

## Hub Cache Timing (`node-cache`, TTL = 60s)

| Trial | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) | Notes |
|-------|----------------------|---------------------|-------|
| Trial 1 | `147.52 ms` (route: `145 ms`) | `3.90 ms` (route: `2 ms`) | Measured locally against MongoDB (`127.0.0.1:27017`) |
| Trial 2 | Pending manual Postman run | Pending manual Postman run | — |
| Trial 3 | Pending manual Postman run | Pending manual Postman run | — |
| **Average** | Pending 3-trial run | Pending 3-trial run | In-memory cache avoids MongoDB round-trip and BSON parsing |

---

## Scaling Analysis

`node-cache` stores cached hub records inside each individual Node.js process memory, so running multiple backend instances causes cache divergence and stale reads unless replaced with a shared distributed cache such as **Redis**. Similarly, the in-process Node.js `EventEmitter` only dispatches `parcel-booked` events within the same process and cannot distribute background notification jobs across multiple servers; a durable message broker such as **RabbitMQ** (or Kafka/BullMQ) should be used instead. Keeping the Express REST API stateless using JWTs (with no server-side session storage) allows any number of backend instances to sit behind a load balancer and scale horizontally.

---

## Postman Collection Import & Usage

Import `SwiftParcel_Postman_Collection.json` into Postman (`File → Import`):

1. Ensure MongoDB is running, hubs are seeded (`node seed/seedHubs.js`), and the backend is running (`node server.js` on `http://localhost:5000`).
2. Collection variables included: `baseUrl` (`http://localhost:5000`), `token`, `hubId`, and `parcelId`.
3. Run **Authentication → Register Customer** or **Login** (auto-populates `{{token}}`).
4. Run **Hubs → Get All Hubs** twice to inspect `X-Cache: MISS` then `X-Cache: HIT` (auto-populates `{{hubId}}`).
5. Run **Parcels → Book a Parcel** (auto-populates `{{parcelId}}`), **Get Customer Parcels**, **Cancel Parcel**, and (with an agent/admin token) **Get All Parcels**, **Update Parcel Status**, and **Update Hub Operational Status**.
