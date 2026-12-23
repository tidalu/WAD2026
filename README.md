# Equipment Maintenance & Service Log (WAD-22)

A full-stack web application for managing laboratory/workshop devices, scheduled inspections, fault reports, and repair work records.

- **Backend:** Node.js, Express 5, TypeScript, SQLite (`better-sqlite3`), Zod, JWT + bcrypt
- **Frontend:** AngularJS 1.8 (`ngRoute`) served directly by Express

---

## Quick Start

1. **Install dependencies & configure environment variables** in `backend/`:
   ```bash
   cd backend
   npm install
   cp .env.example .env   # then set JWT_SECRET
   ```

2. **Seed the database** (creates tables and demo data):
   ```bash
   cd backend
   npm run seed
   ```

3. **Run in development mode:**
   ```bash
   cd backend
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

4. **Typecheck, build, and run production:**
   ```bash
   cd backend
   npm run typecheck
   npm run build
   npm start
   ```

5. **Run tests:**
   ```bash
   cd backend
   npm test
   ```

---

## Demo Accounts

All seeded accounts use the password **`Demo1234!`**:

| Role | Email | Name |
| :--- | :--- | :--- |
| **Admin** | `admin@demo.local` | Alice Admin |
| **Technician** | `tech1@demo.local` | Tom Tech |
| **Technician** | `tech2@demo.local` | Tara Tech |
| **Staff** | `staff1@demo.local` | Sam Staff |
| **Staff** | `staff2@demo.local` | Sara Staff |
| **Staff** | `staff3@demo.local` | Simon Staff |
| **Staff** | `staff4@demo.local` | Sofia Staff |

---

## Permission Matrix

| Function | Guest | Staff | Technician | Admin |
| :--- | :---: | :---: | :---: | :---: |
| Register / Log in (`#!/register`, `#!/login`) | ✔ | – | – | – |
| Edit own profile & password (`#!/profile`) | – | ✔ | ✔ | ✔ |
| Browse device register & history (`#!/devices`) | – | ✔ | ✔ | ✔ |
| Report a fault (`#!/devices`) | – | ✔ | ✔ | ✔ |
| View own fault reports (`#!/reports`) | – | ✔ | ✔ | ✔ |
| Handle fault reports & view stats (`#!/reports`) | – | – | ✔ | ✔ |
| Record repairs & inspections (`#!/devices`, `#!/inspections`) | – | – | ✔ | ✔ |
| View due/overdue inspections (`#!/inspections`) | – | – | ✔ | ✔ |
| CRUD & withdraw devices (`#!/devices`) | – | – | ✔ | ✔ |
| CRUD device types & locations (`#!/admin`) | – | – | – | ✔ |
| Manage users, roles & active status (`#!/admin`) | – | – | – | ✔ |

---

## Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
  users ||--o{ fault_reports : reports
  users ||--o{ work_records : authors
  device_types ||--o{ devices : classifies
  locations ||--o{ devices : houses
  devices ||--o{ fault_reports : has
  devices ||--o{ work_records : has
  fault_reports ||--o{ work_records : "linked to (optional)"

  users {
    int id PK
    text name
    text email UK
    text password_hash
    text role
    int is_active
  }
  device_types {
    int id PK
    text name UK
    int inspection_interval_days
  }
  locations {
    int id PK
    text name UK
  }
  devices {
    int id PK
    text name
    text serial_number UK
    int device_type_id FK
    int location_id FK
    text purchase_date
    text status
  }
  fault_reports {
    int id PK
    int device_id FK
    int reporter_id FK
    text description
    text urgency
    text status
    text comment
    text created_at
    text accepted_at
    text resolved_at
  }
  work_records {
    int id PK
    int device_id FK
    int author_id FK
    int fault_report_id FK
    text kind
    text performed_on
    text description
    text parts
    real hours
  }
```

---

## Additional Documentation

* [API Reference](docs/api.md) — endpoints, roles, parameters, and error codes
* [Design Decisions](docs/design-decisions.md) — JWT, inspection calculation, workflow transactions, deletion protection, and SQL safety

---

## What Was Fixed & Implemented

### 1. Build, Module & Error Handling Fixes
* **CommonJS / TypeScript alignment:** Removed `"type": "module"` from `backend/package.json` and `import.meta.url` from `backend/src/app.ts` so `npm run typecheck`, `npm run build`, and `npm start` all work cleanly.
* **SQLite `ON DELETE RESTRICT` conflict handling:** Added `isForeignKeyError` in `backend/src/db/errors.ts` to catch `SQLITE_CONSTRAINT_TRIGGER` as well as `SQLITE_CONSTRAINT_FOREIGNKEY`, returning `409` instead of `500` when deleting a referenced device, device type, or location.
* **ID & query validation:** Added `parseId` to all `:id` routes so invalid IDs return `400 VALIDATION`, and normalized empty query strings (`?status=`) in `backend/src/schemas/deviceQuery.ts`.

### 2. Missing Backend Endpoints & Demo Data
* **Locations API (`backend/src/routes/locations.ts`):** Added `GET /api/locations` for all authenticated users and admin `POST`/`PUT`/`DELETE` with `409` protection when in use.
* **Static frontend & local AngularJS (`backend/src/app.ts`):** Fixed static paths to work from both `src/` and `dist/`, and served `angular` and `angular-route` locally at `/vendor/` so Helmet's CSP never blocks scripts.
* **WAD-22 Demo Data (`backend/src/db/seed.ts`):** Expanded seed data to 1 admin, 2 technicians, 4 staff, 4 device types, 3 locations, 15 devices, fault reports in all 5 states (`reported`, `accepted`, `in_repair`, `resolved`, `rejected`), repair/inspection work records, and multiple overdue devices.

### 3. Missing Frontend UI Features (`frontend/`)
* **Registration & Profile:** Added `#!/register` (`views/register.html`, `RegisterCtrl`) and `#!/profile` (`views/profile.html`, `ProfileCtrl` for profile editing and password changes).
* **Devices (`#!/devices`):** Added full **C1** filters (`typeId`, `locationId`, `inspection`, `sort`, `dir`), device editing (`PUT /api/devices/:id`), fault reporting, work/inspection logging (`POST /api/devices/:id/work-records`), withdraw/delete, and chronological history.
* **Inspections Due (`#!/inspections`):** Added `views/inspections.html` and `InspectionsCtrl` (`GET /api/devices/inspections/due`) with one-click inspection logging.
* **Fault Reports & Stats (`#!/reports`):** Added status filter, workflow transition controls, and full **C4** stats (`avgRepairHours`, `overdueDevices`, `faultsPerType`, and `faultsPerDevice`).
* **Admin Panel (`#!/admin`):** Added `views/admin.html` and `AdminCtrl` for managing device types, locations, user roles, and active status.
