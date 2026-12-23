// src/repositories/inspectionRepository.ts
import { db } from '../db/connections';

export interface DueDevice {
  id: number; name: string; serial_number: string;
  last_inspection: string; next_inspection: string; days_overdue: number;
}

// one row per non-withdrawn device with its computed schedule; exported so the
// C1 inspection filter can reuse the same definition
export const SCHEDULE_SQL =
  'SELECT d.id, d.name, d.serial_number, ' +
  'COALESCE(MAX(w.performed_on), d.purchase_date) AS last_inspection, ' +
  "date(COALESCE(MAX(w.performed_on), d.purchase_date), '+' || t.inspection_interval_days || ' days') AS next_inspection " +
  'FROM devices d JOIN device_types t ON t.id = d.device_type_id ' +
  "LEFT JOIN work_records w ON w.device_id = d.id AND w.kind = 'inspection' " +
  "WHERE d.status != 'withdrawn' GROUP BY d.id";

export const listDue = () =>
  db.prepare(
    "SELECT *, CAST(julianday(date('now')) - julianday(next_inspection) AS INTEGER) AS days_overdue " +
    'FROM (' + SCHEDULE_SQL + ") WHERE next_inspection <= date('now') ORDER BY next_inspection"
  ).all() as DueDevice[];