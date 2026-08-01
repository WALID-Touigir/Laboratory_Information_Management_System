import axios from 'axios';
import { axiosInstance, tokenStorage } from '../api/axios';
import { API_ENDPOINTS } from '../api/endpoints';
import { LoginRequest } from '../dto/requests';
import { LoginResponse } from '../dto/responses';
import { LimsUser } from '../types';

export class AuthService {
  /**
   * Logs a user in.
   */
  // async login(request: LoginRequest): Promise<LoginResponse> {
  //   const response = await axiosInstance.post<LoginResponse>(API_ENDPOINTS.AUTH.LOGIN, request);
  //   const data = response.data;
  //   tokenStorage.setTokens(data.accessToken, data.refreshToken);
  //   return data;
  // }

  async login(request: LoginRequest): Promise<LoginResponse> {
  try {
    console.log("Calling:", API_ENDPOINTS.AUTH.LOGIN);

    const response = await axiosInstance.post<LoginResponse>(
      API_ENDPOINTS.AUTH.LOGIN,
      request
    );

    console.log("SUCCESS", response.data);

    tokenStorage.setTokens(
      response.data.accessToken,
      response.data.refreshToken
    );

    return response.data;
  } catch (e) {
    if (axios.isAxiosError(e)) {
      console.error("AXIOS ERROR", {
        message: e.message,
        code: e.code,
        status: e.response?.status,
        statusText: e.response?.statusText,
        data: e.response?.data
      });
    } else {
      console.error("UNKNOWN LOGIN ERROR", e instanceof Error ? e.message : e);
    }

    throw e;
  }
}

  /**
   * Logs a user out.
   */
  async logout(): Promise<void> {
    try {
      await axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT);
    } finally {
      tokenStorage.clearTokens();
    }
  }

  /**
   * Fetches current authenticated user profile
   * Backend Contract: GET /api/auth/me
   * Returns: LimsUser DTO containing id, title, department, fullName, email, role, isActive, avatarUrl
   */
  async getCurrentUser(): Promise<LimsUser> {
    const response = await axiosInstance.get<LimsUser>(API_ENDPOINTS.AUTH.ME);
    return response.data;
  }

  /**
   * Updates current authenticated user profile on the backend
   * Backend Contract: PUT /api/auth/me (or /api/profile)
   * Request DTO:
   * {
   *   "fullName": string,
   *   "email": string,
   *   "department": string
   * }
   * Response DTO: Updated LimsUser object
   */
  async updateProfile(data: { fullName?: string; email?: string; department?: string }): Promise<LimsUser> {
    const response = await axiosInstance.put<LimsUser>(API_ENDPOINTS.AUTH.ME, data);
    return response.data;
  }
}

export const authService = new AuthService();
export default authService;

