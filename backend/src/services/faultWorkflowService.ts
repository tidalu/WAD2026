// src/services/faultWorkflowService.ts
import { db } from '../db/connections';
import { AppError } from '../error';
import * as faults from '../repositories/faultReportRepository';
import * as devices from '../repositories/deviceRepository';
import type { ReportStatus } from '../types/domain';

const TRANSITIONS: Partial<Record<ReportStatus, ReportStatus[]>> = {
  reported: ['accepted', 'rejected'],
  accepted: ['in_repair'],
  in_repair: ['resolved'],
};

// db.transaction returns a function. If anything inside throws, every change is rolled
// back, so the report and the device can never disagree.
export const changeStatus = db.transaction(
  (id: number, to: ReportStatus, comment: string | null) => {
    const report = faults.findById(id);
    if (!report) throw new AppError(404, 'NOT_FOUND', 'Report not found');

    const allowed = TRANSITIONS[report.status] ?? [];
    if (!allowed.includes(to)) {
      throw new AppError(409, 'INVALID_TRANSITION', 'Cannot go from ' + report.status + ' to ' + to);
    }
    if ((to === 'rejected' || to === 'resolved') && !comment) {
      throw new AppError(400, 'VALIDATION', 'A comment is required for this change');
    }
    // a device can be withdrawn while a report is still waiting; accepting it
    // would silently bring the device back, so refuse
    if (to === 'accepted' && devices.findById(report.device_id)?.status === 'withdrawn') {
      throw new AppError(409, 'DEVICE_WITHDRAWN', 'This device has been withdrawn. Reject the report instead.');
    }

    faults.setStatus(id, to, comment);
    if (to === 'accepted') devices.setStatus(report.device_id, 'under_repair');
    // counted after the update, so the current report is not included
    if (to === 'resolved' && faults.countActive(report.device_id) === 0) {
      devices.setStatus(report.device_id, 'in_service');
    }
    return faults.findById(id) as faults.FaultReportView;
  },
);