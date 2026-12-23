// src/services/workRecordService.ts
import { AppError } from '../error';
import * as repo from '../repositories/workRecordRepository';
import type { WorkRecordInput } from '../repositories/workRecordRepository';
import * as devices from '../repositories/deviceRepository';
import * as faults from '../repositories/faultReportRepository';
import type { UserRow } from '../repositories/userRepository';

export function create(user: UserRow, deviceId: number, input: WorkRecordInput) {
  const device = devices.findById(deviceId);
  if (!device) throw new AppError(404, 'NOT_FOUND', 'Device not found');
  if (device.status === 'withdrawn') {
    throw new AppError(409, 'DEVICE_WITHDRAWN', 'Withdrawn devices cannot receive new work records');
  }
  if (input.faultReportId !== undefined) {
    const report = faults.findById(input.faultReportId);
    if (!report || report.device_id !== device.id) {
      throw new AppError(400, 'VALIDATION', 'Fault report does not belong to this device');
    }
  }
  return repo.findById(repo.insert(device.id, user.id, input));   // author from the token
}

export function listForDevice(deviceId: number) {
  if (!devices.findById(deviceId)) throw new AppError(404, 'NOT_FOUND', 'Device not found');
  return repo.listByDevice(deviceId);
}