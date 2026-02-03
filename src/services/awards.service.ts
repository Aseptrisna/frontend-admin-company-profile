/**
 * Awards Service
 * Handles awards and certifications API calls
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { Award } from '../types';

export interface CreateAwardData {
  title: string;
  issuer: string;
  year: number;
  description?: string;
  certificateImage?: string;
  order?: number;
  companyId?: string;
}

export interface UpdateAwardData extends Partial<CreateAwardData> {}

class AwardsService {
  /**
   * Get all awards
   */
  async getAll(): Promise<Award[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.AWARDS.BASE);
  }

  /**
   * Create new award
   */
  async create(data: CreateAwardData): Promise<Award> {
    return apiClient.post(API_CONFIG.ENDPOINTS.AWARDS.BASE, data);
  }

  /**
   * Get award by ID
   */
  async getById(id: string): Promise<Award> {
    return apiClient.get(API_CONFIG.ENDPOINTS.AWARDS.BY_ID(id));
  }

  /**
   * Update award
   */
  async update(id: string, data: UpdateAwardData): Promise<Award> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.AWARDS.BY_ID(id), data);
  }

  /**
   * Delete award
   */
  async delete(id: string): Promise<void> {
    return apiClient.delete(API_CONFIG.ENDPOINTS.AWARDS.BY_ID(id));
  }

  /**
   * Upload award certificate image
   */
  async uploadImage(id: string, file: File, onProgress?: (progress: number) => void): Promise<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('image', file);
    return apiClient.uploadFile(`${API_CONFIG.ENDPOINTS.AWARDS.BY_ID(id)}/upload-image`, formData, onProgress);
  }
}

export const awardsService = new AwardsService();
export default awardsService;
