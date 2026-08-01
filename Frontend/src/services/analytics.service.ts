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
    try {
      const response = await axiosInstance.get<RequesterDashboardData>(API_ENDPOINTS.DASHBOARD.REQUESTER);
      if (response && response.data) {
        return response.data;
      }
    } catch (err) {
      console.warn("API GET /api/dashboard/requester failed, returning contract default:", err);
    }
    return {
      kpis: {
        pendingReception: 8,
        received: 5,
        inProgress: 4,
        completed: 31,
        rejected: 1
      },
      recentRequests: [
        {
          id: "RQ-2026-1001",
          productName: "Whole Milk",
          productPhase: "Reception",
          batchNumber: "BATCH-001",
          analysisType: "Physico-Chemical Analysis",
          priority: "High",
          status: "In Progress",
          requestDate: "2026-07-20T14:17:02Z"
        },
        {
          id: "RQ-2026-1002",
          productName: "Cheddar Cheese",
          productPhase: "Fermentation",
          batchNumber: "BATCH-002",
          analysisType: "Microbiological Profile",
          priority: "High",
          status: "In Progress",
          requestDate: "2026-07-21T09:30:00Z"
        },
        {
          id: "RQ-2026-1003",
          productName: "Butter - Salted",
          productPhase: "Packaging",
          batchNumber: "BATCH-003",
          analysisType: "Fat & Protein Content",
          priority: "Normal",
          status: "Completed",
          requestDate: "2026-07-19T11:00:00Z"
        },
        {
          id: "RQ-2026-1004",
          productName: "Skimmed Milk Powder",
          productPhase: "Drying",
          batchNumber: "BATCH-004",
          analysisType: "Moisture Analysis",
          priority: "Low",
          status: "Completed",
          requestDate: "2026-07-18T16:45:00Z"
        },
        {
          id: "RQ-2026-1005",
          productName: "Greek Yogurt",
          productPhase: "Incubation",
          batchNumber: "BATCH-005",
          analysisType: "Acidity Analysis",
          priority: "High",
          status: "Pending Reception",
          requestDate: "2026-07-22T08:15:00Z"
        }
      ]
    };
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

  async getDashboardAnalytics(): Promise<DashboardAnalyticsData> {
    const response = await axiosInstance.get<DashboardAnalyticsData>(API_ENDPOINTS.DASHBOARD.ANALYTICS);
    return response.data;
  }
}

export const analyticsService = new AnalyticsService();
export default analyticsService;
