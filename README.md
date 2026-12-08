# SwiftParcel — Courier Booking & Tracking System

**Student ID:** 24CE023  
**University:** CHARUSAT  
**Subject:** ITUE301 — Advanced Web Development Frameworks  
**Examination Set:** A  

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
| 6 | `GET` | `/api/v1/parcels/my` | Authenticated | Fetches customer's parcels newest-first with populated origin hub |
| 7 | `PATCH` | `/api/v1/parcels/:id/cancel` | Owner / Admin | Cancels a parcel only if current status is `booked` |
| 8 | `PATCH` | `/api/v1/parcels/:id/status` | Agent / Admin | Advances parcel status sequentially (`booked` → `in-transit` → `out-for-delivery` → `delivered`) |

---

## Richardson Maturity Model (RMM) Level

**Level 2 — HTTP Verbs & Status Codes**  
The SwiftParcel API models domain resources using plural nouns (`/api/v1/hubs`, `/api/v1/parcels`), uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) with distinct HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), and does not implement full HATEOAS hypermedia links (Level 3).

---

## Lazy Loading Bundle-Size Comparison (`AgentPanel`)

Measured from `npm run build` (`vite v6.4.6`):

| Build Mode | Main Entry Chunk Size | Separate `AgentPanel` Chunk | Notes |
|------------|-----------------------|-----------------------------|-------|
| Without `React.lazy` (Baseline) | Pending (not separately built) | None (bundled in main) | Baseline build not executed |
| With `React.lazy` + `Suspense` | `177.61 kB` (gzip `57.83 kB`) | `3.20 kB` (gzip `1.31 kB`) | `dist/assets/AgentPanel-ChCQ7paQ.js` split cleanly (`dist/assets/index-BnLj11Ar.js`) |

---

## Hub Cache Timing (`node-cache`, TTL = 60s)

Measured locally against `GET /api/v1/hubs` on running Express + MongoDB (`127.0.0.1:27017`):

| Request | `X-Cache` Header | Observed Response Time | Source |
|---------|------------------|------------------------|--------|
| 1st `GET /api/v1/hubs` | `MISS` | `147.52 ms` (server route: `145 ms`) | MongoDB query |
| 2nd `GET /api/v1/hubs` | `HIT` | `3.90 ms` (server route: `2 ms`) | In-memory `node-cache` |

---

## Scaling Analysis

`node-cache` stores cached hub records inside each individual Node.js process memory, so running multiple backend instances causes cache divergence and stale reads unless replaced with a shared distributed cache such as **Redis**. Similarly, the in-process Node.js `EventEmitter` only dispatches `parcel-booked` events within the same process and cannot distribute background notification jobs across multiple servers; a durable message broker such as **RabbitMQ** (or Kafka/BullMQ) should be used instead. Keeping the Express REST API stateless using JWTs (with no server-side session storage) allows any number of backend instances to sit behind a load balancer and scale horizontally.
