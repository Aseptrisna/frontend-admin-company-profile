/**
 * Themes Service
 * Handles website themes API calls
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { Theme } from '../types';

export interface CreateThemeData {
  name: string;
  description?: string;
  previewImage?: string;
  isDefault?: boolean;
  colorScheme: {
    primary: string;
    secondary: string;
    accent: string;
    text: string;
    background: string;
  };
  typography: {
    fontFamily: string;
    fontSize: {
      base: string;
      heading: string;
    };
  };
  layout: {
    type: 'modern' | 'classic' | 'minimal' | 'corporate';
    containerWidth: string;
    spacing: string;
  };
  components: {
    header: {
      height: string;
      background: string;
      sticky: boolean;
    };
    footer: {
      background: string;
      columns: number;
    };
    button: {
      borderRadius: string;
      size: string;
    };
    card: {
      borderRadius: string;
      shadow: string;
    };
  };
  animations: {
    enabled: boolean;
    speed: string;
  };
}

export interface UpdateThemeData extends Partial<CreateThemeData> {}

class ThemesService {
  /**
   * Get all themes
   */
  async getAll(): Promise<Theme[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.THEMES.BASE);
  }

  /**
   * Get default theme
   */
  async getDefault(): Promise<Theme> {
    return apiClient.get(API_CONFIG.ENDPOINTS.THEMES.DEFAULT);
  }

  /**
   * Create new theme (SuperAdmin only)
   */
  async create(data: CreateThemeData): Promise<Theme> {
    return apiClient.post(API_CONFIG.ENDPOINTS.THEMES.BASE, data);
  }

  /**
   * Get theme by ID
   */
  async getById(id: string): Promise<Theme> {
    return apiClient.get(API_CONFIG.ENDPOINTS.THEMES.BY_ID(id));
  }

  /**
   * Update theme (SuperAdmin only)
   */
  async update(id: string, data: UpdateThemeData): Promise<Theme> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.THEMES.BY_ID(id), data);
  }

  /**
   * Delete theme (SuperAdmin only)
   */
  async delete(id: string): Promise<void> {
    return apiClient.delete(API_CONFIG.ENDPOINTS.THEMES.BY_ID(id));
  }
}

export const themesService = new ThemesService();
export default themesService;
