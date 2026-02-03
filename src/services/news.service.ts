/**
 * News Service
 * Handles news/blog articles API calls
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { News } from '../types';

export interface CreateNewsData {
  title: string;
  slug?: string;
  content: string;
  excerpt?: string;
  image?: string;
  category?: string;
  status?: 'draft' | 'published';
  isFeatured?: boolean;
  publishedAt?: Date;
  author?: string;
  tags?: string[];
  companyId?: string;
}

export interface UpdateNewsData extends Partial<CreateNewsData> {}

class NewsService {
  /**
   * Get all news
   */
  async getAll(params?: { status?: string; category?: string; featured?: boolean }): Promise<News[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.NEWS.BASE, { params });
  }

  /**
   * Create new news
   */
  async create(data: CreateNewsData): Promise<News> {
    return apiClient.post(API_CONFIG.ENDPOINTS.NEWS.BASE, data);
  }

  /**
   * Get news by ID
   */
  async getById(id: string): Promise<News> {
    return apiClient.get(API_CONFIG.ENDPOINTS.NEWS.BY_ID(id));
  }

  /**
   * Update news
   */
  async update(id: string, data: UpdateNewsData): Promise<News> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.NEWS.BY_ID(id), data);
  }

  /**
   * Delete news
   */
  async delete(id: string): Promise<void> {
    return apiClient.delete(API_CONFIG.ENDPOINTS.NEWS.BY_ID(id));
  }

  /**
   * Upload news image
   */
  async uploadImage(id: string, file: File, onProgress?: (progress: number) => void): Promise<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('image', file);
    return apiClient.uploadFile(`${API_CONFIG.ENDPOINTS.NEWS.BY_ID(id)}/upload-image`, formData, onProgress);
  }
}

export const newsService = new NewsService();
export default newsService;
