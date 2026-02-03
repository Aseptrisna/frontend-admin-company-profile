/**
 * Subscription Plans Service
 * Handles subscription plan management API calls
 */

import apiClient from './api.client';
import type { SubscriptionPlan, SystemSettings } from '../types';

export interface CreatePlanData {
  name: string;
  duration: number;
  durationUnit: 'days' | 'months' | 'years';
  price: number;
  currency: string;
  features: string[];
  maxUsers: number;
  maxStorage: number;
  isActive: boolean;
  isPopular?: boolean;
}

export interface UpdatePlanData extends Partial<CreatePlanData> {}

export interface UpdateSystemSettingsData {
  trialDuration?: number;
  trialDurationUnit?: 'days' | 'months';
  expiryNotificationDays?: number;
  autoSuspendExpired?: boolean;
  gracePeriodDays?: number;
  defaultCurrency?: string;
  allowManualPayment?: boolean;
  requirePaymentProof?: boolean;
}

class SubscriptionPlansService {
  /**
   * Get all subscription plans
   */
  async getAllPlans(): Promise<SubscriptionPlan[]> {
    return apiClient.get('/subscription-plans');
  }

  /**
   * Get active subscription plans
   */
  async getActivePlans(): Promise<SubscriptionPlan[]> {
    return apiClient.get('/subscription-plans/active');
  }

  /**
   * Get subscription plan by ID
   */
  async getPlanById(id: string): Promise<SubscriptionPlan> {
    return apiClient.get(`/subscription-plans/${id}`);
  }

  /**
   * Create new subscription plan
   */
  async createPlan(data: CreatePlanData): Promise<SubscriptionPlan> {
    return apiClient.post('/subscription-plans', data);
  }

  /**
   * Update subscription plan
   */
  async updatePlan(id: string, data: UpdatePlanData): Promise<SubscriptionPlan> {
    return apiClient.patch(`/subscription-plans/${id}`, data);
  }

  /**
   * Delete subscription plan
   */
  async deletePlan(id: string): Promise<void> {
    return apiClient.delete(`/subscription-plans/${id}`);
  }

  /**
   * Toggle plan active status
   */
  async togglePlanStatus(id: string): Promise<SubscriptionPlan> {
    return apiClient.patch(`/subscription-plans/${id}/toggle-status`);
  }

  /**
   * Get system settings
   */
  async getSystemSettings(): Promise<SystemSettings> {
    return apiClient.get('/system-settings');
  }

  /**
   * Update system settings
   */
  async updateSystemSettings(data: UpdateSystemSettingsData): Promise<SystemSettings> {
    return apiClient.patch('/system-settings', data);
  }
}

export const subscriptionPlansService = new SubscriptionPlansService();
export default subscriptionPlansService;
