// src/repositories/historyRepository.ts
import { db } from '../db/connections';

export interface HistoryEntry {
    type: 'fault' | 'repair' | 'inspection';
    at: string; description: string; detail: string | null;
    user_id: number; user_name: string;
}

export const forDevice = (deviceId: number) =>
    db.prepare(
        'SELECT h.*, u.name AS user_name FROM (' +
        "SELECT 'fault' AS type, created_at AS at, description, status AS detail, reporter_id AS user_id " +
        'FROM fault_reports WHERE device_id = ? ' +
        'UNION ALL ' +
        'SELECT kind AS type, performed_on AS at, description, parts AS detail, author_id AS user_id ' +
        'FROM work_records WHERE device_id = ?' +
        ') h JOIN users u ON u.id = h.user_id ORDER BY h.at DESC'
    ).all(deviceId, deviceId) as HistoryEntry[];