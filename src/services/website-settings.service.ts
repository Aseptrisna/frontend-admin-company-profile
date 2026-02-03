/**
 * Website Settings Service
 * Handles website configuration API calls
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { WebsiteSetting } from '../types';

export interface CreateWebsiteSettingData {
  siteTitle: string;
  siteTagline?: string;
  logo?: string;
  favicon?: string;
  defaultDomain?: string;
  customDomain?: string;
  domainStatus?: 'not_configured' | 'pending' | 'verified' | 'failed';
  sslEnabled?: boolean;
  seoMeta?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
  analytics?: {
    googleAnalyticsId?: string;
    facebookPixelId?: string;
  };
  socialMedia?: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    twitter?: string;
    youtube?: string;
    tiktok?: string;
  };
  contact?: {
    phone?: string;
    email?: string;
    address?: string;
    whatsapp?: string;
  };
  themeId?: string;
}

export interface UpdateWebsiteSettingData extends Partial<CreateWebsiteSettingData> {}

class WebsiteSettingsService {
  /**
   * Get all website settings
   */
  async getAll(): Promise<WebsiteSetting[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.WEBSITE_SETTINGS.BASE);
  }

  /**
   * Get/auto-create settings for current company
   */
  async getMySettings(): Promise<WebsiteSetting> {
    return apiClient.get(API_CONFIG.ENDPOINTS.WEBSITE_SETTINGS.MY_SETTINGS);
  }

  /**
   * Create new website setting
   */
  async create(data: CreateWebsiteSettingData): Promise<WebsiteSetting> {
    return apiClient.post(API_CONFIG.ENDPOINTS.WEBSITE_SETTINGS.BASE, data);
  }

  /**
   * Get website setting by ID
   */
  async getById(id: string): Promise<WebsiteSetting> {
    return apiClient.get(API_CONFIG.ENDPOINTS.WEBSITE_SETTINGS.BY_ID(id));
  }

  /**
   * Update website setting
   */
  async update(id: string, data: UpdateWebsiteSettingData): Promise<WebsiteSetting> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.WEBSITE_SETTINGS.BY_ID(id), data);
  }

  /**
   * Delete website setting
   */
  async delete(id: string): Promise<void> {
    return apiClient.delete(API_CONFIG.ENDPOINTS.WEBSITE_SETTINGS.BY_ID(id));
  }

  /**
   * Upload website logo
   */
  async uploadLogo(id: string, file: File, onProgress?: (progress: number) => void): Promise<{ logoUrl: string }> {
    const formData = new FormData();
    formData.append('logo', file);
    return apiClient.uploadFile(`${API_CONFIG.ENDPOINTS.WEBSITE_SETTINGS.BY_ID(id)}/upload-logo`, formData, onProgress);
  }

  /**
   * Upload website favicon
   */
  async uploadFavicon(id: string, file: File, onProgress?: (progress: number) => void): Promise<{ faviconUrl: string }> {
    const formData = new FormData();
    formData.append('favicon', file);
    return apiClient.uploadFile(`${API_CONFIG.ENDPOINTS.WEBSITE_SETTINGS.BY_ID(id)}/upload-favicon`, formData, onProgress);
  }
}

export const websiteSettingsService = new WebsiteSettingsService();
export default websiteSettingsService;
