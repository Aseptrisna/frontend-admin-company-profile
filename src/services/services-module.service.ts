/**
 * Services Module Service
 * Handles company services/offerings API calls with enhanced interface
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';

export interface ServiceModule {
  id: string;
  title: string;
  description: string;
  icon: string;
  image?: string;
  features: string[];
  companyId: string;
  isActive: boolean;
}

export interface CreateServiceModuleData {
  title: string;
  description: string;
  icon: string;
  image?: string;
  features: string[];
  isActive?: boolean;
  companyId?: string;
}

export interface UpdateServiceModuleData extends Partial<CreateServiceModuleData> {}

class ServicesModuleService {
  /**
   * Get all services
   */
  async getAll(): Promise<ServiceModule[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.SERVICES.BASE);
  }

  /**
   * Create new service
   */
  async create(data: CreateServiceModuleData): Promise<ServiceModule> {
    return apiClient.post(API_CONFIG.ENDPOINTS.SERVICES.BASE, data);
  }

  /**
   * Get service by ID
   */
  async getById(id: string): Promise<ServiceModule> {
    return apiClient.get(API_CONFIG.ENDPOINTS.SERVICES.BY_ID(id));
  }

  /**
   * Update service
   */
  async update(id: string, data: UpdateServiceModuleData): Promise<ServiceModule> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.SERVICES.BY_ID(id), data);
  }

  /**
   * Delete service
   */
  async delete(id: string): Promise<void> {
    return apiClient.delete(API_CONFIG.ENDPOINTS.SERVICES.BY_ID(id));
  }

  /**
   * Toggle service active status
   */
  async toggleActive(id: string, isActive: boolean): Promise<ServiceModule> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.SERVICES.BY_ID(id), { isActive });
  }

  /**
   * Upload service image
   */
  async uploadImage(id: string, file: File, onProgress?: (progress: number) => void): Promise<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('image', file);
    return apiClient.uploadFile(`${API_CONFIG.ENDPOINTS.SERVICES.BY_ID(id)}/upload-image`, formData, onProgress);
  }
}

export const servicesModuleService = new ServicesModuleService();
export default servicesModuleService;
