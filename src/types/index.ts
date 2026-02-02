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
  confirmPassword: string;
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
}

export interface Partner {
  id: string;
  name: string;
  logo: string;
  website: string;
  description: string;
  status: 'active' | 'inactive';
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
  status: 'active' | 'inactive';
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
