/**
 * Subscriptions Service
 * Handles subscription plans and management API calls
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { Subscription } from '../types';

export interface CreateSubscriptionData {
  companyId: string;
  plan: 'basic' | 'professional' | 'enterprise' | 'custom';
  billingCycle: 'monthly' | 'yearly';
  price: number;
  startDate: Date;
  endDate: Date;
  status: 'active' | 'expired' | 'cancelled' | 'pending';
  autoRenew: boolean;
  features: {
    maxWebsites: number;
    maxStorage: number;
    customDomain: boolean;
    prioritySupport: boolean;
  };
}

export interface UpdateSubscriptionData extends Partial<CreateSubscriptionData> {}

class SubscriptionsService {
  /**
   * Get all subscriptions
   */
  async getAll(): Promise<Subscription[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.SUBSCRIPTIONS.BASE);
  }

  /**
   * Get active subscription for current company
   */
  async getActive(): Promise<Subscription> {
    return apiClient.get(API_CONFIG.ENDPOINTS.SUBSCRIPTIONS.ACTIVE);
  }

  /**
   * Create new subscription
   */
  async create(data: CreateSubscriptionData): Promise<Subscription> {
    return apiClient.post(API_CONFIG.ENDPOINTS.SUBSCRIPTIONS.BASE, data);
  }

  /**
   * Get subscription by ID
   */
  async getById(id: string): Promise<Subscription> {
    return apiClient.get(API_CONFIG.ENDPOINTS.SUBSCRIPTIONS.BY_ID(id));
  }

  /**
   * Update subscription
   */
  async update(id: string, data: UpdateSubscriptionData): Promise<Subscription> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.SUBSCRIPTIONS.BY_ID(id), data);
  }

  /**
   * Delete subscription
   */
  async delete(id: string): Promise<void> {
    return apiClient.delete(API_CONFIG.ENDPOINTS.SUBSCRIPTIONS.BY_ID(id));
  }
}

export const subscriptionsService = new SubscriptionsService();
export default subscriptionsService;
