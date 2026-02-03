/**
 * Payments Service
 * Handles payment submissions and approval workflow API calls
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { Payment } from '../types';

export interface CreatePaymentData {
  subscriptionId: string;
  paymentAccountId: string;
  amount: number;
  paymentMethod: 'bank_transfer' | 'e-wallet' | 'credit_card';
  paymentProof: string;
  notes?: string;
}

export interface UpdatePaymentData {
  amount?: number;
  paymentMethod?: 'bank_transfer' | 'e-wallet' | 'credit_card';
  paymentProof?: string;
  notes?: string;
}

export interface ApprovePaymentData {
  notes?: string;
}

export interface RejectPaymentData {
  reason: string;
}

class PaymentsService {
  /**
   * Get all payments
   */
  async getAll(params?: { status?: string; companyId?: string }): Promise<Payment[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.PAYMENTS.BASE, { params });
  }

  /**
   * Create new payment
   */
  async create(data: CreatePaymentData): Promise<Payment> {
    return apiClient.post(API_CONFIG.ENDPOINTS.PAYMENTS.BASE, data);
  }

  /**
   * Get payment by ID
   */
  async getById(id: string): Promise<Payment> {
    return apiClient.get(API_CONFIG.ENDPOINTS.PAYMENTS.BY_ID(id));
  }

  /**
   * Update payment
   */
  async update(id: string, data: UpdatePaymentData): Promise<Payment> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.PAYMENTS.BY_ID(id), data);
  }

  /**
   * Delete payment
   */
  async delete(id: string): Promise<void> {
    return apiClient.delete(API_CONFIG.ENDPOINTS.PAYMENTS.BY_ID(id));
  }

  /**
   * Approve payment (SuperAdmin only)
   */
  async approve(id: string, data?: ApprovePaymentData): Promise<Payment> {
    return apiClient.post(API_CONFIG.ENDPOINTS.PAYMENTS.APPROVE(id), data);
  }

  /**
   * Reject payment (SuperAdmin only)
   */
  async reject(id: string, data: RejectPaymentData): Promise<Payment> {
    return apiClient.post(API_CONFIG.ENDPOINTS.PAYMENTS.REJECT(id), data);
  }

  /**
   * Upload payment proof (replace base64 with file upload)
   */
  async uploadProof(paymentId: string, file: File): Promise<Payment> {
    const formData = new FormData();
    formData.append('proof', file);
    return apiClient.post(`/payments/${paymentId}/upload-proof`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }

  /**
   * Verify payment (SuperAdmin - check for issues before approval)
   */
  async verifyPayment(paymentId: string): Promise<Payment> {
    return apiClient.post(`/payments/${paymentId}/verify`);
  }
}

export const paymentsService = new PaymentsService();
export default paymentsService;
