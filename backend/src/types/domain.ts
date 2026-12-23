// src/types/domain.ts
export type Status = 'reported' | 'accepted' | 'in_repair' | 'resolved' | 'rejected';
export type DeviceStatus = 'in_service' | 'under_repair' | 'withdrawn';
export type ReportStatus = 'reported' | 'accepted' | 'in_repair' | 'resolved' | 'rejected';
export type Urgency = 'low' | 'medium' | 'high' | 'critical';
export type WorkKind = 'repair' | 'inspection';