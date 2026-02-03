/**
 * Careers Service
 * Handles job postings API calls
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { Career } from '../types';

export interface CreateCareerData {
  title: string;
  department: string;
  location: string;
  employmentType: 'full-time' | 'part-time' | 'contract' | 'internship';
  description: string;
  requirements: string[];
  responsibilities: string[];
  salaryMin?: number;
  salaryMax?: number;
  status: 'active' | 'inactive' | 'closed';
  postedAt?: Date;
  closedAt?: Date;
  companyId?: string;
}

export interface UpdateCareerData extends Partial<CreateCareerData> {}

class CareersService {
  /**
   * Get all careers
   */
  async getAll(params?: { status?: string; department?: string }): Promise<Career[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.CAREERS.BASE, { params });
  }

  /**
   * Create new career
   */
  async create(data: CreateCareerData): Promise<Career> {
    return apiClient.post(API_CONFIG.ENDPOINTS.CAREERS.BASE, data);
  }

  /**
   * Get career by ID
   */
  async getById(id: string): Promise<Career> {
    return apiClient.get(API_CONFIG.ENDPOINTS.CAREERS.BY_ID(id));
  }

  /**
   * Update career
   */
  async update(id: string, data: UpdateCareerData): Promise<Career> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.CAREERS.BY_ID(id), data);
  }

  /**
   * Delete career
   */
  async delete(id: string): Promise<void> {
    return apiClient.delete(API_CONFIG.ENDPOINTS.CAREERS.BY_ID(id));
  }
}

export const careersService = new CareersService();
export default careersService;
