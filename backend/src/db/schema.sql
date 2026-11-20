DROP TABLE IF EXISTS work_records;
DROP TABLE IF EXISTS fault_reports;
DROP TABLE IF EXISTS devices;
DROP TABLE IF EXISTS locations;
DROP TABLE IF EXISTS device_types;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('staff', 'technician', 'admin')),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))
);

CREATE TABLE device_types (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  inspection_interval_days INTEGER NOT NULL CHECK (inspection_interval_days > 0)
);

CREATE TABLE locations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE devices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  serial_number TEXT NOT NULL UNIQUE,
  device_type_id INTEGER NOT NULL REFERENCES device_types(id) ON DELETE RESTRICT,
  location_id INTEGER NOT NULL REFERENCES locations(id) ON DELETE RESTRICT,
  purchase_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_service'
    CHECK (status IN ('in_service', 'under_repair', 'withdrawn'))
);

CREATE TABLE fault_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id INTEGER NOT NULL REFERENCES devices(id) ON DELETE RESTRICT,
  reporter_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  description TEXT NOT NULL,
  urgency TEXT NOT NULL CHECK (urgency IN ('low', 'medium', 'high', 'critical')),
  status TEXT NOT NULL DEFAULT 'reported'
    CHECK (status IN ('reported', 'accepted', 'in_repair', 'resolved', 'rejected')),
  comment TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  accepted_at TEXT,
  resolved_at TEXT
);

CREATE TABLE work_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id INTEGER NOT NULL REFERENCES devices(id) ON DELETE RESTRICT,
  author_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  fault_report_id INTEGER REFERENCES fault_reports(id) ON DELETE RESTRICT,
  kind TEXT NOT NULL CHECK (kind IN ('repair', 'inspection')),
  performed_on TEXT NOT NULL,
  description TEXT NOT NULL,
  parts TEXT,
  hours REAL NOT NULL DEFAULT 0 CHECK (hours >= 0)
);

CREATE INDEX idx_devices_status ON devices(status);
CREATE INDEX idx_faults_device ON fault_reports(device_id);
CREATE INDEX idx_faults_reporter ON fault_reports(reporter_id);
CREATE INDEX idx_work_device ON work_records(device_id);