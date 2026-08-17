import { axiosInstance } from '../api/axios';
import { API_ENDPOINTS } from '../api/endpoints';

export interface RecentRequestDto {
  id: string;
  productName: string;
  productPhase?: string;
  batchNumber: string;
  analysisType: string;
  priority: 'High' | 'Normal' | 'Low';
  status: string;
  requestDate: string;
}

export interface RequesterDashboardData {
  kpis: {
    pendingReception: number;
    received: number;
    inProgress: number;
    completed: number;
    rejected: number;
  };
  recentRequests: RecentRequestDto[];
}

export interface LaboratorySummaryDto {
  pendingReception: number;
  inProgress: number;
  completedToday: number;
  highPriority: number;
}

export interface LaboratoryWorkQueueItemDto {
  requestId: string;
  productName: string;
  productPhase: string;
  analysisType: string;
  priority: 'High' | 'Normal' | 'Low';
  status: string;
}

export interface PaginationDto {
  page: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
}

export interface LaboratoryEnvironmentDto {
  temperature: number;
  temperatureMin: number;
  temperatureMax: number;
  humidity: number;
  humidityMin: number;
  humidityMax: number;
}

export interface LaboratoryDashboardResponse {
  summary: LaboratorySummaryDto;
  workQueue: LaboratoryWorkQueueItemDto[];
  pagination: PaginationDto;
  environment: LaboratoryEnvironmentDto;
}

export interface AdminDashboardData {
  totalRequests: number;
  pendingRequests: number;
  inProgressRequests: number;
  completedRequests: number;
  rejectedRequests: number;
  totalUsers: number;
  totalLaboratories: number;
  totalProducts: number;
  lastSynchronization: string;
}

export interface DashboardAnalyticsData {
  monthlyTrends: Array<{ month: string; requested: number; completed: number }>;
  requestEvolution: Array<{ name: string; value: number }>;
  completionStatistics: Array<{ name: string; rate: number }>;
  laboratoryActivity: Array<{ lab: string; requests: number }>;
  turnaroundTime: Array<{ name: string; hours: number }>;
}

export class AnalyticsService {
  async getRequesterDashboard(): Promise<RequesterDashboardData> {
    const response = await axiosInstance.get<RequesterDashboardData>(API_ENDPOINTS.DASHBOARD.REQUESTER);
    return response.data;
  }

  async getLaboratoryDashboard(params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    productId?: number;
  }): Promise<LaboratoryDashboardResponse> {
    const response = await axiosInstance.get<LaboratoryDashboardResponse>(API_ENDPOINTS.DASHBOARD.LABORATORY, {
      params
    });
    return response.data;
  }

  async getAdminDashboard(): Promise<AdminDashboardData> {
    const response = await axiosInstance.get<AdminDashboardData>(API_ENDPOINTS.DASHBOARD.ADMIN);
    return response.data;
  }
}

export const analyticsService = new AnalyticsService();
export default analyticsService;
