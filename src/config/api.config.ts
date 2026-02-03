/**
 * API Configuration
 * Central configuration for API endpoints and settings
 */

export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  TIMEOUT: Number(import.meta.env.VITE_API_TIMEOUT) || 30000,
  
  // Endpoints
  ENDPOINTS: {
    // Auth
    AUTH: {
      LOGIN: '/auth/login',
      REGISTER: '/auth/register',
      PROFILE: '/auth/profile',
      VERIFY_EMAIL: '/auth/verify-email',
      RESEND_VERIFICATION: '/auth/resend-verification',
      FORGOT_PASSWORD: '/auth/forgot-password',
      RESET_PASSWORD: '/auth/reset-password',
    },
    
    // Users
    USERS: {
      BASE: '/users',
      STATISTICS: '/users/statistics',
      BY_ID: (id: string) => `/users/${id}`,
    },
    
    // Companies
    COMPANIES: {
      BASE: '/companies',
      STATISTICS: '/companies/statistics',
      BY_SLUG: (slug: string) => `/companies/slug/${slug}`,
      BY_ID: (id: string) => `/companies/${id}`,
    },
    
    // Services
    SERVICES: {
      BASE: '/services',
      BY_ID: (id: string) => `/services/${id}`,
    },
    
    // News
    NEWS: {
      BASE: '/news',
      BY_ID: (id: string) => `/news/${id}`,
    },
    
    // Portfolio
    PORTFOLIO: {
      BASE: '/portfolio',
      BY_ID: (id: string) => `/portfolio/${id}`,
    },
    
    // Gallery
    GALLERY: {
      BASE: '/gallery',
      BY_ID: (id: string) => `/gallery/${id}`,
    },
    
    // Partners
    PARTNERS: {
      BASE: '/partners',
      BY_ID: (id: string) => `/partners/${id}`,
    },
    
    // Team
    TEAM: {
      BASE: '/team',
      BY_ID: (id: string) => `/team/${id}`,
    },
    
    // Careers
    CAREERS: {
      BASE: '/careers',
      BY_ID: (id: string) => `/careers/${id}`,
    },
    
    // Awards
    AWARDS: {
      BASE: '/awards',
      BY_ID: (id: string) => `/awards/${id}`,
    },
    
    // Themes
    THEMES: {
      BASE: '/themes',
      DEFAULT: '/themes/default',
      BY_ID: (id: string) => `/themes/${id}`,
    },
    
    // Subscriptions
    SUBSCRIPTIONS: {
      BASE: '/subscriptions',
      ACTIVE: '/subscriptions/active',
      BY_ID: (id: string) => `/subscriptions/${id}`,
    },
    
    // Payments
    PAYMENTS: {
      BASE: '/payments',
      BY_ID: (id: string) => `/payments/${id}`,
      APPROVE: (id: string) => `/payments/${id}/approve`,
      REJECT: (id: string) => `/payments/${id}/reject`,
    },
    
    // Payment Accounts
    PAYMENT_ACCOUNTS: {
      BASE: '/payment-accounts',
      DEFAULT: '/payment-accounts/default',
      BY_ID: (id: string) => `/payment-accounts/${id}`,
    },
    
    // Website Settings
    WEBSITE_SETTINGS: {
      BASE: '/website-settings',
      MY_SETTINGS: '/website-settings/my-settings',
      BY_ID: (id: string) => `/website-settings/${id}`,
    },
    
    // Menu
    MENU: {
      BASE: '/menu',
      TREE: '/menu/tree',
      BY_ID: (id: string) => `/menu/${id}`,
    },
  },
};

// Token storage keys
export const TOKEN_KEY = 'auth_token';
export const USER_KEY = 'auth_user';

// Request/Response types
export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  success?: boolean;
}

export interface ApiError {
  message: string;
  statusCode?: number;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
