import { axiosInstance } from '../api/axios';
import { API_ENDPOINTS } from '../api/endpoints';
import { LabRequest } from '../types';

export interface ReceiveSampleTableItemDto {
  requestId: string;
  productName: string;
  productPhaseName: string;
  analysisTypeName: string;
  priority: 'High' | 'Normal' | 'Low';
  requestDate: string;
  status: string;
}

export interface PaginationDto {
  page: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
}

export interface ReceiveSamplesResponseDto {
  samples: ReceiveSampleTableItemDto[];
  pagination: PaginationDto;
}

export interface ReceiveSampleActionRequestDto {
  status: 'Received' | 'Rejected';
  observation?: string;
}

export interface OperationResultDto {
  success: boolean;
  message: string;
}

export interface EnterResultsQueueItemDto {
  requestId: string;
  productName: string;
  productPhaseName: string;
  analysisTypeName: string;
  priority: 'High' | 'Normal' | 'Low';
  requestDate: string;
}

export interface EnterResultsQueueResponseDto {
  samples: EnterResultsQueueItemDto[];
  pagination: PaginationDto;
}

export interface WorksheetHeaderDto {
  requestId: string;
  productName: string;
  productPhaseName: string;
  analysisTypeName: string;
  collectionPointName: string;
  priority: 'High' | 'Normal' | 'Low';
  requestDate: string;
}

export interface WorksheetParameterDto {
  parameterId: number;
  parameterName: string;
  unit: string;
  minimumValue: number;
  maximumValue: number;
  resultValue?: number | null;
}

export interface EnterResultsWorksheetDto {
  header: WorksheetHeaderDto;
  parameters: WorksheetParameterDto[];
}

export interface AnalysisResultDto {
  parameterId: number;
  resultValue?: number | null;
}

export interface SubmitAnalysisResultsRequestDto {
  completeAnalysis: boolean;
  results: AnalysisResultDto[];
}

export interface CompletedAnalysisLookupDto {
  products: { id: number; name: string }[];
  analysisTypes: { id: number; name: string }[];
  laboratories: { id: number; name: string }[];
}

export interface CompletedAnalysisItemDto {
  requestNumber: string;
  requestId?: string;
  productName: string;
  productPhaseName: string;
  analysisTypeName: string;
  collectionPointName: string;
  laboratoryName: string;
  requestDate: string;
  completedDate: string;
  processingTime: string;
  status: string;
}

export interface CompletedAnalysesResponseDto {
  samples: CompletedAnalysisItemDto[];
  pagination: PaginationDto;
}

export interface CompletedParameterDto {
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

export interface AnalysisResultDetails {
  parameterId: number;
  parameterName: string;
  unit: string | null;
  resultValue: number | null;
  minimumValue: number;
  maximumValue: number;
  isValid: boolean;
}

export interface CompletedAnalysisDetailsDto {
  requestNumber: string;
  requesterName: string;
  priority: string;
  status: string;
  requestDate: string;

  productName: string;
  productPhaseName: string;
  analysisTypeName: string;
  collectionPointName: string;

  laboratoryName: string;
  analystName: string;

  receptionDate: string | null;
  completionDate: string | null;
  completedDate?: string | null;
  processingTime: string | null;

  laboratoryObservation: string | null;

  results: AnalysisResultDetails[];

  // Back-compatibility optional fields
  requestId?: string;
  reportNumber?: string;
  resultsSummary?: string;
  processingTimeHours?: number;
  parameters?: CompletedParameterDto[];
}

export class LaboratoryService {
  async getReceiveSamples(params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    productId?: number;
  }): Promise<ReceiveSamplesResponseDto> {
    const response = await axiosInstance.get<ReceiveSamplesResponseDto>(
      API_ENDPOINTS.LABORATORY.RECEIVE_SAMPLES,
      { params }
    );
    return response.data;
  }

  async receiveSample(id: string, observation?: string): Promise<OperationResultDto> {
    const response = await axiosInstance.post<OperationResultDto>(
      API_ENDPOINTS.LABORATORY.ACTION(id),
      {
        status: 'Received',
        observation: observation && observation.trim() ? observation.trim() : null
      } as ReceiveSampleActionRequestDto
    );
    return response.data;
  }

  async rejectSample(id: string, observation: string): Promise<OperationResultDto> {
    const response = await axiosInstance.post<OperationResultDto>(
      API_ENDPOINTS.LABORATORY.ACTION(id),
      {
        status: 'Rejected',
        observation
      } as ReceiveSampleActionRequestDto
    );
    return response.data;
  }

  async getEnterResultsQueue(params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    productId?: number;
    priority?: string;
  }): Promise<EnterResultsQueueResponseDto> {
    const response = await axiosInstance.get<EnterResultsQueueResponseDto>(
      API_ENDPOINTS.LABORATORY.ENTER_RESULTS_QUEUE,
      { params }
    );
    return response.data;
  }

  async getEnterResultsWorksheet(id: string): Promise<EnterResultsWorksheetDto> {
    const response = await axiosInstance.get<EnterResultsWorksheetDto>(
      API_ENDPOINTS.LABORATORY.ENTER_RESULTS_WORKSHEET(id)
    );
    return response.data;
  }

  async submitAnalysisResults(id: string, request: SubmitAnalysisResultsRequestDto): Promise<OperationResultDto> {
    const response = await axiosInstance.post<OperationResultDto>(
      API_ENDPOINTS.LABORATORY.SUBMIT_RESULTS(id),
      request
    );
    return response.data;
  }

  async getCompletedAnalysesLookups(): Promise<CompletedAnalysisLookupDto> {
    const response = await axiosInstance.get<CompletedAnalysisLookupDto>(
      API_ENDPOINTS.LABORATORY.COMPLETED_LOOKUPS
    );
    return response.data;
  }

  async getCompletedAnalyses(params?: {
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
  }): Promise<CompletedAnalysesResponseDto> {
    const response = await axiosInstance.get<CompletedAnalysesResponseDto>(
      API_ENDPOINTS.LABORATORY.COMPLETED_ANALYSES,
      { params }
    );
    return response.data;
  }

  async getCompletedAnalysisDetails(id: string): Promise<CompletedAnalysisDetailsDto> {
    const response = await axiosInstance.get<CompletedAnalysisDetailsDto>(
      API_ENDPOINTS.LABORATORY.COMPLETED_DETAILS(id)
    );
    return response.data;
  }

  async downloadCertificate(requestNumber: string): Promise<void> {
    if (!requestNumber || requestNumber === 'undefined' || requestNumber === 'null') {
      console.error("[LaboratoryService] Invalid requestNumber provided to downloadCertificate:", requestNumber);
      throw new Error("Request number is required to download certificate.");
    }
    const response = await axiosInstance.get(
      API_ENDPOINTS.LABORATORY.REPORT_CERTIFICATE(requestNumber),
      { responseType: 'blob' }
    );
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
}

export const laboratoryService = new LaboratoryService();
export default laboratoryService;

