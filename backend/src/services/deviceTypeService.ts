import { AppError } from '../error';
import { isForeignKeyError, isSqliteError } from '../db/errors';
import * as repo from '../repositories/deviceTypeRepository';
import type { TypeInput } from '../schemas/deviceType';

function get(id: number) {
    const t = repo.findById(id);
    if (!t) throw new AppError(404, 'NOT_FOUND', 'Device type not found');
    return t;
}

function saveOrConflict(fn: () => void): void {
    try { fn(); } catch (e) {
        if (isSqliteError(e, 'SQLITE_CONSTRAINT_UNIQUE')) {
            throw new AppError(409, 'NAME_TAKEN', 'A device type with this name already exists');
        }
        throw e;
    }
}

export function create(input: TypeInput) {
    let id = 0;
    saveOrConflict(() => { id = repo.insert(input.name, input.inspectionIntervalDays); });
    return get(id);
}

export function update(id: number, input: TypeInput) {
    get(id);
    saveOrConflict(() => repo.update(id, input.name, input.inspectionIntervalDays));
    return get(id);
}

export function remove(id: number): void {
    get(id);
    try {
        repo.remove(id);   // ON DELETE RESTRICT makes SQLite refuse when devices use it
    } catch (e) {
        if (isForeignKeyError(e)) {
            throw new AppError(409, 'IN_USE', 'This type is used by devices and cannot be deleted');
        }
        throw e;
    }
}