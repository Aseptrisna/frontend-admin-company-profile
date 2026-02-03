/**
 * Payment Accounts Service
 * Handles payment destination accounts API calls (SuperAdmin management)
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { PaymentAccount } from '../types';

export interface CreatePaymentAccountData {
  name: string;
  type: 'bank_transfer' | 'e-wallet';
  accountNumber: string;
  accountName: string;
  bankName?: string;
  qrCode?: string;
  instructions?: string;
  isDefault?: boolean;
  isActive?: boolean;
  order?: number;
}

export interface UpdatePaymentAccountData extends Partial<CreatePaymentAccountData> {}

class PaymentAccountsService {
  /**
   * Get all payment accounts
   */
  async getAll(): Promise<PaymentAccount[]> {
    return apiClient.get(API_CONFIG.ENDPOINTS.PAYMENT_ACCOUNTS.BASE);
  }

  /**
   * Get default payment account
   */
  async getDefault(): Promise<PaymentAccount> {
    return apiClient.get(API_CONFIG.ENDPOINTS.PAYMENT_ACCOUNTS.DEFAULT);
  }

  /**
   * Create new payment account (SuperAdmin only)
   */
  async create(data: CreatePaymentAccountData): Promise<PaymentAccount> {
    return apiClient.post(API_CONFIG.ENDPOINTS.PAYMENT_ACCOUNTS.BASE, data);
  }

  /**
   * Get payment account by ID
   */
  async getById(id: string): Promise<PaymentAccount> {
    return apiClient.get(API_CONFIG.ENDPOINTS.PAYMENT_ACCOUNTS.BY_ID(id));
  }

  /**
   * Update payment account (SuperAdmin only)
   */
  async update(id: string, data: UpdatePaymentAccountData): Promise<PaymentAccount> {
    return apiClient.patch(API_CONFIG.ENDPOINTS.PAYMENT_ACCOUNTS.BY_ID(id), data);
  }

  /**
   * Delete payment account (SuperAdmin only)
   */
  async delete(id: string): Promise<void> {
    return apiClient.delete(API_CONFIG.ENDPOINTS.PAYMENT_ACCOUNTS.BY_ID(id));
  }

  /**
   * Upload payment account QR code
   */
  async uploadQr(id: string, file: File, onProgress?: (progress: number) => void): Promise<{ qrCodeUrl: string }> {
    const formData = new FormData();
    formData.append('qrCode', file);
    return apiClient.uploadFile(`${API_CONFIG.ENDPOINTS.PAYMENT_ACCOUNTS.BY_ID(id)}/upload-qr`, formData, onProgress);
  }
}

export const paymentAccountsService = new PaymentAccountsService();
export default paymentAccountsService;
