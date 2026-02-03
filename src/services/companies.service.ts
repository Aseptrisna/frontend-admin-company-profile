/**
 * Companies Service
 * Handles company management API calls
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { Company } from '../types';

export interface CreateCompanyData {
  name: string;
  slug?: string;
  description?: string;
  logo?: string;
  website?: string;
  email?: string;
  phone?: string;
  address?: string;
  industry?: string;
  size?: string;
  foundedYear?: number;
  mission?: string;
  vision?: string;
  values?: string[];
}

export interface UpdateCompanyData extends Partial<CreateCompanyData> {}

export interface CompanyStatistics {
  total: number;
  active: number;
  inactive: number;
  suspended: number;
}

class CompaniesService {
  /**
   * Get all companies
   */
  async getAll(): Promise<Company[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.COMPANIES.BASE);
  }

  /**
   * Get company statistics
   */
  async getStatistics(): Promise<CompanyStatistics> {
    return apiClient.get(API_CONFIG.ENDPOINTS.COMPANIES.STATISTICS);
  }

  /**
   * Create new company
   */
  async create(data: CreateCompanyData): Promise<Company> {
    return apiClient.post(API_CONFIG.ENDPOINTS.COMPANIES.BASE, data);
  }

  /**
   * Get company by ID
   */
  async getById(id: string): Promise<Company> {
    return apiClient.get(API_CONFIG.ENDPOINTS.COMPANIES.BY_ID(id));
  }

  /**
   * Get company by slug
   */
  async getBySlug(slug: string): Promise<Company> {
    return apiClient.get(API_CONFIG.ENDPOINTS.COMPANIES.BY_SLUG(slug));
  }

  /**
   * Update company
   */
  async update(id: string, data: UpdateCompanyData): Promise<Company> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.COMPANIES.BY_ID(id), data);
  }

  /**
   * Delete company
   */
  async delete(id: string): Promise<void> {
    return apiClient.delete(API_CONFIG.ENDPOINTS.COMPANIES.BY_ID(id));
  }

  /**
   * Upload company logo
   */
  async uploadLogo(id: string, file: File, onProgress?: (progress: number) => void): Promise<{ logoUrl: string }> {
    const formData = new FormData();
    formData.append('logo', file);
    return apiClient.uploadFile(`${API_CONFIG.ENDPOINTS.COMPANIES.BY_ID(id)}/upload-logo`, formData, onProgress);
  }
}

export const companiesService = new CompaniesService();
export default companiesService;
