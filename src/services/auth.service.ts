/**
 * Auth Service
 * Handles all authentication-related API calls
 */

import apiClient from './api.client';
import { API_CONFIG } from '../config/api.config';
import type { User } from '../types';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LoginResponse {
  access_token: string;
  user: User;
}

export interface VerifyEmailData {
  token: string;
}

export interface ForgotPasswordData {
  email: string;
}

export interface ResetPasswordData {
  token: string;
  password: string;
}

class AuthService {
  /**
   * Login user
   */
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    return apiClient.post(API_CONFIG.ENDPOINTS.AUTH.LOGIN, credentials);
  }

  /**
   * Register new user
   */
  async register(data: RegisterData): Promise<any> {
    return apiClient.post(API_CONFIG.ENDPOINTS.AUTH.REGISTER, data);
  }

  /**
   * Get current user profile
   */
  async getProfile(): Promise<User> {
    return apiClient.get(API_CONFIG.ENDPOINTS.AUTH.PROFILE);
  }

  /**
   * Verify email with token
   */
  async verifyEmail(data: VerifyEmailData): Promise<any> {
    return apiClient.post(API_CONFIG.ENDPOINTS.AUTH.VERIFY_EMAIL, data);
  }

  /**
   * Resend verification email
   */
  async resendVerification(email: string): Promise<any> {
    return apiClient.post(API_CONFIG.ENDPOINTS.AUTH.RESEND_VERIFICATION, { email });
  }

  /**
   * Request password reset
   */
  async forgotPassword(data: ForgotPasswordData): Promise<any> {
    return apiClient.post(API_CONFIG.ENDPOINTS.AUTH.FORGOT_PASSWORD, data);
  }

  /**
   * Reset password with token
   */
  async resetPassword(data: ResetPasswordData): Promise<any> {
    return apiClient.post(API_CONFIG.ENDPOINTS.AUTH.RESET_PASSWORD, data);
  }

  /**
   * Logout user (client-side only)
   */
  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
  }
}

export const authService = new AuthService();
export default authService;
