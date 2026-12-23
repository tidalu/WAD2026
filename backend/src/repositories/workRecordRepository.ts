// src/repositories/workRecordRepository.ts
import { db } from '../db/connections';
import type { WorkKind } from '../types/domain';

export interface WorkRecordInput {
    kind: WorkKind; performedOn: string; description: string;
    parts?: string; hours: number; faultReportId?: number;
}
export interface WorkRecordView {
    id: number; device_id: number; author_id: number; fault_report_id: number | null;
    kind: WorkKind; performed_on: string; description: string;
    parts: string | null; hours: number; author_name: string;
}

const VIEW_SQL =
    'SELECT w.*, u.name AS author_name FROM work_records w JOIN users u ON u.id = w.author_id ';

export const findById = (id: number) =>
    db.prepare(VIEW_SQL + 'WHERE w.id = ?').get(id) as WorkRecordView | undefined;

export const listByDevice = (deviceId: number) =>
    db.prepare(VIEW_SQL + 'WHERE w.device_id = ? ORDER BY w.performed_on DESC, w.id DESC')
        .all(deviceId) as WorkRecordView[];

export const insert = (deviceId: number, authorId: number, i: WorkRecordInput): number =>
    Number(db.prepare(
        'INSERT INTO work_records (device_id, author_id, fault_report_id, kind, performed_on, description, parts, hours) ' +
        'VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(deviceId, authorId, i.faultReportId ?? null, i.kind, i.performedOn,
        i.description, i.parts ?? null, i.hours).lastInsertRowid);