/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type LimsRole = 'requester' | 'analyst' | 'admin';

export interface LimsUser {
  id: number;
  title: string;
  department: string;
  fullName: string;
  email: string;
  role: LimsRole;
  passwordHash?: string;
  isActive: boolean;
  avatarUrl?: string; // Optional for profile page avatar
}

export type RequestPriority = 'Low' | 'Normal' | 'High';

export type LabRequestStatus = 'PendingReception' | 'Received' | 'InProgress' | 'Completed' | 'Rejected';

export interface LabRequest {
  id: string;
  productId?: number;
  productName: string;
  productPhaseId?: number;
  productPhaseName?: string;
  analysisTypeId?: number;
  analysisTypeName?: string;
  collectionPointId?: number;
  collectionPointName?: string;
  priority: RequestPriority | string;
  status: LabRequestStatus | string;
  requestDate: string;
  notes?: string;
  batchNumber?: string;
  receivedTime?: string;
  requesterName?: string;
  completedDate?: string;
  processingTime?: string;
  rejectionReason?: string;
  observation?: string;
  laboratory?: string;
  parameters?: Array<{
    name: string;
    range: string;
    minVal?: number;
    maxVal?: number;
    isNumeric: boolean;
    expectedText?: string;
    measuredValue: string;
    status: 'Approved' | 'Requires New Measurement' | 'Pending';
    equipment: string;
    observation: string;
    unit?: string;
  }>;
  resultStatus?: 'Within Range' | 'Out of Range';
}

export interface AdminLog {
  id: string;
  timestamp: string;
  administrator: string;
  action: string;
  targetEntity: string;
  status: 'Success' | 'Info' | 'Pending Review';
}

// Reference Catalog Interfaces
export interface Product {
  id: number;
  name: string;
  code: string;
  batchNumber?: string;
  description: string;
}

export interface ProductPhase {
  id: number;
  name: string;
  productId: number;
  code?: string;
  description?: string;
  analysisTypeIds?: number[];
}

export interface AnalysisType {
  id: number;
  name: string;
  phaseId: number;
}

export interface AnalysisParameter {
  id: number;
  name: string;
  range?: string;
  minVal?: number;
  maxVal?: number;
  minimumValue?: number;
  maximumValue?: number;
  isNumeric?: boolean;
  expectedText?: string;
  unit?: string;
  measurementUnit?: string;
  measurementUnitId?: number | null;
  analysisTypeId: number;
  displayOrder?: number;
}

export interface Laboratory {
  id: number;
  name: string;
  code?: string;
  description?: string;
}

export interface MeasurementUnit {
  id: number;
  name: string;
  symbol: string;
  description?: string;
}

export interface CollectionPoint {
  id: number;
  name: string;
  code?: string;
  isActive?: boolean;
}

export interface Instrument {
  id: string;
  name: string;
  status: 'online-active' | 'online-idle' | 'online-processing' | 'offline-maintenance';
  detail: string;
}

export interface EnvironmentalMetric {
  name: string;
  current: number;
  targetMin: number;
  targetMax: number;
  unit: string;
}

export interface ApiResult<T> {
  value: T;
  isSuccess: boolean;
  isFailure: boolean;
  error: string | null;
}

export interface ProductSpec {
  id: string;
  name: string;
  category: string;
  status: 'Operational' | 'Updating';
  description: string;
}

