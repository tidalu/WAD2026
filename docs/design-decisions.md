# Design Decisions

### 1. Authentication: JWT & Client-Side Logout
* **Choice:** Stateless JWT (`1h` expiry) signed with `JWT_SECRET`, stored in `localStorage`, and attached via an AngularJS `$http` interceptor (`Authorization: Bearer <token>`).
* **Logout:** Clears `token` and `user` from `localStorage`. Because JWTs are stateless, logout is client-side; short token expiry limits risk, and `authenticate` re-checks `is_active` in SQLite on every request so disabled users are blocked immediately.
* **XSS awareness:** AngularJS templates use `{{ }}` bindings (never `ng-bind-html` on user input), and `helmet()` sets security headers.

### 2. Inspection Due-Date Calculation (Computed, Not Stored)
* `next_inspection` is computed in SQL (`SCHEDULE_SQL` in `inspectionRepository.ts`) as:
  `date(COALESCE(MAX(work_records.performed_on), devices.purchase_date), '+' || device_types.inspection_interval_days || ' days')`
* **Fallback rule:** A never-inspected device uses its `purchase_date` as the baseline, so old uninspected devices immediately show up as due/overdue.
* **Why computed:** Changing a device type's `inspection_interval_days` or logging an inspection automatically updates due dates with zero stale/out-of-sync columns.

### 3. Fault Report Workflow & Multiple Active Reports
* **Controlled transitions:** Device `status` cannot be edited directly via `PUT /api/devices/:id`. It only changes through `faultWorkflowService.changeStatus` (wrapped in `db.transaction`) or `deviceService.withdraw`.
* **Two-active-reports rule:** Accepting a fault report sets the device to `under_repair`. Resolving a report only returns the device to `in_service` when `countActive(deviceId) === 0` (no remaining `accepted` or `in_repair` reports on that device).
* **Atomic transaction:** Updating `fault_reports` and `devices` inside `db.transaction` guarantees the report status and device status can never disagree.

### 4. Deletion Protection (`ON DELETE RESTRICT` → `409 Conflict`)
* Foreign keys in `schema.sql` use `ON DELETE RESTRICT` so SQLite enforces referential integrity at the database level.
* In SQLite, `ON DELETE RESTRICT` raises `SQLITE_CONSTRAINT_TRIGGER` (while invalid FK inserts raise `SQLITE_CONSTRAINT_FOREIGNKEY`). `isForeignKeyError()` catches both and translates them into `409` (`HAS_HISTORY` for devices, `IN_USE` for device types and locations). Devices with history are retired via `POST /api/devices/:id/withdraw` instead.

### 5. Access Control: `404` vs `403` for Foreign Records
* Role checks (`requireRole`) return `403 FORBIDDEN`.
* Ownership checks on `GET /api/fault-reports/:id` (`assertCanViewReport`) return `404 NOT_FOUND` when a `staff` user requests someone else's report, avoiding leaking whether a specific report ID exists.

### 6. SQL Injection Prevention (C1 Search & Sort)
* All filter values (`q`, `typeId`, `locationId`, `status`) are passed as bound `?` parameters (`instr()` is used instead of `LIKE` so `%`/`_` wildcards cannot alter matching).
* Because `ORDER BY` cannot be parameterized in SQL, `sort` and `dir` are validated by Zod and mapped through a strict whitelist (`SORT_COLUMN`) before reaching SQL.
