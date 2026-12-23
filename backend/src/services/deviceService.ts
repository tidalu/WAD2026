// src/services/deviceService.ts
import { AppError } from '../error';
import { isForeignKeyError, isSqliteError } from '../db/errors';
import * as repo from '../repositories/deviceRepository';
import type { DeviceDetail, DeviceInput } from '../repositories/deviceRepository';

function saveOrConflict(fn: () => void): void {
    try { fn(); } catch (e) {
        if (isSqliteError(e, 'SQLITE_CONSTRAINT_UNIQUE')) {
            throw new AppError(409, 'SERIAL_TAKEN', 'A device with this serial number already exists');
        }
        if (isForeignKeyError(e)) {
            throw new AppError(400, 'VALIDATION', 'Unknown device type or location');
        }
        throw e;
    }
}

export function get(id: number): DeviceDetail {
    const d = repo.findById(id);
    if (!d) throw new AppError(404, 'NOT_FOUND', 'Device not found');
    return d;
}

export function create(input: DeviceInput): DeviceDetail {
    let id = 0;
    saveOrConflict(() => { id = repo.insert(input); });
    return get(id);
}

export function update(id: number, input: DeviceInput): DeviceDetail {
    get(id);
    saveOrConflict(() => repo.update(id, input));
    return get(id);
}

export function remove(id: number): void {
    get(id);
    try {
        repo.remove(id);   // reports and work records reference it with ON DELETE RESTRICT
    } catch (e) {
        if (isForeignKeyError(e)) {
            throw new AppError(409, 'HAS_HISTORY',
                'This device has history and cannot be deleted. Withdraw it instead.');
        }
        throw e;
    }
}

export function withdraw(id: number): DeviceDetail {
    const d = get(id);
    if (d.status === 'withdrawn') throw new AppError(409, 'ALREADY_WITHDRAWN', 'Device is already withdrawn');
    if (d.status === 'under_repair') {
        throw new AppError(409, 'UNDER_REPAIR',
            'Resolve or reject the active fault reports before withdrawing this device');
    }
    repo.setStatus(id, 'withdrawn');
    return get(id);
} 