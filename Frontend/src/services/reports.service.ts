import { axiosInstance } from '../api/axios';
import { API_ENDPOINTS } from '../api/endpoints';

export interface RequesterReportsSummaryDto {
  totalReports: number;
  completedReports: number;
  rejectedReports: number;
  pendingReports: number;
  averageTurnaroundHours: number;
  lastUpdated: string;
}

export interface RequesterReportChartItemDto {
  label: string;
  totalReports: number;
  completedReports: number;
  rejectedReports: number;
}

export interface RequesterReportItemDto {
  id: string;
  reportNumber: string;
  productName: string;
  analysisTypeName: string;
  laboratoryName: string;
  priority: string;
  status: string;
  requestDate: string;
  completionDate: string;
}

export interface RequesterReportsPaginationDto {
  page: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
}

export interface RequesterReportsResponse {
  summary: RequesterReportsSummaryDto;
  charts: RequesterReportChartItemDto[];
  reports: RequesterReportItemDto[];
  pagination: RequesterReportsPaginationDto;
}

export interface ReportParameterDto {
  parameterName: string;
  result: string;
  referenceRange: string;
  status: string;
}

export interface RequesterReportDetailDto {
  id: string;
  reportNumber: string;
  productName: string;
  productPhaseName: string;
  analysisTypeName: string;
  laboratoryName: string;
  requestDate: string;
  completionDate: string;
  priority: string;
  status: string;
  requesterName: string;
  resultsSummary: string;
  parameters: ReportParameterDto[];
}

export interface VerificationDto {
  requestNumber: string;
  issuedDate: string;
  isVerified: boolean;
}

export interface ExportReportsRequestDto {
  fromDate?: string;
  toDate?: string;
  laboratoryId?: number;
}

export interface ReportsLookupsDto {
  products: { id: number; name: string }[];
  analysisTypes: { id: number; name: string }[];
  laboratories: { id: number; name: string }[];
}

export interface ReportsDashboardRequestDto {
  fromDate?: string;
  toDate?: string;
  productId?: number;
  analysisTypeId?: number;
  laboratoryId?: number;
}

export interface CompletedAnalysisChartPointDto {
  date: string;
  count: number;
}

export interface AnalysisTypeChartPointDto {
  analysisTypeName: string;
  count: number;
}

export interface ProductDistributionPointDto {
  productName: string;
  count: number;
  percentage: number;
}

export interface ReportsDashboardSummaryDto {
  totalCompleted: number;
  totalRejected: number;
  averageProcessingTimeHours: number;
  approvalRatePercentage: number;
}

export interface LaboratoryReportsDashboardDTO {
  summary: ReportsDashboardSummaryDto;
  completedAnalyses: CompletedAnalysisChartPointDto[];
  analysisTypes: AnalysisTypeChartPointDto[];
  productDistribution: ProductDistributionPointDto[];
}

export interface ReportArchiveRequestDto {
  page?: number;
  pageSize?: number;
  search?: string;
  productId?: number;
  analysisTypeId?: number;
  laboratoryId?: number;
  status?: string;
  fromDate?: string;
  toDate?: string;
  sortField?: string;
  sortDirection?: string;
}

export interface ReportArchiveItemDto {
  id: string;
  requestNumber: string;
  requestId?: string;
  reportNumber: string;
  productName: string;
  productPhaseName: string;
  analysisTypeName: string;
  laboratoryName: string;
  status: string;
  completedDate: string;
  processingTime: string;
}

export interface ReportArchiveResponseDto {
  reports: ReportArchiveItemDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalPages: number;
    totalRecords: number;
  };
}

export interface LaboratoryReportParameterDto {
  parameterId: number;
  parameterName: string;
  unit: string;
  minimumValue: number;
  maximumValue: number;
  resultValue?: number | null;
  result?: string | number | null;
  referenceRange?: string;
  status?: string;
  isApproved?: boolean;
}

export interface LaboratoryReportDetailsDto {
  id: string;
  requestNumber: string;
  requestId?: string;
  reportNumber: string;
  productName: string;
  productPhaseName: string;
  analysisTypeName: string;
  laboratoryName: string;
  analystName: string;
  requesterName?: string;
  resultsSummary?: string;
  priority?: string;
  status: string;
  requestDate: string;
  receptionDate: string;
  completedDate: string;
  completionDate?: string;
  processingTimeHours: number;
  laboratoryObservation: string;
  parameters: LaboratoryReportParameterDto[];
}

export class ReportsService {
  async getReports(params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    productId?: string | number;
    analysisTypeId?: string | number;
    status?: string;
    fromDate?: string;
    toDate?: string;
  }): Promise<RequesterReportsResponse> {
    const response = await axiosInstance.get<RequesterReportsResponse>(API_ENDPOINTS.REPORTS.GET_ALL, {
      params,
    });
    return response.data;
  }

  async verifyDocument(token: string): Promise<VerificationDto> {
    const response = await axiosInstance.get<VerificationDto>(API_ENDPOINTS.REPORTS.VERIFY_DOCUMENT, {
      params: { token },
    });
    return response.data;
  }

  async getReportById(id: string): Promise<RequesterReportDetailDto> {
    const response = await axiosInstance.get<RequesterReportDetailDto>(API_ENDPOINTS.REPORTS.GET_BY_ID(id));
    return response.data;
  }

  async downloadReportPdf(id: string): Promise<void> {
    const response = await axiosInstance.get(API_ENDPOINTS.REPORTS.DOWNLOAD(id), {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `LIMS_Report_${id}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  async downloadReport(reqOrId: any): Promise<void> {
    const id = typeof reqOrId === 'object' && reqOrId !== null ? reqOrId.id : String(reqOrId);
    return this.downloadReportPdf(id);
  }

  async getReportsLookups(): Promise<ReportsLookupsDto> {
    const response = await axiosInstance.get<ReportsLookupsDto>(API_ENDPOINTS.LABORATORY.REPORTS_LOOKUPS);
    return response.data;
  }

  async getReportsDashboard(params?: ReportsDashboardRequestDto): Promise<LaboratoryReportsDashboardDTO> {
    const response = await axiosInstance.get<LaboratoryReportsDashboardDTO>(API_ENDPOINTS.LABORATORY.REPORTS_DASHBOARD, { params });
    return response.data;
  }

  async getReportArchive(params?: ReportArchiveRequestDto): Promise<ReportArchiveResponseDto> {
    const response = await axiosInstance.get<ReportArchiveResponseDto>(API_ENDPOINTS.LABORATORY.REPORTS_ARCHIVE, { params });
    return response.data;
  }

  async getReportDetails(requestId: string): Promise<LaboratoryReportDetailsDto> {
    const response = await axiosInstance.get<LaboratoryReportDetailsDto>(API_ENDPOINTS.LABORATORY.REPORT_DETAILS(requestId));
    return response.data;
  }

  async downloadReportCertificate(requestNumber: string): Promise<void> {
    if (!requestNumber || requestNumber === 'undefined' || requestNumber === 'null') {
      console.error("[ReportsService] Invalid requestNumber provided to downloadReportCertificate:", requestNumber);
      throw new Error("Request number is required to download certificate.");
    }
    const response = await axiosInstance.get(API_ENDPOINTS.LABORATORY.REPORT_CERTIFICATE(requestNumber), {
      responseType: 'blob',
    });
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${requestNumber}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }

  async exportReports(params?: ExportReportsRequestDto): Promise<void> {
    const archive = await this.getReportArchive({
      fromDate: params?.fromDate,
      toDate: params?.toDate,
      laboratoryId: params?.laboratoryId,
      pageSize: 1000
    });
    const headers = ['Request ID', 'Report Number', 'Product Name', 'Phase', 'Analysis Type', 'Laboratory', 'Status', 'Completed Date', 'Processing Time'];
    const rows = archive.reports.map(r => [
      r.requestId,
      r.reportNumber,
      `"${r.productName}"`,
      `"${r.productPhaseName}"`,
      `"${r.analysisTypeName}"`,
      `"${r.laboratoryName}"`,
      r.status,
      r.completedDate,
      `"${r.processingTime}"`
    ]);
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `LIMS_Productivity_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }
}

export const reportsService = new ReportsService();
export default reportsService;
