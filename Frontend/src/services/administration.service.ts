import { axiosInstance } from '../api/axios';
import { API_ENDPOINTS } from '../api/endpoints';
import {
  AdminLog,
  LimsUser,
  Product,
  ProductPhase,
  AnalysisType,
  AnalysisParameter,
  Laboratory,
  MeasurementUnit,
  CollectionPoint,
  ApiResult
} from '../types';

export class AdministrationService {
  async exportAuditLogs(): Promise<void> {
    const response = await axiosInstance.get(API_ENDPOINTS.ADMINISTRATION.EXPORT_AUDIT_LOGS, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `LIMS_Audit_Export.csv`);
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
  }

  async getAuditLogs(): Promise<AdminLog[]> {
    const response = await axiosInstance.get<AdminLog[]>(API_ENDPOINTS.ADMINISTRATION.AUDIT_LOGS);
    return response.data;
  }

  async addAuditLog(log: Omit<AdminLog, 'id'>): Promise<AdminLog> {
    const response = await axiosInstance.post<AdminLog>(API_ENDPOINTS.ADMINISTRATION.AUDIT_LOGS, log);
    return response.data;
  }

  // Users CRUD
  async getUsers(): Promise<LimsUser[]> {
    try {
      const response = await axiosInstance.get<ApiResult<LimsUser[]> | LimsUser[]>(API_ENDPOINTS.ADMINISTRATION.USERS.GET_ALL);
      const data = response.data;
      if (data && typeof data === 'object') {
        if ('value' in data && Array.isArray((data as any).value)) {
          return (data as any).value;
        }
        if ('isSuccess' in data && data.isSuccess && Array.isArray((data as any).value)) {
          return (data as any).value;
        }
        // If data has data property (nested wrapper)
        if ('data' in data && Array.isArray((data as any).data)) {
          return (data as any).data;
        }
      }
      if (Array.isArray(data)) {
        return data;
      }
      return [];
    } catch (err) {
      console.error('Failed to fetch users:', err);
      return [];
    }
  }
  async createUser(user: Omit<LimsUser, 'id'>): Promise<LimsUser> {
    const response = await axiosInstance.post<LimsUser>(API_ENDPOINTS.ADMINISTRATION.USERS.CREATE, user);
    return response.data;
  }
  async updateUser(id: number, user: Partial<LimsUser>): Promise<LimsUser> {
    const response = await axiosInstance.put<LimsUser>(API_ENDPOINTS.ADMINISTRATION.USERS.UPDATE(id), user);
    return response.data;
  }
  async deleteUser(id: number): Promise<void> {
    await axiosInstance.delete(API_ENDPOINTS.ADMINISTRATION.USERS.DELETE(id));
  }

  // Products CRUD
  async getProducts(): Promise<Product[]> {
    const response = await axiosInstance.get<Product[]>(API_ENDPOINTS.ADMINISTRATION.PRODUCTS.GET_ALL);
    return response.data;
  }
  async createProduct(product: Omit<Product, 'id'>): Promise<Product> {
    const response = await axiosInstance.post<Product>(API_ENDPOINTS.ADMINISTRATION.PRODUCTS.CREATE, product);
    return response.data;
  }
  async updateProduct(id: number, product: Partial<Product>): Promise<Product> {
    const response = await axiosInstance.put<Product>(API_ENDPOINTS.ADMINISTRATION.PRODUCTS.UPDATE(id), product);
    return response.data;
  }
  async deleteProduct(id: number): Promise<void> {
    await axiosInstance.delete(API_ENDPOINTS.ADMINISTRATION.PRODUCTS.DELETE(id));
  }

  // Phases CRUD
  async getPhases(): Promise<ProductPhase[]> {
    const response = await axiosInstance.get<ProductPhase[]>(API_ENDPOINTS.ADMINISTRATION.PHASES.GET_ALL);
    return response.data;
  }
  async createPhase(phase: Omit<ProductPhase, 'id'>): Promise<ProductPhase> {
    const response = await axiosInstance.post<ProductPhase>(API_ENDPOINTS.ADMINISTRATION.PHASES.CREATE, phase);
    return response.data;
  }
  async updatePhase(id: number, phase: Partial<ProductPhase>): Promise<ProductPhase> {
    const response = await axiosInstance.put<ProductPhase>(API_ENDPOINTS.ADMINISTRATION.PHASES.UPDATE(id), phase);
    return response.data;
  }
  async deletePhase(id: number): Promise<void> {
    await axiosInstance.delete(API_ENDPOINTS.ADMINISTRATION.PHASES.DELETE(id));
  }

  // Analysis Types CRUD
  async getAnalysisTypes(): Promise<AnalysisType[]> {
    const response = await axiosInstance.get<AnalysisType[]>(API_ENDPOINTS.ADMINISTRATION.ANALYSIS_TYPES.GET_ALL);
    return response.data;
  }
  async createAnalysisType(type: Omit<AnalysisType, 'id'>): Promise<AnalysisType> {
    const response = await axiosInstance.post<AnalysisType>(API_ENDPOINTS.ADMINISTRATION.ANALYSIS_TYPES.CREATE, type);
    return response.data;
  }
  async updateAnalysisType(id: number, type: Partial<AnalysisType>): Promise<AnalysisType> {
    const response = await axiosInstance.put<AnalysisType>(API_ENDPOINTS.ADMINISTRATION.ANALYSIS_TYPES.UPDATE(id), type);
    return response.data;
  }
  async deleteAnalysisType(id: number): Promise<void> {
    await axiosInstance.delete(API_ENDPOINTS.ADMINISTRATION.ANALYSIS_TYPES.DELETE(id));
  }

  // Analysis Parameters CRUD
  async getAnalysisParameters(): Promise<AnalysisParameter[]> {
    const response = await axiosInstance.get<AnalysisParameter[]>(API_ENDPOINTS.ADMINISTRATION.ANALYSIS_PARAMETERS.GET_ALL);
    return response.data;
  }
  async createAnalysisParameter(param: Omit<AnalysisParameter, 'id'>): Promise<AnalysisParameter> {
    const response = await axiosInstance.post<AnalysisParameter>(API_ENDPOINTS.ADMINISTRATION.ANALYSIS_PARAMETERS.CREATE, param);
    return response.data;
  }
  async updateAnalysisParameter(id: number, param: Partial<AnalysisParameter>): Promise<AnalysisParameter> {
    const response = await axiosInstance.put<AnalysisParameter>(API_ENDPOINTS.ADMINISTRATION.ANALYSIS_PARAMETERS.UPDATE(id), param);
    return response.data;
  }
  async deleteAnalysisParameter(id: number): Promise<void> {
    await axiosInstance.delete(API_ENDPOINTS.ADMINISTRATION.ANALYSIS_PARAMETERS.DELETE(id));
  }

  // Laboratories CRUD
  async getLaboratories(): Promise<Laboratory[]> {
    const response = await axiosInstance.get<Laboratory[]>(API_ENDPOINTS.ADMINISTRATION.LABORATORIES.GET_ALL);
    return response.data;
  }
  async createLaboratory(lab: Omit<Laboratory, 'id'>): Promise<Laboratory> {
    const response = await axiosInstance.post<Laboratory>(API_ENDPOINTS.ADMINISTRATION.LABORATORIES.CREATE, lab);
    return response.data;
  }
  async updateLaboratory(id: number, lab: Partial<Laboratory>): Promise<Laboratory> {
    const response = await axiosInstance.put<Laboratory>(API_ENDPOINTS.ADMINISTRATION.LABORATORIES.UPDATE(id), lab);
    return response.data;
  }
  async deleteLaboratory(id: number): Promise<void> {
    await axiosInstance.delete(API_ENDPOINTS.ADMINISTRATION.LABORATORIES.DELETE(id));
  }



  // Measurement Units CRUD
  async getMeasurementUnits(): Promise<MeasurementUnit[]> {
    try {
      const response = await axiosInstance.get<any>(API_ENDPOINTS.ADMINISTRATION.UNITS.GET_ALL);
      const data = response.data;
      if (data && typeof data === 'object') {
        if ('value' in data && Array.isArray((data as any).value)) {
          return (data as any).value;
        }
        if ('isSuccess' in data && data.isSuccess && Array.isArray((data as any).value)) {
          return (data as any).value;
        }
        if ('data' in data && Array.isArray((data as any).data)) {
          return (data as any).data;
        }
      }
      if (Array.isArray(data)) {
        return data;
      }
      return [];
    } catch (err) {
      console.error('Failed to fetch measurement units:', err);
      return [];
    }
  }
  async createMeasurementUnit(unit: Omit<MeasurementUnit, 'id'>): Promise<MeasurementUnit> {
    const response = await axiosInstance.post<MeasurementUnit>(API_ENDPOINTS.ADMINISTRATION.UNITS.CREATE, unit);
    return response.data;
  }
  async updateMeasurementUnit(id: number, unit: Partial<MeasurementUnit>): Promise<MeasurementUnit> {
    const response = await axiosInstance.put<MeasurementUnit>(API_ENDPOINTS.ADMINISTRATION.UNITS.UPDATE(id), unit);
    return response.data;
  }
  async deleteMeasurementUnit(id: number): Promise<void> {
    await axiosInstance.delete(API_ENDPOINTS.ADMINISTRATION.UNITS.DELETE(id));
  }

  // Collection Points CRUD
  async getCollectionPoints(): Promise<CollectionPoint[]> {
    const response = await axiosInstance.get<CollectionPoint[]>(API_ENDPOINTS.ADMINISTRATION.COLLECTION_POINTS.GET_ALL);
    return response.data;
  }
  async createCollectionPoint(cp: Omit<CollectionPoint, 'id'>): Promise<CollectionPoint> {
    const response = await axiosInstance.post<CollectionPoint>(API_ENDPOINTS.ADMINISTRATION.COLLECTION_POINTS.CREATE, cp);
    return response.data;
  }
  async updateCollectionPoint(id: number, cp: Partial<CollectionPoint>): Promise<CollectionPoint> {
    const response = await axiosInstance.put<CollectionPoint>(API_ENDPOINTS.ADMINISTRATION.COLLECTION_POINTS.UPDATE(id), cp);
    return response.data;
  }
  async deleteCollectionPoint(id: number): Promise<void> {
    await axiosInstance.delete(API_ENDPOINTS.ADMINISTRATION.COLLECTION_POINTS.DELETE(id));
  }
}

export const administrationService = new AdministrationService();
export default administrationService;

