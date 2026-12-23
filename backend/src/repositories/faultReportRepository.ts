// src/repositories/faultReportRepository.ts
import { db } from '../db/connections';
import type { ReportStatus, Urgency } from '../types/domain';

export interface FaultReportRow {
    id: number; device_id: number; reporter_id: number; description: string;
    urgency: Urgency; status: ReportStatus; comment: string | null;
    created_at: string; accepted_at: string | null; resolved_at: string | null;
}
export interface FaultReportView extends FaultReportRow {
    device_name: string; reporter_name: string;
}

const VIEW_SQL =
    'SELECT f.*, d.name AS device_name, u.name AS reporter_name FROM fault_reports f ' +
    'JOIN devices d ON d.id = f.device_id JOIN users u ON u.id = f.reporter_id ';

export const findById = (id: number) =>
    db.prepare(VIEW_SQL + 'WHERE f.id = ?').get(id) as FaultReportView | undefined;

export const listByReporter = (userId: number) =>
    db.prepare(VIEW_SQL + 'WHERE f.reporter_id = ? ORDER BY f.created_at DESC')
        .all(userId) as FaultReportView[];

export const listAll = (status?: ReportStatus) => status
    ? db.prepare(VIEW_SQL + 'WHERE f.status = ? ORDER BY f.created_at DESC').all(status) as FaultReportView[]
    : db.prepare(VIEW_SQL + 'ORDER BY f.created_at DESC').all() as FaultReportView[];

export const insert = (deviceId: number, reporterId: number, description: string, urgency: Urgency): number =>
    Number(db.prepare(
        'INSERT INTO fault_reports (device_id, reporter_id, description, urgency) VALUES (?, ?, ?, ?)'
    ).run(deviceId, reporterId, description, urgency).lastInsertRowid);

export const setStatus = (id: number, to: ReportStatus, comment: string | null) =>
    db.prepare(
        'UPDATE fault_reports SET status = ?, comment = COALESCE(?, comment), ' +
        "accepted_at = CASE WHEN ? = 'accepted' THEN datetime('now') ELSE accepted_at END, " +
        "resolved_at = CASE WHEN ? = 'resolved' THEN datetime('now') ELSE resolved_at END " +
        'WHERE id = ?'
    ).run(to, comment, to, to, id);

export const countActive = (deviceId: number): number =>
    (db.prepare(
        "SELECT COUNT(*) AS c FROM fault_reports WHERE device_id = ? AND status IN ('accepted', 'in_repair')"
    ).get(deviceId) as { c: number }).c;