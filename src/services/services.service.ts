/**
 * Services Service
 * Handles company services/offerings API calls
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { Service } from '../types';

export interface CreateServiceData {
  title: string;
  description: string;
  icon?: string;
  features?: string[];
  price?: number;
  duration?: string;
  category?: string;
}

export interface UpdateServiceData extends Partial<CreateServiceData> {}

class ServicesService {
  /**
   * Get all services
   */
  async getAll(): Promise<Service[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.SERVICES.BASE);
  }

  /**
   * Create new service
   */
  async create(data: CreateServiceData): Promise<Service> {
    return apiClient.post(API_CONFIG.ENDPOINTS.SERVICES.BASE, data);
  }

  /**
   * Get service by ID
   */
  async getById(id: string): Promise<Service> {
    return apiClient.get(API_CONFIG.ENDPOINTS.SERVICES.BY_ID(id));
  }

  /**
   * Update service
   */
  async update(id: string, data: UpdateServiceData): Promise<Service> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.SERVICES.BY_ID(id), data);
  }

  /**
   * Delete service
   */
  async delete(id: string): Promise<void> {
    return apiClient.delete(API_CONFIG.ENDPOINTS.SERVICES.BY_ID(id));
  }

  /**
   * Upload service image/icon
   */
  async uploadImage(id: string, file: File, onProgress?: (progress: number) => void): Promise<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('image', file);
    return apiClient.uploadFile(`${API_CONFIG.ENDPOINTS.SERVICES.BY_ID(id)}/upload-image`, formData, onProgress);
  }
}

export const servicesService = new ServicesService();
export default servicesService;
