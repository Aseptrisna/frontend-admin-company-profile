/**
 * Partners Service
 * Handles business partners API calls
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { Partner } from '../types';

export interface CreatePartnerData {
  name: string;
  logo: string;
  website?: string;
  description?: string;
  order?: number;
  companyId?: string;
}

export interface UpdatePartnerData extends Partial<CreatePartnerData> {}

class PartnersService {
  /**
   * Get all partners
   */
  async getAll(): Promise<Partner[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.PARTNERS.BASE);
  }

  /**
   * Create new partner
   */
  async create(data: CreatePartnerData): Promise<Partner> {
    return apiClient.post(API_CONFIG.ENDPOINTS.PARTNERS.BASE, data);
  }

  /**
   * Get partner by ID
   */
  async getById(id: string): Promise<Partner> {
    return apiClient.get(API_CONFIG.ENDPOINTS.PARTNERS.BY_ID(id));
  }

  /**
   * Update partner
   */
  async update(id: string, data: UpdatePartnerData): Promise<Partner> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.PARTNERS.BY_ID(id), data);
  }

  /**
   * Delete partner
   */
  async delete(id: string): Promise<void> {
    return apiClient.delete(API_CONFIG.ENDPOINTS.PARTNERS.BY_ID(id));
  }

  /**
   * Upload partner logo
   */
  async uploadLogo(id: string, file: File, onProgress?: (progress: number) => void): Promise<{ logoUrl: string }> {
    const formData = new FormData();
    formData.append('logo', file);
    return apiClient.uploadFile(`${API_CONFIG.ENDPOINTS.PARTNERS.BY_ID(id)}/upload-logo`, formData, onProgress);
  }
}

export const partnersService = new PartnersService();
export default partnersService;
