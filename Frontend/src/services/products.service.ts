import { axiosInstance } from '../api/axios';
import { API_ENDPOINTS } from '../api/endpoints';
import { Product, ProductPhase, AnalysisType } from '../types';

export class ProductsService {
  async getAllProducts(): Promise<Product[]> {
    const response = await axiosInstance.get<Product[]>(API_ENDPOINTS.PRODUCTS.GET_ALL);
    return response.data;
  }

  async getProductPhases(productId: string | number): Promise<ProductPhase[]> {
    const response = await axiosInstance.get<ProductPhase[]>(API_ENDPOINTS.PRODUCTS.GET_PHASES(productId));
    return response.data;
  }

  async getAnalysisTypesForPhase(phaseId: string | number): Promise<AnalysisType[]> {
    const response = await axiosInstance.get<AnalysisType[]>(API_ENDPOINTS.PRODUCTS.GET_ANALYSIS_TYPES(phaseId));
    return response.data;
  }

  async getAnalysisTypeNames(): Promise<{ id: number; name: string }[]> {
    const response = await axiosInstance.get<{ id: number; name: string }[]>(API_ENDPOINTS.PRODUCTS.GET_ANALYSIS_TYPE_NAMES);
    return response.data;
  }
}

export const productsService = new ProductsService();
export default productsService;

