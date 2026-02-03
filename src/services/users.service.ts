/**
 * Users Service
 * Handles user management API calls (SuperAdmin only)
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { User } from '../types';

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: 'admin' | 'superadmin';
  companyId?: string;
}

export interface UpdateUserData {
  name?: string;
  email?: string;
  password?: string;
  phone?: string;
  role?: 'admin' | 'superadmin';
  status?: 'active' | 'inactive' | 'suspended';
  companyId?: string;
}

export interface UserStatistics {
  total: number;
  active: number;
  inactive: number;
  suspended: number;
  pending: number;
  byRole: {
    superadmin: number;
    admin: number;
  };
}

class UsersService {
  /**
   * Get all users
   */
  async getAll(): Promise<User[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.USERS.BASE);
  }

  /**
   * Get user statistics
   */
  async getStatistics(): Promise<UserStatistics> {
    return apiClient.get(API_CONFIG.ENDPOINTS.USERS.STATISTICS);
  }

  /**
   * Create new user
   */
  async create(data: CreateUserData): Promise<User> {
    return apiClient.post(API_CONFIG.ENDPOINTS.USERS.BASE, data);
  }

  /**
   * Get user by ID
   */
  async getById(id: string): Promise<User> {
    return apiClient.get(API_CONFIG.ENDPOINTS.USERS.BY_ID(id));
  }

  /**
   * Update user
   */
  async update(id: string, data: UpdateUserData): Promise<User> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.USERS.BY_ID(id), data);
  }

  /**
   * Delete user
   */
  async delete(id: string): Promise<void> {
    return apiClient.delete(API_CONFIG.ENDPOINTS.USERS.BY_ID(id));
  }
}

export const usersService = new UsersService();
export default usersService;
