// src/repositories/deviceRepository.ts
import { db } from '../db/connections';
import type { DeviceStatus } from '../types/domain';
import { SCHEDULE_SQL } from './inspectionRepository';
import type { DeviceQuery } from '../schemas/deviceQuery';

export interface DeviceRow {
    id: number; name: string; serial_number: string;
    device_type_id: number; location_id: number;
    purchase_date: string; status: DeviceStatus;
}
export interface DeviceDetail extends DeviceRow {
    type_name: string; inspection_interval_days: number; location_name: string;
}
export interface DeviceInput {
    name: string; serialNumber: string; deviceTypeId: number; locationId: number; purchaseDate: string;
}

const DETAIL_SQL =
    'SELECT d.*, t.name AS type_name, t.inspection_interval_days, l.name AS location_name ' +
    'FROM devices d JOIN device_types t ON t.id = d.device_type_id ' +
    'JOIN locations l ON l.id = d.location_id ';

export const list = () =>   // replaced by the C1 search query later
    db.prepare(DETAIL_SQL + 'ORDER BY d.name').all() as DeviceDetail[];
export const findById = (id: number) =>
    db.prepare(DETAIL_SQL + 'WHERE d.id = ?').get(id) as DeviceDetail | undefined;

export const insert = (i: DeviceInput): number =>
    Number(db.prepare(
        'INSERT INTO devices (name, serial_number, device_type_id, location_id, purchase_date) ' +
        'VALUES (?, ?, ?, ?, ?)'
    ).run(i.name, i.serialNumber, i.deviceTypeId, i.locationId, i.purchaseDate).lastInsertRowid);

export const update = (id: number, i: DeviceInput) =>
    db.prepare(
        'UPDATE devices SET name = ?, serial_number = ?, device_type_id = ?, ' +
        'location_id = ?, purchase_date = ? WHERE id = ?'
    ).run(i.name, i.serialNumber, i.deviceTypeId, i.locationId, i.purchaseDate, id);

// the only way to change status; workflows and withdraw call this, never the update above
export const setStatus = (id: number, status: DeviceStatus) =>
    db.prepare('UPDATE devices SET status = ? WHERE id = ?').run(status, id);

export const remove = (id: number) =>
    db.prepare('DELETE FROM devices WHERE id = ?').run(id);

// the sort value is mapped to a column name here, so user input never reaches ORDER BY
const SORT_COLUMN = { name: 'd.name', serial: 'd.serial_number', purchased: 'd.purchase_date' } as const;

export interface DeviceListItem extends DeviceDetail { next_inspection: string | null; }

export function search(q: DeviceQuery) {
    const where: string[] = [];
    const params: (string | number)[] = [];

    if (q.q) {
        // instr() instead of LIKE: no wildcard characters to escape
        const needle = q.q.toLowerCase();
        where.push('(instr(lower(d.name), ?) > 0 OR instr(lower(d.serial_number), ?) > 0)');
        params.push(needle, needle);
    }
    if (q.typeId) { where.push('d.device_type_id = ?'); params.push(q.typeId); }
    if (q.locationId) { where.push('d.location_id = ?'); params.push(q.locationId); }
    if (q.status) { where.push('d.status = ?'); params.push(q.status); }
    if (q.inspection === 'due') where.push("s.next_inspection <= date('now')");
    if (q.inspection === 'overdue') where.push("s.next_inspection < date('now')");
    if (q.inspection === 'ok') where.push("s.next_inspection > date('now')");

    const base =
        'FROM devices d JOIN device_types t ON t.id = d.device_type_id ' +
        'JOIN locations l ON l.id = d.location_id ' +
        'LEFT JOIN (' + SCHEDULE_SQL + ') s ON s.id = d.id ' +
        (where.length ? 'WHERE ' + where.join(' AND ') : '');
    const order = SORT_COLUMN[q.sort] + ' ' + (q.dir === 'desc' ? 'DESC' : 'ASC');

    const items = db.prepare(
        'SELECT d.*, t.name AS type_name, t.inspection_interval_days, ' +
        'l.name AS location_name, s.next_inspection ' +
        base + ' ORDER BY ' + order + ', d.id LIMIT ? OFFSET ?'
    ).all(...params, q.pageSize, (q.page - 1) * q.pageSize) as DeviceListItem[];

    const total = (db.prepare('SELECT COUNT(*) AS c ' + base).get(...params) as { c: number }).c;
    return { items, total, page: q.page, pageSize: q.pageSize };
}