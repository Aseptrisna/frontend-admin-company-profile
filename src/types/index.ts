export interface User {
  id: string;
  name: string;
  email: string;
  role: 'superadmin' | 'admin';
  avatar?: string;
  phone?: string;
  position?: string;
  status: 'active' | 'inactive' | 'pending';
  createdAt: string;
  lastLogin?: string;
  companyId?: string;
}

export interface Company {
  id: string;
  name: string;
  slug?: string;
  email: string;
  phone: string;
  address: string;
  description?: string;
  logo?: string;
  website?: string;
  industry?: string;
  size?: string;
  foundedYear?: number;
  mission?: string;
  vision?: string;
  values?: string[];
  subscriptionStatus?: 'active' | 'expired' | 'trial';
  subscriptionPlan?: string;
  startDate?: string;
  endDate?: string;
  autoRenew?: boolean;
  createdAt: string;
}

export interface Payment {
  id: string;
  companyId: string;
  subscriptionId?: string;
  amount: number;
  paymentMethod: string;
  paymentProof: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  notes?: string;
  invoiceId?: string;
  receiptId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  paymentId: string;
  invoiceNumber: string;
  companyId: string;
  amount: number;
  currency: string;
  status: 'draft' | 'issued' | 'paid' | 'cancelled';
  issuedAt?: string;
  dueAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionPlan {
  id: string;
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
  createdAt: string;
}

export interface SystemSettings {
  id: string;
  trialDuration: number;
  trialDurationUnit: 'days' | 'months';
  expiryNotificationDays: number;
  autoSuspendExpired: boolean;
  gracePeriodDays: number;
  defaultCurrency: string;
  allowManualPayment: boolean;
  requirePaymentProof: boolean;
  updatedAt: string;
  updatedBy: string;
}

export interface PaymentAccount {
  id: string;
  name: string;
  type: 'bank_transfer' | 'e-wallet';
  accountNumber: string;
  accountName?: string;
  bankName?: string;
  qrCode?: string;
  instructions?: string;
  isActive: boolean;
  isDefault: boolean;
  order?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface WebsiteTheme {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  textColor: string;
  backgroundColor: string;
  fontFamily: string;
  fontSize: string;
  borderRadius: string;
  layout: 'modern' | 'classic' | 'minimal' | 'corporate';
  headerStyle: 'fixed' | 'static' | 'transparent';
  footerStyle: 'simple' | 'detailed' | 'minimal';
  buttonStyle: 'rounded' | 'square' | 'pill';
  cardStyle: 'shadow' | 'border' | 'flat';
  animationSpeed: 'slow' | 'normal' | 'fast';
  isActive: boolean;
  isDefault: boolean;
  preview?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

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

export interface CompanyProfile {
  id: string;
  name: string;
  tagline: string;
  description: string;
  mission: string;
  vision: string;
  values: string[];
  address: string;
  phone: string;
  email: string;
  website: string;
  logo: string;
  coverImage: string;
  socialMedia: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    twitter?: string;
  };
}

export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  image: string;
  features: string[];
  price?: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface News {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image: string;
  category: string;
  author: string;
  publishedAt?: string;
  status: 'draft' | 'published';
  views: number;
}

export interface Gallery {
  id: string;
  title: string;
  description: string;
  image: string;
  category: string;
  createdAt: string;
  companyId?: string;
}

export interface Partner {
  id: string;
  name: string;
  logo: string;
  website: string;
  description: string;
  status: 'active' | 'inactive';
  companyId?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  position: string;
  bio: string;
  photo: string;
  email: string;
  phone?: string;
  socialMedia: {
    linkedin?: string;
    twitter?: string;
  };
  status: 'active' | 'inactive';
}

export interface Career {
  id: string;
  title: string;
  department: string;
  location: string;
  type: 'full-time' | 'part-time' | 'contract' | 'internship';
  description: string;
  requirements: string[];
  responsibilities: string[];
  salary?: string;
  deadline?: string;
  status: 'open' | 'closed';
  applicants: number;
  createdAt: string;
}

export interface Portfolio {
  id: string;
  title: string;
  client: string;
  category: string;
  description: string;
  image: string;
  gallery: string[];
  technologies: string[];
  projectUrl?: string;
  completedAt?: string;
  isFeatured?: boolean;
  companyId?: string;
}

export interface Award {
  id: string;
  title: string;
  organization: string;
  year: number;
  description: string;
  image: string;
  category: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalNews: number;
  totalServices: number;
  totalPortfolio: number;
  monthlyVisitors: number;
  activeJobs: number;
}

export interface WebsiteSettings {
  id: string;
  companyId: string;
  siteTitle: string;
  siteTagline: string;
  logo?: string;
  favicon?: string;
  defaultDomain: string; // {slug}.companypro.com
  customDomain?: string;
  domainStatus: 'not_configured' | 'pending' | 'verified' | 'failed';
  sslEnabled: boolean;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  googleAnalytics?: string;
  facebookPixel?: string;
  socialMedia: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    twitter?: string;
    youtube?: string;
    tiktok?: string;
  };
  contactInfo: {
    phone: string;
    email: string;
    address: string;
    whatsapp?: string;
  };
  themeId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MenuItem {
  id: string;
  label: string;
  url: string;
  linkType: 'internal' | 'external';
  parentId?: string;
  order: number;
  icon?: string;
  isVisible: boolean;
  children?: MenuItem[];
}

export interface MenuSettings {
  id: string;
  companyId: string;
  items: MenuItem[];
  position: 'header' | 'footer' | 'sidebar';
  updatedAt: string;
}

export interface CustomPage {
  id: string;
  companyId: string;
  title: string;
  slug: string;
  content: string; // HTML content
  metaTitle?: string;
  metaDescription?: string;
  status: 'draft' | 'published';
  template: 'default' | 'landing' | 'contact' | 'about';
  blocks?: ContentBlock[];
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContentBlock {
  id: string;
  type: 'hero' | 'features' | 'cta' | 'testimonials' | 'pricing' | 'text' | 'image' | 'video' | 'gallery';
  order: number;
  title?: string;
  subtitle?: string;
  content?: string;
  image?: string;
  images?: string[];
  buttonText?: string;
  buttonUrl?: string;
  backgroundColor?: string;
  textColor?: string;
  settings?: Record<string, any>;
}

export interface PaymentSubmission {
  id: string;
  companyId: string;
  companyName: string;
  subscriptionPlanId: string;
  subscriptionPlanName: string;
  amount: number;
  currency: string;
  duration: number;
  paymentMethodType: 'bank_transfer' | 'e-wallet' | 'crypto';
  paymentAccountId: string;
  paymentProofUrl: string;
  paymentProofFileName: string;
  transactionId: string;
  paymentDate: string;
  notes?: string;
  status: 'pending' | 'verified' | 'rejected';
  verifiedBy?: string;
  verifiedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CompanySubscription {
  id: string;
  companyId: string;
  planId: string;
  planName: string;
  status: 'active' | 'expired' | 'trial' | 'suspended' | 'cancelled' | 'pending';
  startDate: string;
  endDate: string;
  autoRenew: boolean;
  daysRemaining: number;
  gracePeriod: boolean;
}

// API Aliases for backend integration
export type Team = TeamMember;
export type Menu = MenuItem;
export type Theme = WebsiteTheme;
export type Subscription = CompanySubscription;
export type WebsiteSetting = WebsiteSettings;
