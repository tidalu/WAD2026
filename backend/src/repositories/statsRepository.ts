// src/repositories/statsRepository.ts
import { db } from '../db/connections';
import { SCHEDULE_SQL } from './inspectionRepository';

export interface Stats {
  faultsPerDevice: { id: number; name: string; faults: number }[];
  faultsPerType: { name: string; faults: number }[];
  avgRepairHours: number | null;   // null until at least one report is resolved
  overdueDevices: number;
}

export function getStats(): Stats {
  const faultsPerDevice = db.prepare(
    'SELECT d.id, d.name, COUNT(f.id) AS faults FROM devices d ' +
    'LEFT JOIN fault_reports f ON f.device_id = d.id GROUP BY d.id ORDER BY faults DESC, d.name'
  ).all() as Stats['faultsPerDevice'];

  const faultsPerType = db.prepare(
    'SELECT t.name, COUNT(f.id) AS faults FROM device_types t ' +
    'LEFT JOIN devices d ON d.device_type_id = t.id ' +
    'LEFT JOIN fault_reports f ON f.device_id = d.id GROUP BY t.id ORDER BY faults DESC, t.name'
  ).all() as Stats['faultsPerType'];

  const avg = db.prepare(
    'SELECT ROUND(AVG((julianday(resolved_at) - julianday(accepted_at)) * 24), 1) AS avg_hours ' +
    "FROM fault_reports WHERE status = 'resolved' AND accepted_at IS NOT NULL"
  ).get() as { avg_hours: number | null };

  const overdue = db.prepare(
    'SELECT COUNT(*) AS c FROM (' + SCHEDULE_SQL + ") WHERE next_inspection < date('now')"
  ).get() as { c: number };

  return { faultsPerDevice, faultsPerType, avgRepairHours: avg.avg_hours, overdueDevices: overdue.c };
}