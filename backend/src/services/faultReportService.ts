// src/services/faultReportService.ts
import { AppError } from '../error';
import * as repo from '../repositories/faultReportRepository';
import * as devices from '../repositories/deviceRepository';
import type { UserRow } from '../repositories/userRepository';
import type { Urgency } from '../types/domain';
import { assertCanViewReport } from './access';

export function create(
    user: UserRow,
    input: { deviceId: number; description: string; urgency: Urgency },
) {
    const device = devices.findById(input.deviceId);
    if (!device) throw new AppError(404, 'NOT_FOUND', 'Device not found');
    if (device.status === 'withdrawn') {
        throw new AppError(409, 'DEVICE_WITHDRAWN', 'Withdrawn devices cannot be reported');
    }
    // the reporter always comes from the token, never from the request body
    const id = repo.insert(device.id, user.id, input.description, input.urgency);
    return repo.findById(id);
}

export function get(user: UserRow, id: number) {
    const report = repo.findById(id);
    if (!report) throw new AppError(404, 'NOT_FOUND', 'Report not found');
    assertCanViewReport(user, report);
    return report;
}