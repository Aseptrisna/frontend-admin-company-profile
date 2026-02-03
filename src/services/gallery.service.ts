/**
 * Gallery Service
 * Handles image gallery API calls
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { Gallery } from '../types';

export interface CreateGalleryData {
  title: string;
  description?: string;
  image: string;
  category?: string;
  order?: number;
  companyId?: string;
}

export interface UpdateGalleryData extends Partial<CreateGalleryData> {}

class GalleryService {
  /**
   * Get all gallery images
   */
  async getAll(params?: { category?: string }): Promise<Gallery[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.GALLERY.BASE, { params });
  }

  /**
   * Create new gallery item
   */
  async create(data: CreateGalleryData): Promise<Gallery> {
    return apiClient.post(API_CONFIG.ENDPOINTS.GALLERY.BASE, data);
  }

  /**
   * Get gallery by ID
   */
  async getById(id: string): Promise<Gallery> {
    return apiClient.get(API_CONFIG.ENDPOINTS.GALLERY.BY_ID(id));
  }

  /**
   * Update gallery
   */
  async update(id: string, data: UpdateGalleryData): Promise<Gallery> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.GALLERY.BY_ID(id), data);
  }

  /**
   * Delete gallery
   */
  async delete(id: string): Promise<void> {
    return apiClient.delete(API_CONFIG.ENDPOINTS.GALLERY.BY_ID(id));
  }

  /**
   * Upload gallery image
   */
  async uploadImage(id: string, file: File, onProgress?: (progress: number) => void): Promise<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('image', file);
    return apiClient.uploadFile(`${API_CONFIG.ENDPOINTS.GALLERY.BY_ID(id)}/upload-image`, formData, onProgress);
  }
}

export const galleryService = new GalleryService();
export default galleryService;
