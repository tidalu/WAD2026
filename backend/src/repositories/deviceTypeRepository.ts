import { db } from '../db/connections'

export interface DeviceTypeRow {
    id: number;
    name: string;
    inspection_interval_days: number;
}



export const list = () =>
    db.prepare('SELECT * FROM device_types ORDER BY name').all() as DeviceTypeRow[];

export const findById = (id: number) =>
    db.prepare('SELECT * FROM device_types WHERE id = ?').get(id) as DeviceTypeRow | undefined;

export const insert = (name: string, days: number): number =>
    Number(db.prepare(
        'INSERT INTO device_types (name, inspection_interval_days) VALUES (?, ?)'
    ).run(name, days).lastInsertRowid);

export const update = (id: number, name: string, days: number) =>
    db.prepare('UPDATE device_types SET name = ?, inspection_interval_days = ? WHERE id = ?')
        .run(name, days, id);
        
export const remove = (id: number) =>
    db.prepare('DELETE FROM device_types WHERE id = ?').run(id);