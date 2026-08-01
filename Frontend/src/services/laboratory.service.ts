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
  requestId: string;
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
  isApproved: boolean;
}

export interface CompletedAnalysisDetailsDto {
  requestId: string;
  productName: string;
  productPhaseName: string;
  analysisTypeName: string;
  collectionPointName: string;
  laboratoryName: string;
  analystName: string;
  status: string;
  requestDate: string;
  receptionDate: string;
  completedDate: string;
  processingTimeHours: number;
  laboratoryObservation: string;
  parameters: CompletedParameterDto[];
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

  async downloadCertificate(id: string): Promise<void> {
    const response = await axiosInstance.get(
      API_ENDPOINTS.LABORATORY.COMPLETED_CERTIFICATE(id),
      { responseType: 'blob' }
    );
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${id}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }
}

export const laboratoryService = new LaboratoryService();
export default laboratoryService;

