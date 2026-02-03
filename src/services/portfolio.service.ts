/**
 * Portfolio Service
 * Handles portfolio/projects API calls
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { Portfolio } from '../types';

export interface CreatePortfolioData {
  title: string;
  description: string;
  image?: string;
  gallery?: string[];
  client?: string;
  category?: string;
  technologies?: string[];
  url?: string;
  completedAt?: Date;
  isFeatured?: boolean;
  companyId?: string;
}

export interface UpdatePortfolioData extends Partial<CreatePortfolioData> {}

class PortfolioService {
  /**
   * Get all portfolio items
   */
  async getAll(params?: { category?: string; featured?: boolean }): Promise<Portfolio[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.PORTFOLIO.BASE, { params });
  }

  /**
   * Create new portfolio item
   */
  async create(data: CreatePortfolioData): Promise<Portfolio> {
    return apiClient.post(API_CONFIG.ENDPOINTS.PORTFOLIO.BASE, data);
  }

  /**
   * Get portfolio by ID
   */
  async getById(id: string): Promise<Portfolio> {
    return apiClient.get(API_CONFIG.ENDPOINTS.PORTFOLIO.BY_ID(id));
  }

  /**
   * Update portfolio
   */
  async update(id: string, data: UpdatePortfolioData): Promise<Portfolio> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.PORTFOLIO.BY_ID(id), data);
  }

  /**
   * Delete portfolio
   */
  async delete(id: string): Promise<void> {
    return apiClient.delete(API_CONFIG.ENDPOINTS.PORTFOLIO.BY_ID(id));
  }

  /**
   * Upload portfolio image
   */
  async uploadImage(id: string, file: File, onProgress?: (progress: number) => void): Promise<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('image', file);
    return apiClient.uploadFile(`${API_CONFIG.ENDPOINTS.PORTFOLIO.BY_ID(id)}/upload-image`, formData, onProgress);
  }

  /**
   * Upload portfolio gallery images
   */
  async uploadGallery(id: string, files: File[], onProgress?: (progress: number) => void): Promise<{ galleryUrls: string[] }> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('gallery', file);
    });
    return apiClient.uploadFile(`${API_CONFIG.ENDPOINTS.PORTFOLIO.BY_ID(id)}/upload-gallery`, formData, onProgress);
  }
}

export const portfolioService = new PortfolioService();
export default portfolioService;
