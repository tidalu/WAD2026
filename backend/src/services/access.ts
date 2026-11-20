import { AppError } from '../error';
import type { UserRow } from '../repositories/userRepository';

export function assertCanViewReport(user: UserRow, report: { reporter_id: number }): void {
  if (user.role === 'staff' && report.reporter_id !== user.id) {
    // 404 instead of 403, so staff cannot discover which report ids exist
    throw new AppError(404, 'NOT_FOUND', 'Report not found');
  }
}