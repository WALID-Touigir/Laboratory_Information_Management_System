import { axiosInstance } from '../api/axios';
import { API_ENDPOINTS } from '../api/endpoints';
import { LabRequest, LabRequestStatus } from '../types';
import { CreateSampleRequest, UpdateSampleRequest } from '../dto/requests';

export class SampleRequestService {
  async getAll(): Promise<LabRequest[]> {
    const response = await axiosInstance.get<LabRequest[]>(API_ENDPOINTS.SAMPLE_REQUESTS.GET_ALL);
    return response.data;
  }

  async getById(id: string): Promise<LabRequest> {
    const response = await axiosInstance.get<LabRequest>(API_ENDPOINTS.SAMPLE_REQUESTS.GET_BY_ID(id));
    return response.data;
  }

  async create(request: CreateSampleRequest): Promise<any> {
    const response = await axiosInstance.post<any>(API_ENDPOINTS.SAMPLE_REQUESTS.CREATE, request);
    return response.data;
  }

  async update(id: string, request: UpdateSampleRequest): Promise<LabRequest> {
    const response = await axiosInstance.put<LabRequest>(API_ENDPOINTS.SAMPLE_REQUESTS.UPDATE(id), request);
    return response.data;
  }

  async updateStatus(id: string, status: LabRequestStatus): Promise<LabRequest> {
    const response = await axiosInstance.patch<LabRequest>(
      API_ENDPOINTS.SAMPLE_REQUESTS.UPDATE_STATUS(id),
      { status } as UpdateSampleRequest
    );
    return response.data;
  }

  async bulkUpdateStatus(ids: string[], status: LabRequestStatus): Promise<LabRequest[]> {
    const response = await axiosInstance.post<LabRequest[]>(
      API_ENDPOINTS.SAMPLE_REQUESTS.BULK_UPDATE_STATUS,
      { ids, status }
    );
    return response.data;
  }

  async delete(id: string): Promise<void> {
    await axiosInstance.delete(API_ENDPOINTS.SAMPLE_REQUESTS.DELETE(id));
  }
}

export const sampleRequestService = new SampleRequestService();
export default sampleRequestService;

