# LabReserve — Smart Laboratory & Equipment Reservation System

LabReserve is a full-stack MERN (MongoDB, Express, React, Node.js) web application for managing college laboratory and equipment reservations. Students and faculty can browse laboratories and equipment, submit reservation requests for a date and time slot, and track approvals. Administrators maintain the laboratory and equipment catalogue and approve or reject incoming booking requests. Booking rules (capacity, availability, equipment condition, and time-slot overlap prevention) are enforced by the backend, so the same rules apply regardless of which client submits a request.

---

## Table of Contents

1. [Project Overview and Problem Statement](#1-project-overview-and-problem-statement)
2. [Key Features](#2-key-features)
3. [Technology Stack](#3-technology-stack)
4. [System Architecture](#4-system-architecture)
5. [Authentication and Role-Based Access](#5-authentication-and-role-based-access)
6. [Booking Workflow](#6-booking-workflow)
7. [API Reference](#7-api-reference)
8. [Prerequisites](#8-prerequisites)
9. [Installation (Windows)](#9-installation-windows)
10. [Environment Variables](#10-environment-variables)
11. [Running the Application](#11-running-the-application)
12. [Creating the Administrator Account](#12-creating-the-administrator-account)
13. [Testing Performed and Known Limitations](#13-testing-performed-and-known-limitations)
14. [Screenshots](#14-screenshots)
15. [AI-Assisted Development Experience](#15-ai-assisted-development-experience)
16. [Future Improvements](#16-future-improvements)

---

## 1. Project Overview and Problem Statement

College laboratories are shared, limited resources. Research equipment, practical sessions, and project work must be scheduled so that multiple classes and project teams do not clash over the same room or the same instrument at the same time. In many institutions this coordination is still done manually — through registers, spreadsheets, or messages to a lab in-charge — which leads to double bookings, idle equipment, unclear accountability for equipment condition, and no reliable record of who used a laboratory and when.

LabReserve addresses this problem with a single web system that provides:

- A searchable catalogue of laboratories (location, capacity) and equipment (quantity, condition).
- A reservation workflow in which students and faculty request a laboratory or a specific piece of equipment for a defined date and time slot.
- Administrator review of every request, with conflict detection so two approved reservations cannot overlap in the same laboratory or on the same equipment.
- Role-based accounts (student, faculty, administrator) with JWT authentication. Students and faculty can only see and control their own bookings, while administrators can view all bookings across the system.
- Booking records for every request, tracking its status (`pending`, `approved`, `rejected`, `cancelled`), the requesting user, laboratory and optional equipment, date and time slot, participant count, and administrator remarks — providing a clear history of reservation activity.

## 2. Key Features

### Students and Faculty

- Register an account and log in securely (passwords hashed with bcrypt).
- Browse all laboratories with building, room number, capacity, and availability status (`/labs`).
- Browse all equipment with quantity, condition (`good` / `maintenance` / `damaged`), and availability (`/equipment`), with search and condition filters.
- Create a booking request from **My Bookings** (`/my-bookings`): choose a laboratory, optionally select equipment belonging to that laboratory, set the date, start/end time, participant count, title, and description.
- View your own bookings with live statuses and administrator remarks, see personalised counts on the Dashboard, and cancel any of your bookings that are still `pending`.

### Administrators

- Manage laboratories: create, edit, and delete labs with unique codes, buildings, room numbers, capacities, and availability flags (`/admin/labs`).
- Manage equipment: create, edit, and delete equipment assigned to a laboratory, with quantity, condition, and availability (`/admin/equipment`). Equipment codes are unique within a laboratory.
- Review every booking request across the system (`/admin/bookings`), filter by status, and **approve or reject** each pending request with optional remarks.
- Approval is guarded by the backend: it re-checks laboratory/equipment availability and condition, participant capacity, expiry, and time-slot conflicts before a booking becomes `approved`.

## 3. Technology Stack

| Layer | Technology | Version (from `package.json`) |
|---|---|---|
| Frontend framework | React | ^19.3.1 |
| Frontend tooling | Vite with `@vitejs/plugin-react` | Vite ^8.4.0 |
| Routing | React Router DOM | ^7.18.7 |
| Frontend state | React Context (`AuthContext`) | Built-in |
| Frontend styling | Plain CSS (`index.css` + per-page stylesheets) | — |
| Backend framework | Express | ^5.3.0 |
| Backend runtime | Node.js (ES modules, `"type": "module"`) | — |
| Database / ODM | MongoDB with Mongoose | Mongoose ^9.13.4 |
| Authentication | JSON Web Tokens (`jsonwebtoken`) | ^9.0.3 |
| Password hashing | bcryptjs | ^3.0.3 |
| Middleware/utilities | `cors`, `dotenv` | ^2.8.6 / ^18.0.10 |
| Development | `nodemon` (backend), ESLint flat config (frontend) | ^3.1.14 / ^10.15.0 |

The frontend is a React single-page application served by Vite in development. It communicates with the Express API over HTTP/JSON; the API base URL is currently defined in `client/src/api/api.js`.

## 4. System Architecture

LabReserve follows a layered architecture on the server and a component/page structure on the client:

```text
Browser (React SPA)
   │  fetch() with Authorization: Bearer <JWT>
   ▼
Express app (server/app.js)
   ├── JSON parsing + CORS middleware
   ├── /api/auth        → routes/authRoutes.js      → controllers/authController.js
   ├── /api/labs        → routes/labRoutes.js       → controllers/labController.js
   ├── /api/equipment   → routes/equipmentRoutes.js → controllers/equipmentController.js
   ├── /api/bookings    → routes/bookingRoutes.js   → controllers/bookingController.js
   ├── protect + authorizeRoles middleware (server/middleware/authMiddleware.js)
   └── Centralised error handler (generic 500 response)
   │
   ▼
Mongoose models (server/models/) ──► MongoDB
```

- **Routes** declare HTTP methods and attach route-level guards (e.g. `protect`, `authorizeRoles('admin')`) before delegating to controllers.
- **Controllers** contain request validation and business logic (e.g. booking conflict checks) and always respond in a consistent `{ success, message, … }` JSON envelope.
- **Models** define Mongoose schemas with validation, uniqueness rules, and hooks (password hashing in `User.js`, time-range validation in `Booking.js`).
- **Middleware:** `protect` verifies the JWT and loads the user; `authorizeRoles` performs role checks. A single error-handling middleware in `app.js` converts unexpected errors into a generic `500 { success: false, message: "Internal server error" }` response so stack traces are never sent to clients.

### Actual folder structure

```text
lab-reserve/
├── .env.example            # Environment variable template (no secrets)
├── .gitignore              # Ignores node_modules/, .env, dist/, logs, editor files
├── docs/
│   └── code0-activities.md # Record of AI-assisted development activities
├── client/                 # React + Vite frontend ("type": "module")
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx        # Entry: BrowserRouter + AuthProvider
│       ├── App.jsx         # Route table and role-guarded route groups
│       ├── index.css       # Global styles and responsive layout
│       ├── api/
│       │   └── api.js      # apiRequest() fetch wrapper (Bearer token injection)
│       ├── context/
│       │   └── AuthContext.jsx  # Session state, login/register/logout
│       ├── components/
│       │   ├── Layout.jsx        # Sidebar/navigation shell with admin nav
│       │   └── ProtectedRoute.jsx# Route guards (auth + allowedRoles)
│       └── pages/
│           ├── Login.jsx / Register.jsx
│           ├── Dashboard.jsx     # Stats + recent bookings overview
│           ├── Labs.jsx / Equipment.jsx        # Public catalogue browsing
│           ├── MyBookings.jsx                  # Create/track/cancel own bookings
│           ├── AdminBookings.jsx               # Review all booking requests
│           ├── AdminLabs.jsx / AdminEquipment.jsx  # Admin CRUD management
│           └── ManageLabs.jsx / ManageEquipment.jsx
└── server/                 # Express + MongoDB backend ("type": "module")
    ├── server.js           # Entry point: load .env, connect DB, listen
    ├── app.js              # Express app, routes, /health, error handler
    ├── package.json
    ├── config/
    │   └── db.js           # Mongoose connection (requires MONGO_URI)
    ├── middleware/
    │   └── authMiddleware.js   # protect, authorizeRoles
    ├── models/
    │   ├── User.js         # bcrypt hashing, roles: student | faculty | admin
    │   ├── Lab.js          # Unique code, capacity, isAvailable
    │   ├── Equipment.js    # Lab-scoped unique code, quantity, condition
    │   └── Booking.js      # user/lab/equipment refs, date, times, status enum
    ├── controllers/
    │   ├── authController.js       # registerUser, loginUser (JWT issuing)
    │   ├── labController.js        # Lab CRUD
    │   ├── equipmentController.js  # Equipment CRUD
    │   └── bookingController.js    # Booking creation, review, overlap logic
    ├── routes/
    │   ├── authRoutes.js           # /register, /login
    │   ├── labRoutes.js            # Public reads, admin writes
    │   ├── equipmentRoutes.js      # Public reads, admin writes
    │   └── bookingRoutes.js        # Student/faculty + admin booking flows
    └── scripts/
        └── seedAdmin.js    # Creates the first administrator account
```

## 5. Authentication and Role-Based Access

### How authentication works

1. A user registers with name, email, and password (`POST /api/auth/register`). The server validates inputs, rejects duplicate emails with `409`, creates the user with **role `student` by default** — the client can never choose its own role at registration — and hashes the password with bcrypt (cost factor 12) in a Mongoose `pre('save')` hook. The password field uses `select: false`, so hashes are never returned by queries by default.
2. Login (`POST /api/auth/login`) normalises the email, loads the password hash explicitly (`.select('+password')`), and compares it with bcrypt. Failures return a single generic `401 "Invalid email or password"` response to avoid leaking which part was wrong.
3. On success the server issues a JWT (`{ id: userId }`, signed with `JWT_SECRET`, expires in `1d`). The frontend stores the token and user object in `localStorage` via `AuthContext` and sends the token as `Authorization: Bearer <token>` through the `apiRequest` wrapper.
4. The `protect` middleware verifies the signature and expiry on every protected request and re-loads the user from MongoDB, so role changes and account deletions take effect immediately. Invalid or expired tokens receive `401`; missing tokens receive `401 "Not authorized. Please log in."`

### Roles and permissions

| Capability | Student | Faculty | Admin |
|---|---|---|---|
| Register / login | ✅ | ✅ (same flow; role assigned by an administrator in the database) | ✅ (created via seed script) |
| Browse labs & equipment | ✅ | ✅ | ✅ |
| Create a booking request | ✅ | ✅ | ❌ (403 — booking creation is restricted to `student`/`faculty`) |
| View own bookings | ✅ | ✅ | ✅ (own list is empty unless booked as a user) |
| Cancel own pending booking | ✅ | ✅ | — |
| View all bookings | ❌ | ❌ | ✅ |
| Approve / reject bookings | ❌ | ❌ | ✅ |
| Create/update/delete labs | ❌ | ❌ | ✅ |
| Create/update/delete equipment | ❌ | ❌ | ✅ |

Enforcement happens at three layers: route guards in `bookingRoutes.js`/`labRoutes.js`/`equipmentRoutes.js` (`protect` + `authorizeRoles(...)`), the `authorizeRoles` middleware returning `403`, and finally the frontend `ProtectedRoute` guards plus role-aware navigation in `Layout.jsx` (admin menu items render only for `role === 'admin'`). The backend checks are authoritative; the frontend checks are for user experience.

Booking ownership is enforced server-side: `getMyBookings` queries `{ user: req.user._id }`, and `cancelBooking` looks up `{ _id, user: req.user._id }`, so students cannot read or cancel another user's bookings (no IDOR). Administrators, by design, can view all bookings via `GET /api/bookings`.

## 6. Booking Workflow

### Creation (`POST /api/bookings`, student/faculty)

1. Required fields are validated (`lab`, `title`, `bookingDate`, `startTime`, `endTime`, `participants`); `lab` and optional `equipment` must be valid MongoDB ObjectIds.
2. Times must match `HH:MM` (24-hour) and `startTime < endTime`.
3. `bookingDate` must be a strict `YYYY-MM-DD` string and a real calendar date; a combined date-time in the institution timezone (`Asia/Kolkata`) must still be in the future — past dates and past times today are rejected with `400`.
4. `participants` must be a positive integer no greater than the laboratory's `capacity`.
5. The laboratory must exist and have `isAvailable: true` (otherwise `404`).
6. If equipment is requested, it must exist, belong to the chosen laboratory, be available, **and be in `condition: 'good'`** — equipment under maintenance or damaged cannot be booked (otherwise `400`).
7. The booking is stored with status `pending`. No conflict check runs at creation time, so multiple pending requests may target the same slot; the administrator's approval step arbitrates.

### Approval (`PATCH /api/bookings/:id/status`, admin)

Only `pending` bookings can be reviewed (`400` otherwise), and `status` must be `approved` or `rejected`. Before approving, the server re-validates the world as it is *now*:

- The laboratory still exists and is available, and `participants` still fits its (possibly changed) capacity.
- Any requested equipment still exists, belongs to the laboratory, is available, and is in `good` condition.
- The booking slot has not expired (past date/time in `Asia/Kolkata` ⇒ `409`).
- **Overlap prevention:** the server loads all other `approved` bookings for the same laboratory on the same day and checks time overlap (`start < existing.end && end > existing.start`; back-to-back slots where `end == start` are allowed). A full-lab booking (`equipment: null`) conflicts with any overlapping approved booking in that lab; two equipment bookings conflict only when they request the **same** equipment item. Conflicts return `409 "This time slot conflicts with an approved booking"`.

The decision (`approved`/`rejected`) and optional `adminRemarks` are saved and visible to the requesting user in My Bookings.

### Cancellation (`PATCH /api/bookings/:id/cancel`)

The booking owner can cancel only their own booking and only while it is `pending` (ownership-scoped query + status guard; violations return `404`/`400`).

### Status lifecycle

```text
pending ──► approved        (admin, after re-validation + conflict check)
   │
   ├──► rejected            (admin)
   │
   └──► cancelled           (requesting user, while still pending)
```

## 7. API Reference

All responses use the envelope `{ success: boolean, message: string, … }`. Authenticated endpoints require the `Authorization: Bearer <token>` header.

### Health

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/health` | Public | Returns `200 { success: true, message: "LabReserve API is healthy" }` |

### Authentication

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new user (always role `student`); `201` with token + user, `409` if the email exists |
| POST | `/api/auth/login` | Public | Log in; `200` with token + user, `401` on invalid credentials |
| GET | `/api/auth/profile` | Any authenticated user | Returns the current user's `id`, `name`, `email`, `role` |

### Laboratories

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/labs` | Public | List all laboratories |
| GET | `/api/labs/:id` | Public | Get one laboratory (`400` invalid ID, `404` not found) |
| POST | `/api/labs` | Admin | Create a laboratory (`409` duplicate code) |
| PUT | `/api/labs/:id` | Admin | Update allowed fields (`name`, `building`, `roomNumber`, `capacity`, `description`, `isAvailable`) |
| DELETE | `/api/labs/:id` | Admin | Delete a laboratory |

### Equipment

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/equipment` | Public | List all equipment (each populated with its laboratory) |
| GET | `/api/equipment/:id` | Public | Get one equipment item |
| POST | `/api/equipment` | Admin | Create equipment (`409` if the code already exists in that lab) |
| PUT | `/api/equipment/:id` | Admin | Update allowed fields (`name`, `quantity`, `condition`, `description`, `isAvailable`) |
| DELETE | `/api/equipment/:id` | Admin | Delete equipment |

### Bookings

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/bookings` | Student, Faculty | Create a booking request (status `pending`) |
| GET | `/api/bookings/my` | Any authenticated user | List the caller's own bookings |
| GET | `/api/bookings` | Admin | List all bookings with populated user/lab/equipment |
| PATCH | `/api/bookings/:id/status` | Admin | Approve/reject a pending booking with conflict checks |
| PATCH | `/api/bookings/:id/cancel` | Booking owner | Cancel an own pending booking |

Every endpoint is defined in the router files under `server/routes/` and their handlers in `server/controllers/`.

## 8. Prerequisites

- **Node.js `^20.19.0 || >=22.12.0`** and npm — this is the minimum range required by the installed Vite 8.4.2 (`engines` field in `client/node_modules/vite/package.json`). Verify with:

  ```powershell
  node --version
  npm --version
  ```

- **MongoDB:** either a local MongoDB instance or a MongoDB Atlas cluster. The example configuration points at `mongodb://localhost:27017/labreserve`.
- **Git** (optional, for version control) and a terminal (PowerShell, Command Prompt, or VS Code integrated terminal).

## 9. Installation (Windows)

Open PowerShell in the project root (`E:\frigga code0 1 lab reserve` in the development environment) and install dependencies for both packages:

```powershell
cd "E:\frigga code0 1 lab reserve"

# Backend dependencies
cd server
npm install
cd ..

# Frontend dependencies
cd client
npm install
cd ..
```

> Note: paths containing spaces must stay quoted in PowerShell, as shown above.

## 10. Environment Variables

The backend loads its configuration from a `.env` file in the **project root** (not inside `server/`): `server/server.js` resolves `../.env` relative to the server folder, and `server/scripts/seedAdmin.js` resolves `../../.env`. Start by copying the provided template — **never commit real secrets**, and `.env` is already ignored by `.gitignore`:

```powershell
Copy-Item .env.example .env
```

`.env.example` contains the following reference values (placeholders only):

```env
# LabReserve backend environment variables
PORT=5000
MONGO_URI=mongodb://localhost:27017/labreserve
JWT_SECRET=your-secret-key-do-not-use-in-production
```

| Variable | Required for | Description |
|---|---|---|
| `PORT` | Backend | Port the API listens on (defaults to `5000` if unset) |
| `MONGO_URI` | Backend + seed script | MongoDB connection string; the server refuses to start without it (`server/config/db.js`) |
| `JWT_SECRET` | Backend | Secret used to sign/verify JWTs — use a long, random value in any real deployment |
| `ADMIN_EMAIL` | Seed script only | Email for the administrator account |
| `ADMIN_PASSWORD` | Seed script only | Administrator password (minimum 12 characters enforced by `seedAdmin.js`) |

`ADMIN_EMAIL` and `ADMIN_PASSWORD` are read only when creating the admin account (next section) and are not part of normal server operation. Do not paste real credentials into `.env.example`, documentation, or source control.

## 11. Running the Application

Start the backend and the frontend in **separate terminals**.

**Terminal 1 — Backend** (from the project root):

```powershell
cd server
npm run dev     # nodemon server.js — auto-restarts on changes (development)
# or
npm start       # node server.js — plain Node (production-style run)
```

Expected output: `MongoDB Atlas connected successfully` followed by `LabReserve API listening on http://localhost:5000`. You can verify the API with `http://localhost:5000/health`, which returns `{ "success": true, "message": "LabReserve API is healthy" }`.

**Terminal 2 — Frontend** (from the project root):

```powershell
cd client
npm run dev     # vite — serves the React app (printed local URL, typically http://localhost:5173)
```

Open the Vite URL in a browser, register a student account, and log in. The frontend talks to the API at `http://localhost:5000/api` (the `API_BASE_URL` constant in `client/src/api/api.js`); keep the hardcoded port in mind if you change `PORT` in `.env`.

For a production frontend build:

```powershell
cd client
npm run build   # outputs the static build to client/dist (git-ignored)
npm run lint    # ESLint check over the frontend source
```

## 12. Creating the Administrator Account

Public registration always creates a `student`. The administrator account is created once with the seed script (`server/scripts/seedAdmin.js`), run via the `seed:admin` npm script in `server/package.json`:

1. In the root `.env`, set `ADMIN_EMAIL` to the administrator's email and `ADMIN_PASSWORD` to a password of **at least 12 characters** (the script refuses shorter passwords and also refuses to reuse an existing email).
2. Run the script from the `server` folder:

```powershell
cd server
npm run seed:admin
```

On success it prints `Admin account created: <email>` with the name `LabReserve Administrator` and role `admin`. Log in with these credentials to access **Manage Bookings**, **Manage Labs**, and **Manage Equipment**. Afterwards you may remove `ADMIN_EMAIL`/`ADMIN_PASSWORD` from `.env` so the credentials are not left on disk unnecessarily.

## 13. Testing Performed and Known Limitations

### Testing performed

Two different kinds of verification were used during development, and they are kept separate below so the record stays accurate. **No automated test suite exists in the repository**: `npm test` in `server/package.json` is the default placeholder that exits with an error, and there is no frontend test runner configured. All results reported here come from manual/runtime checks and static review — nothing is claimed as automated coverage.

**A. Manually executed runtime checks**

These were run by hand against the application during development (backend started with `npm run dev`/`npm start`, endpoints exercised directly):

- `GET /health` returns `200 { success: true, message: "LabReserve API is healthy" }`.
- Registration creates a `student` account and returns a JWT; duplicate email returns `409`; login with a wrong password returns the generic `401 "Invalid email or password"`.
- Admin login (seeded account) can list all bookings and approve/reject pending requests; a second overlapping approval is rejected with `409` (sequential case).
- Students can create bookings, see only their own list, and cancel their own `pending` bookings.
- Frontend pages load their data from the API (dashboard stats, lab/equipment catalogues, booking lists) in the development setup.

**B. Static Code0 source-code reviews (read-only)**

Four structured reviews inspected the source without executing application code or modifying files; findings were independently verified against the actual files before being accepted:

- **Architecture review:** traced every request through routes → controllers → models and the React `apiRequest`/`AuthContext` flow; verified folder structure, role guards, and ownership scoping. (One Code0 suggestion about route modularisation was checked and found inaccurate — routes were already split into dedicated files.)
- **Security review:** verified JWT verification with per-request user re-loading, bcrypt hashing (cost 12, `select: false`), duplicate handling (`409`), ObjectId validation (`mongoose.isObjectIdOrHexString`), update-field whitelists, and that the central error handler never leaks stack traces. No authentication bypass, IDOR, privilege-escalation, or password-leakage issue was identified in the reviewed paths. This was a static source-code review of the listed files — not a formal security audit — and did not include penetration testing, dependency vulnerability scanning, or runtime attack simulation.
- **Booking-workflow analysis:** traced sequential conflict detection (full-lab vs equipment-specific bookings, adjacent slots), capacity checks, equipment-condition enforcement at creation and approval, `Asia/Kolkata` past-slot/expiry checks, and the `MyBookings.jsx`/`AdminBookings.jsx` flows. Concurrency risks were identified by code inspection only and were **not** runtime-tested.
- **Frontend review:** checked the route table and nested `ProtectedRoute` guards, role-based navigation, loading/empty/error states, form constraints, responsive breakpoints, and unused files/dependencies.

### Known limitations

The following are documented trade-offs and observations from the reviews above; they are candidates for the improvements in Section 16:

- **No rate limiting** on `/api/auth/login` or `/api/auth/register`, so online password guessing is not throttled.
- **CORS is wide open** (`app.use(cors())` with defaults in `server/app.js`) and no `helmet` security headers are set; `JWT_SECRET` presence/strength is not validated at startup.
- **Session handling on the frontend:** the JWT (24-hour expiry) is stored in `localStorage`; there is no server-side logout/revocation or password-change endpoint, and expired tokens are not automatically cleared on `401` responses — pages show the backend error until the user logs out manually.
- **API client assumptions:** `apiRequest` assumes every response is valid JSON and the API base URL is hardcoded to `http://localhost:5000/api`; there is no request timeout/abort handling.
- **Concurrency:** booking approval uses a check-then-save pattern without transactions or unique indexes on approved slots. Sequential approvals are correctly conflict-checked (manually verified), but two administrators approving conflicting requests at exactly the same moment could both succeed — identified by static review, not reproduced at runtime.
- **Equipment quantity semantics:** `quantity` is recorded and displayed, but the overlap rule treats each equipment booking as reserving the item exclusively; bookings also cannot be cancelled or revoked once `approved`.
- **Frontend quirks:** the catalogue pages (`Labs`, `Equipment`) are browse-only (booking happens in My Bookings); the global search input in `Layout.jsx` is decorative; empty `ManageLabs.jsx`/`ManageEquipment.jsx` placeholder files and an unused `App.css` remain in the tree.
- **Timezone assumptions:** booking past-time/expiry validation is hardcoded to `Asia/Kolkata` on the server, while the three booking-date display functions (`MyBookings.jsx`, `AdminBookings.jsx`, `Dashboard.jsx`) explicitly format stored UTC dates with `timeZone: 'UTC'`. Institutions outside India would need both sides adjusted to their local timezone.

## 14. Screenshots

Screenshots have not been captured yet. Placeholder entries are reserved below for the assessment submission:
Login / Register page - <img width="357" height="377" alt="image" src="https://github.com/user-attachments/assets/5cb37d5f-2e99-47f7-b3b2-db5b818922fb" />
<img width="356" height="455" alt="image" src="https://github.com/user-attachments/assets/d49fa629-e810-491d-88fe-b7e4b8e8e95f" />


Student dashboard — <img width="1893" height="901" alt="image" src="https://github.com/user-attachments/assets/0cf5dd22-e215-4731-84b9-015f4b49adb0" />

My Bookings (create + track reservations) —  <img width="1902" height="681" alt="image" src="https://github.com/user-attachments/assets/5374f024-93fd-4b26-9a4f-3a8f218933d7" />
 <img width="1877" height="770" alt="image" src="https://github.com/user-attachments/assets/8d8443dc-726f-4cf2-bd45-521f45000f46" />
 <img width="1402" height="395" alt="image" src="https://github.com/user-attachments/assets/f5523a56-7073-4c66-aeec-7b1abdd85f52" />

Admin dashboard — <img width="1895" height="587" alt="image" src="https://github.com/user-attachments/assets/6e705844-8f5e-445e-b306-b7a665bd8f3e" />

<img width="1427" height="877" alt="image" src="https://github.com/user-attachments/assets/87c655ff-7d28-4ae8-bef1-67bfa5114284" />

Admin laboratory & equipment management — <img width="1097" height="775" alt="image" src="https://github.com/user-attachments/assets/631e68cf-b188-4e6f-8515-d156d0f79224" />
<img width="1067" height="830" alt="image" src="https://github.com/user-attachments/assets/e6f583ae-b1f6-4c9f-b667-1af2dc447cc2" />



## 15. AI-Assisted Development Experience

Four structured, read-only review activities were carried out with the Code0 VS Code extension during development. In each case the workflow was: **generate findings with Code0 → independently verify them against the actual source files → record the outcome** in `docs/code0-activities.md`. No source files were modified during these reviews, and relevant findings were checked against the actual source files before being accepted. (An earlier architecture suggestion about route modularisation, for example, was checked and found inaccurate — routes were already split into dedicated files under `server/routes/`.)

### Activity 1 — MERN Application Architecture Analysis

- **Task:** Analysed the project architecture, folder structure, authentication flow, role-based access, and booking data flow.
- **How Code0 helped:** Explained how React components relate to the Express APIs, clarified the responsibilities of MongoDB models, controllers, routes, and authentication middleware, and walked through the student booking and admin approval workflows.
- **Independent verification:** Inspected `server/app.js`, `server/routes/`, `server/controllers/`, `server/models/`, `client/src/api/api.js`, and `client/src/context/AuthContext.jsx`; compared the suggestions with the implementation and corrected the inaccurate route-modularisation claim.
- **Outcome:** Confirmed LabReserve follows a modular MERN architecture and produced a clearer mental model of frontend–backend communication, authentication, and booking workflows.

### Activity 2 — Security and API Validation Review (Code0 Security Reviewer)

- **Task:** Read-only security review covering JWT authentication, authorisation, API routes, controllers, models, and frontend API communication.
- **How Code0 helped:** Reviewed token verification and role checks, examined booking ownership for IDOR risks, checked password hashing, ObjectId validation, and mass-assignment protection, and flagged hardening items (auth rate limiting, restrictive CORS, security headers, `JWT_SECRET` validation, frontend token storage).
- **Independent verification:** Compared findings with the route/controller/middleware/model code; confirmed student booking queries are scoped to the authenticated user, cancellation checks ownership and `pending` status, admin operations require the `admin` role, and public registration cannot self-assign `admin`. Confirmed issues were distinguished from design recommendations.
- **Outcome:** Core authentication/authorization design confirmed sound, with no bypass, IDOR, or privilege-escalation issue identified in the reviewed paths; production hardening recommendations recorded. This was a static source-code review, not a formal security audit. No files modified.

### Activity 3 — Booking Workflow and Edge-Case Analysis (Code0 Bug Hunter)

- **Task:** Read-only review of creation, approval, and cancellation across frontend components, Express controllers, and MongoDB models — overlaps, condition/quantity/capacity checks, date/time validation, and concurrency.
- **How Code0 helped:** Traced the booking lifecycle end to end, evaluated overlapping reservations for laboratories and equipment, and separated deterministic defects from concurrency risks needing runtime tests.
- **Independent verification:** Inspected `Booking.js`, `bookingController.js`, `bookingRoutes.js`, `MyBookings.jsx`, and `AdminBookings.jsx`; verified sequential conflict detection, adjacent-slot handling, ownership/`pending` restrictions on cancellation, and the approval-time revalidation path.
- **Outcome:** Produced concrete improvement areas — equipment-condition enforcement, quantity-aware conflicts, approval-time revalidation, timezone/past-time handling, concurrent-approval safety, and an approved-booking cancellation path (several of which are reflected in the current code and Section 13).

### Activity 4 — Frontend Quality and API Integration Review

- **Task:** Read-only review of the React frontend: component organisation, authentication context, protected routes, API integration, forms, loading/error states, responsive styling, and accessibility.
- **How Code0 helped:** Evaluated maintainability and duplication, checked session persistence/logout and role-based navigation, identified frontend–backend validation mismatches, and reviewed unused components and misleading controls.
- **Independent verification:** Inspected `App.jsx`, `AuthContext.jsx`, `api.js`, and all page components; checked route protection, compared admin form fields with the backend update whitelists, examined booking-form validation and equipment selection, and reviewed stylesheet breakpoints and imports.
- **Outcome:** Recorded improvements for session-expiry handling, API-client robustness, frontend–backend consistency, usability, accessibility, and maintainability. No files modified.

Full activity records, including evidence notes, are maintained in [`docs/code0-activities.md`](docs/code0-activities.md).

## 16. Future Improvements

Based on the verified limitations in Section 13, the planned next steps are:

1. **Authentication hardening:** rate-limit login/register (`express-rate-limit`), restrict CORS to the frontend origin, add `helmet` headers, validate `JWT_SECRET` at startup, and add logout/token revocation plus password change.
2. **Session UX:** clear expired sessions automatically on `401`, revalidate the session via `GET /api/auth/profile` on load, and make the API base URL environment-driven (`VITE_API_URL`).
3. **Booking integrity:** atomic, transaction-safe approvals (conditional status transitions and per-laboratory serialisation or slot indexes), quantity-aware equipment conflicts, aggregate participant-capacity checks, and a cancellation/revocation path for approved bookings.
4. **API robustness:** defensive JSON parsing and timeouts in `apiRequest`, `typeof`/schema validation returning clean `400`s, and mapping Mongoose `ValidationError`/`CastError` to `400` in the central error handler.
5. **Frontend polish:** remove or wire the decorative global search, fix dashboard partial-failure states with retry actions, replace `window.prompt`/`confirm` with accessible dialogs, complete labelling/focus styles for accessibility, and delete unused files (`ManageLabs.jsx`, `ManageEquipment.jsx`, `App.css`) and unused type packages.
6. **Testing:** introduce an automated test suite (backend API/integration tests for auth, CRUD, and booking conflict scenarios; frontend component tests) and wire it into the `test` scripts.
7. **Product features:** pagination/filtering for large catalogues, email notifications on booking decisions, booking calendar visualisation, and reporting/audit views for administrators.
