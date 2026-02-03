/**
 * Team Service
 * Handles team members API calls
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { Team } from '../types';

export interface CreateTeamData {
  name: string;
  position: string;
  bio?: string;
  photo?: string;
  email?: string;
  phone?: string;
  linkedIn?: string;
  twitter?: string;
  facebook?: string;
  order?: number;
  companyId?: string;
}

export interface UpdateTeamData extends Partial<CreateTeamData> {}

class TeamService {
  /**
   * Get all team members
   */
  async getAll(): Promise<Team[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.TEAM.BASE);
  }

  /**
   * Create new team member
   */
  async create(data: CreateTeamData): Promise<Team> {
    return apiClient.post(API_CONFIG.ENDPOINTS.TEAM.BASE, data);
  }

  /**
   * Get team member by ID
   */
  async getById(id: string): Promise<Team> {
    return apiClient.get(API_CONFIG.ENDPOINTS.TEAM.BY_ID(id));
  }

  /**
   * Update team member
   */
  async update(id: string, data: UpdateTeamData): Promise<Team> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.TEAM.BY_ID(id), data);
  }

  /**
   * Delete team member
   */
  async delete(id: string): Promise<void> {
    return apiClient.delete(API_CONFIG.ENDPOINTS.TEAM.BY_ID(id));
  }

  /**
   * Upload team member photo
   */
  async uploadPhoto(id: string, file: File, onProgress?: (progress: number) => void): Promise<{ photoUrl: string }> {
    const formData = new FormData();
    formData.append('photo', file);
    return apiClient.uploadFile(`${API_CONFIG.ENDPOINTS.TEAM.BY_ID(id)}/upload-photo`, formData, onProgress);
  }
}

export const teamService = new TeamService();
export default teamService;
