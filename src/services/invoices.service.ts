/**
 * Invoices Service
 * Handles invoice-related API calls
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { Invoice } from '../types';

class InvoicesService {
  /**
   * Get invoice by payment ID
   */
  async getByPayment(paymentId: string): Promise<Invoice> {
    return apiClient.get(`/invoices/payment/${paymentId}`);
  }
  
  /**
   * Get download URL for invoice PDF
   */
  downloadInvoice(invoiceId: string): string {
    return `${API_CONFIG.BASE_URL}/invoices/${invoiceId}/download`;
  }
}

export const invoicesService = new InvoicesService();
export default invoicesService;
