/**
 * Menu Service
 * Handles navigation menu management API calls
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { Menu } from '../types';

export interface CreateMenuData {
  label: string;
  url: string;
  linkType: 'internal' | 'external';
  parentId?: string;
  order?: number;
  isVisible?: boolean;
  icon?: string;
  companyId?: string;
}

export interface UpdateMenuData extends Partial<CreateMenuData> {}

export interface MenuTree extends Menu {
  children: MenuTree[];
}

class MenuService {
  /**
   * Get all menu items
   */
  async getAll(): Promise<Menu[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.MENU.BASE);
  }

  /**
   * Get hierarchical menu tree
   */
  async getTree(): Promise<MenuTree[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.MENU.TREE);
  }

  /**
   * Create new menu item
   */
  async create(data: CreateMenuData): Promise<Menu> {
    return apiClient.post(API_CONFIG.ENDPOINTS.MENU.BASE, data);
  }

  /**
   * Get menu by ID
   */
  async getById(id: string): Promise<Menu> {
    return apiClient.get(API_CONFIG.ENDPOINTS.MENU.BY_ID(id));
  }

  /**
   * Update menu
   */
  async update(id: string, data: UpdateMenuData): Promise<Menu> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.MENU.BY_ID(id), data);
  }

  /**
   * Delete menu
   */
  async delete(id: string): Promise<void> {
    return apiClient.delete(API_CONFIG.ENDPOINTS.MENU.BY_ID(id));
  }
}

export const menuService = new MenuService();
export default menuService;
