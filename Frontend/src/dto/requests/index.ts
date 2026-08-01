export interface LoginRequest {
  username?: string;
  role?: string;
  email?: string;
  password?: string;
}

export type RequestPriority = 'Low' | 'Normal' | 'High';

export interface CreateSampleRequest {
  productId: number;
  productPhaseId: number;
  analysisTypeId: number;
  collectionPointId: number;
  priority: RequestPriority;
  notes?: string;
}

export interface UpdateSampleRequest {
  productId?: number;
  productPhaseId?: number;
  analysisTypeId?: number;
  collectionPointId?: number;
  priority?: RequestPriority;
  notes?: string;
  status?: 'PendingReception' | 'Received' | 'InProgress' | 'Completed' | 'Rejected';
}

export interface ReceiveSampleRequest {
  receivedTime: string;
  status: 'In Progress';
}

export interface SubmitResultsRequest {
  parameters: Array<{
    id: string;
    name: string;
    range: string;
    isNumeric: boolean;
    measuredValue: string;
    equipment: string;
    status: 'Pending' | 'Approved' | 'Requires New Measurement';
    observation: string;
    unit?: string;
  }>;
}
