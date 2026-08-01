import { LimsUser, LabRequest } from '../../types';

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: LimsUser;
}

export interface RequesterDashboardKpiDto {
  pendingReception: number;
  received: number;
  inProgress: number;
  completed: number;
  rejected: number;
}

export interface RecentRequestDto {
  id: string;
  productId?: number;
  productName: string;
  productPhaseId?: number;
  productPhaseName?: string;
  batchNumber?: string;
  analysisTypeId?: number;
  analysisTypeName?: string;
  collectionPointId?: number;
  collectionPointName?: string;
  priority: 'High' | 'Normal' | 'Low' | string;
  status: string;
  requestDate: string;
  notes?: string;
}

export interface RequesterDashboardDto {
  kpis: RequesterDashboardKpiDto;
  recentRequests: RecentRequestDto[];
}

export interface CreateSampleRequestResponseDto {
  id: string;
  productId: number;
  productName: string;
  productPhaseId: number;
  productPhaseName: string;
  analysisTypeId: number;
  analysisTypeName: string;
  collectionPointId?: number;
  collectionPointName?: string;
  priority: 'High' | 'Normal' | 'Low' | string;
  status: string;
  requestDate: string;
  notes?: string;
  batchNumber?: string;
}

export interface SampleRequestResponse {
  request: LabRequest;
}

export interface AnalysisResultResponse {
  id: string;
  resultStatus: 'Within Range' | 'Out of Range';
  completedDate: string;
}

export interface ReportItemDto {
  id: string;
  reportNumber: string;
  productName: 'Whole Milk' | 'Cheese' | 'Butter' | 'Yogurt' | 'Cream';
  productPhase: 'Reception' | 'Pasteurization' | 'Fermentation' | 'Packaging' | 'Storage';
  analysisType: 'Physico-Chemical Analysis' | 'Microbiological Analysis' | 'Fat Analysis' | 'Protein Analysis' | 'Acidity Analysis';
  laboratory: 'Central Dairy Chemistry Lab' | 'Main Microbiology Dept' | 'Quality Control Division' | 'Industrial Dairy Research';
  requestDate: string;
  receptionDate: string;
  completionDate: string;
  priority: 'Low' | 'Normal' | 'High' | string;
  status: 'Completed' | 'Pending Reception' | 'Received' | 'In Progress' | 'Rejected';
  requesterName: string;
  generatedDate: string;
  reportVersion: string;
  resultsSummary: string;
  parameters: Array<{ name: string; value: string; range: string; status: 'Conforms' | 'Alert' }>;
}

export interface ReportsResponseDto {
  kpis: {
    total: number;
    completed: number;
    pending: number;
    rejected: number;
    thisMonth: number;
  };
  reports: ReportItemDto[];
}

export interface ReportResponse {
  id: string;
  pdfUrl: string;
}
