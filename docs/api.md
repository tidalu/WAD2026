# API Reference

All responses use JSON. Errors share one envelope:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable explanation",
    "details": []
  }
}
```
Protected endpoints require `Authorization: Bearer <token>`.

---

## Health
### `GET /api/health`
* **Roles:** Public
* **Response `200`:** `{ "status": "ok" }`

---

## Auth (`/api/auth`, rate-limited)
### `POST /api/auth/register`
* **Roles:** Public
* **Body:** `{ "name": string, "email": string, "password": string (8–72) }`
* **Success `201`:** Public user object (`role: "staff"`)
* **Errors:** `400 VALIDATION`, `409 EMAIL_TAKEN`

### `POST /api/auth/login`
* **Roles:** Public
* **Body:** `{ "email": string, "password": string }`
* **Success `200`:** `{ "token": string, "user": PublicUser }`
* **Errors:** `400 VALIDATION`, `401 INVALID_CREDENTIALS`

---

## Profile (`/api/me`)
### `GET /api/me`
* **Roles:** `staff`, `technician`, `admin`
* **Success `200`:** Current user object

### `PUT /api/me`
* **Roles:** `staff`, `technician`, `admin`
* **Body:** `{ "name": string, "email": string }`
* **Success `200`:** Updated user object
* **Errors:** `400 VALIDATION`, `409 EMAIL_TAKEN`

### `PUT /api/me/password`
* **Roles:** `staff`, `technician`, `admin`
* **Body:** `{ "currentPassword": string, "newPassword": string (8–72) }`
* **Success `204`:** Empty body
* **Errors:** `400 WRONG_PASSWORD`, `400 VALIDATION`

---

## Users (`/api/users`)
### `GET /api/users`
* **Roles:** `admin`
* **Success `200`:** Array of public users

### `PATCH /api/users/:id/role`
* **Roles:** `admin`
* **Body:** `{ "role": "staff" | "technician" | "admin" }`
* **Success `200`:** Updated user
* **Errors:** `400 SELF_CHANGE`, `404 NOT_FOUND`

### `PATCH /api/users/:id/active`
* **Roles:** `admin`
* **Body:** `{ "active": boolean }`
* **Success `200`:** Updated user
* **Errors:** `400 SELF_CHANGE`, `404 NOT_FOUND`

---

## Device Types (`/api/device-types`) & Locations (`/api/locations`)
### `GET /api/device-types` & `GET /api/locations`
* **Roles:** `staff`, `technician`, `admin`
* **Success `200`:** Array of types or locations

### `POST /api/device-types`, `PUT /api/device-types/:id`, `DELETE /api/device-types/:id`
* **Roles:** `admin`
* **Body (`POST`/`PUT`):** `{ "name": string, "inspectionIntervalDays": number (1–3650) }`
* **Errors:** `409 NAME_TAKEN`, `409 IN_USE` (on delete if referenced by devices), `404 NOT_FOUND`

### `POST /api/locations`, `PUT /api/locations/:id`, `DELETE /api/locations/:id`
* **Roles:** `admin`
* **Body (`POST`/`PUT`):** `{ "name": string }`
* **Errors:** `409 NAME_TAKEN`, `409 IN_USE` (on delete if referenced by devices), `404 NOT_FOUND`

---

## Devices & Maintenance (`/api/devices`)
### `GET /api/devices`
* **Roles:** `staff`, `technician`, `admin`
* **Query params:** `q`, `typeId`, `locationId`, `status` (`in_service` | `under_repair` | `withdrawn`), `inspection` (`due` | `overdue` | `ok`), `sort` (`name` | `serial` | `purchased`), `dir` (`asc` | `desc`), `page`, `pageSize` (max 100)
* **Success `200`:** `{ "items": DeviceListItem[], "total": number, "page": number, "pageSize": number }`

### `GET /api/devices/inspections/due`
* **Roles:** `technician`, `admin`
* **Success `200`:** Array of non-withdrawn devices where `next_inspection <= date('now')`, with `days_overdue`

### `GET /api/devices/:id`
* **Roles:** `staff`, `technician`, `admin`
* **Success `200`:** Device detail

### `POST /api/devices` & `PUT /api/devices/:id`
* **Roles:** `technician`, `admin`
* **Body:** `{ "name": string, "serialNumber": string, "deviceTypeId": number, "locationId": number, "purchaseDate": "YYYY-MM-DD" }`
* **Errors:** `400 VALIDATION`, `409 SERIAL_TAKEN`

### `POST /api/devices/:id/withdraw`
* **Roles:** `technician`, `admin`
* **Success `200`:** Updated device (`status: "withdrawn"`)
* **Errors:** `409 ALREADY_WITHDRAWN`, `409 UNDER_REPAIR`

### `DELETE /api/devices/:id`
* **Roles:** `technician`, `admin`
* **Success `204`:** Empty body
* **Errors:** `409 HAS_HISTORY` (if fault reports or work records exist)

### `GET /api/devices/:id/history`
* **Roles:** `staff`, `technician`, `admin`
* **Success `200`:** Chronological list of faults, repairs, and inspections (visible even for withdrawn devices)

### `GET /api/devices/:id/work-records` & `POST /api/devices/:id/work-records`
* **Roles:** `GET`: all logged-in; `POST`: `technician`, `admin`
* **Body (`POST`):** `{ "kind": "repair" | "inspection", "performedOn": "YYYY-MM-DD", "description": string, "parts"?: string, "hours": number, "faultReportId"?: number }`
* **Errors:** `409 DEVICE_WITHDRAWN`, `400 VALIDATION`

---

## Fault Reports (`/api/fault-reports`)
### `POST /api/fault-reports`
* **Roles:** `staff`, `technician`, `admin`
* **Body:** `{ "deviceId": number, "description": string, "urgency": "low" | "medium" | "high" | "critical" }`
* **Success `201`:** Created fault report (`status: "reported"`)
* **Errors:** `404 NOT_FOUND`, `409 DEVICE_WITHDRAWN`

### `GET /api/fault-reports/mine`
* **Roles:** `staff`, `technician`, `admin`
* **Success `200`:** Fault reports submitted by the current user

### `GET /api/fault-reports`
* **Roles:** `technician`, `admin`
* **Query:** `status` (optional: `reported` | `accepted` | `in_repair` | `resolved` | `rejected`)

### `GET /api/fault-reports/:id`
* **Roles:** `technician`, `admin`, or the `staff` reporter who created it
* **Errors:** `404 NOT_FOUND` (when a `staff` user requests another user's report or unknown ID)

### `PATCH /api/fault-reports/:id/status`
* **Roles:** `technician`, `admin`
* **Body:** `{ "status": "accepted" | "rejected" | "in_repair" | "resolved", "comment"?: string }`
* **Errors:** `400 VALIDATION` (missing comment on `rejected`/`resolved`), `409 INVALID_TRANSITION`, `409 DEVICE_WITHDRAWN`

---

## Statistics (`/api/stats`)
### `GET /api/stats`
* **Roles:** `technician`, `admin`
* **Success `200`:** `{ "faultsPerDevice": [...], "faultsPerType": [...], "avgRepairHours": number | null, "overdueDevices": number }`
