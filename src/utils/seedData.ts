/**
 * Demo seed data for multi-tenant companies
 */

import { StorageService, STORAGE_KEYS } from './storage';
import type { WebsiteSettings, WebsiteTheme, MenuItem, Service, News, Portfolio, Partner } from '../types';

// Company A: Acme - Modern Tech Company (Blue Theme)
const acmeData = {
  settings: {
    id: 'acme-settings',
    companyId: 'acme',
    siteTitle: 'Acme Technologies',
    siteTagline: 'Innovation Through Technology',
    defaultDomain: 'acme.companypro.com',
    domainStatus: 'verified' as const,
    sslEnabled: true,
    socialMedia: {
      facebook: 'https://facebook.com/acmetech',
      twitter: 'https://twitter.com/acmetech',
      instagram: 'https://instagram.com/acmetech',
      linkedin: 'https://linkedin.com/company/acmetech',
      youtube: ''
    },
    contactInfo: {
      email: 'hello@acme.tech',
      phone: '+1 (555) 123-4567',
      address: '123 Tech Street, Silicon Valley, CA 94025'
    },
    themeId: 'acme-theme',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  } as WebsiteSettings,

  theme: {
    id: 'acme-theme',
    name: 'Modern Blue',
    primaryColor: '#0ea5e9',
    secondaryColor: '#0284c7',
    accentColor: '#06b6d4',
    textColor: '#1f2937',
    backgroundColor: '#ffffff',
    fontFamily: 'Inter, sans-serif',
    fontSize: '16px',
    borderRadius: '12px',
    layout: 'modern' as const,
    buttonStyle: 'rounded' as const,
    cardStyle: 'shadow' as const,
    headerStyle: 'fixed' as const,
    footerStyle: 'detailed' as const,
    animationSpeed: 'normal' as const,
    isActive: true,
    isDefault: false,
    createdAt: new Date().toISOString()
  } as WebsiteTheme,

  menuItems: [
    { id: '1', label: 'Home', url: '/', linkType: 'internal' as const, isVisible: true, order: 1 },
    { id: '2', label: 'Services', url: '#services', linkType: 'internal' as const, isVisible: true, order: 2 },
    { id: '3', label: 'Portfolio', url: '#portfolio', linkType: 'internal' as const, isVisible: true, order: 3 },
    { id: '4', label: 'News', url: '#news', linkType: 'internal' as const, isVisible: true, order: 4 },
    { id: '5', label: 'Contact', url: '#contact', linkType: 'internal' as const, isVisible: true, order: 5 }
  ] as MenuItem[],

  services: [
    { id: '1', title: 'Cloud Solutions', description: 'Scalable cloud infrastructure for modern businesses', icon: '☁️', image: '', features: [], status: 'active' as const, createdAt: new Date().toISOString() },
    { id: '2', title: 'AI Integration', description: 'Cutting-edge artificial intelligence solutions', icon: '🤖', image: '', features: [], status: 'active' as const, createdAt: new Date().toISOString() },
    { id: '3', title: 'Mobile Apps', description: 'Native iOS and Android app development', icon: '📱', image: '', features: [], status: 'active' as const, createdAt: new Date().toISOString() },
    { id: '4', title: 'Web Development', description: 'Modern responsive web applications', icon: '💻', image: '', features: [], status: 'active' as const, createdAt: new Date().toISOString() },
    { id: '5', title: 'DevOps', description: 'CI/CD pipeline and infrastructure automation', icon: '⚙️', image: '', features: [], status: 'active' as const, createdAt: new Date().toISOString() },
    { id: '6', title: 'Consulting', description: 'Strategic technology consulting services', icon: '💼', image: '', features: [], status: 'active' as const, createdAt: new Date().toISOString() }
  ] as Service[],

  news: [
    { id: '1', title: 'Acme Launches New AI Platform', slug: 'acme-launches-ai-platform', excerpt: 'Revolutionary AI platform designed to transform business operations', content: '', image: '', category: 'Technology', author: 'John Doe', publishedAt: '2024-01-15', status: 'published' as const },
    { id: '2', title: 'Record Growth in Q4 2023', slug: 'record-growth-q4-2023', excerpt: 'Company achieves 200% year-over-year growth', content: '', image: '', category: 'Business', author: 'Jane Smith', publishedAt: '2024-01-10', status: 'published' as const },
    { id: '3', title: 'Partnership with Tech Giants', slug: 'partnership-tech-giants', excerpt: 'Strategic partnerships announced with industry leaders', content: '', image: '', category: 'Business', author: 'Mike Johnson', publishedAt: '2024-01-05', status: 'published' as const }
  ] as News[],

  portfolio: [
    { id: '1', title: 'E-Commerce Platform', client: 'RetailCo', description: 'Built scalable platform serving 1M+ users', category: 'Web', image: '', gallery: [], technologies: ['React', 'Node.js'], projectUrl: '', isFeatured: true },
    { id: '2', title: 'Healthcare App', client: 'HealthCare Inc', description: 'Telemedicine solution connecting patients and doctors', category: 'Mobile', image: '', gallery: [], technologies: ['React Native'], projectUrl: '', isFeatured: false },
    { id: '3', title: 'Financial Dashboard', client: 'FinTech Corp', description: 'Real-time analytics for investment firms', category: 'Web', image: '', gallery: [], technologies: ['Vue.js'], projectUrl: '', isFeatured: true },
    { id: '4', title: 'IoT Management', client: 'SmartHome Ltd', description: 'Smart device control system', category: 'IoT', image: '', gallery: [], technologies: ['Python', 'MQTT'], projectUrl: '', isFeatured: false }
  ] as Portfolio[],

  partners: [
    { id: '1', name: 'TechCorp', logo: '🏢', website: 'https://techcorp.com', description: 'Technology partner', status: 'active' as const },
    { id: '2', name: 'CloudNet', logo: '☁️', website: 'https://cloudnet.com', description: 'Cloud services', status: 'active' as const },
    { id: '3', name: 'DataSystems', logo: '📊', website: 'https://datasystems.com', description: 'Data solutions', status: 'active' as const }
  ] as Partner[]
};

// Company B: TechCorp - Corporate Consulting (Red Theme)
const techcorpData = {
  settings: {
    id: 'techcorp-settings',
    companyId: 'techcorp',
    siteTitle: 'TechCorp Consulting',
    siteTagline: 'Strategic Business Solutions',
    defaultDomain: 'techcorp.companypro.com',
    domainStatus: 'verified' as const,
    sslEnabled: true,
    socialMedia: {
      facebook: 'https://facebook.com/techcorp',
      twitter: 'https://twitter.com/techcorp',
      instagram: '',
      linkedin: 'https://linkedin.com/company/techcorp',
      youtube: 'https://youtube.com/techcorp'
    },
    contactInfo: {
      email: 'contact@techcorp.biz',
      phone: '+1 (555) 987-6543',
      address: '456 Business Ave, New York, NY 10001'
    },
    themeId: 'techcorp-theme',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  } as WebsiteSettings,

  theme: {
    id: 'techcorp-theme',
    name: 'Corporate Red',
    primaryColor: '#dc2626',
    secondaryColor: '#991b1b',
    accentColor: '#ef4444',
    textColor: '#1f2937',
    backgroundColor: '#ffffff',
    fontFamily: 'Georgia, serif',
    fontSize: '18px',
    borderRadius: '4px',
    layout: 'corporate' as const,
    buttonStyle: 'square' as const,
    cardStyle: 'border' as const,
    headerStyle: 'static' as const,
    footerStyle: 'simple' as const,
    animationSpeed: 'slow' as const,
    isActive: true,
    isDefault: false,
    createdAt: new Date().toISOString()
  } as WebsiteTheme,

  menuItems: [
    { id: '1', label: 'Home', url: '/', linkType: 'internal' as const, isVisible: true, order: 1 },
    { id: '2', label: 'About', url: '#about', linkType: 'internal' as const, isVisible: true, order: 2 },
    { id: '3', label: 'Services', url: '#services', linkType: 'internal' as const, isVisible: true, order: 3 },
    { id: '4', label: 'Case Studies', url: '#portfolio', linkType: 'internal' as const, isVisible: true, order: 4 },
    { id: '5', label: 'Insights', url: '#news', linkType: 'internal' as const, isVisible: true, order: 5 },
    { id: '6', label: 'Contact', url: '#contact', linkType: 'internal' as const, isVisible: true, order: 6 }
  ] as MenuItem[],

  services: [
    { id: '1', title: 'Strategy Consulting', description: 'Business strategy and digital transformation', icon: '📈', image: '', features: [], status: 'active' as const, createdAt: new Date().toISOString() },
    { id: '2', title: 'Management Consulting', description: 'Operational excellence and change management', icon: '📊', image: '', features: [], status: 'active' as const, createdAt: new Date().toISOString() },
    { id: '3', title: 'Technology Advisory', description: 'IT strategy and enterprise architecture', icon: '🔧', image: '', features: [], status: 'active' as const, createdAt: new Date().toISOString() },
    { id: '4', title: 'Risk Management', description: 'Compliance and security consulting', icon: '🛡️', image: '', features: [], status: 'active' as const, createdAt: new Date().toISOString() }
  ] as Service[],

  news: [
    { id: '1', title: 'Industry Report 2024', slug: 'industry-report-2024', excerpt: 'Annual insights on digital transformation trends', content: '', image: '', category: 'Research', author: 'Dr. Sarah Williams', publishedAt: '2024-01-20', status: 'published' as const },
    { id: '2', title: 'Leadership Summit Success', slug: 'leadership-summit-success', excerpt: 'Over 500 executives attended our annual event', content: '', image: '', category: 'Events', author: 'Michael Chen', publishedAt: '2024-01-12', status: 'published' as const }
  ] as News[],

  portfolio: [
    { id: '1', title: 'Fortune 500 Transformation', client: 'Fortune 500 Co', description: 'Led digital transformation for major corporation', category: 'Strategy', image: '', gallery: [], technologies: ['Strategy', 'Management'], projectUrl: '', isFeatured: true },
    { id: '2', title: 'Healthcare System Overhaul', client: 'HealthNet', description: 'Modernized operations for hospital network', category: 'Healthcare', image: '', gallery: [], technologies: ['Process Optimization'], projectUrl: '', isFeatured: false },
    { id: '3', title: 'Retail Chain Optimization', client: 'RetailMart', description: 'Supply chain and inventory improvements', category: 'Retail', image: '', gallery: [], technologies: ['Logistics', 'Analytics'], projectUrl: '', isFeatured: true }
  ] as Portfolio[],

  partners: [
    { id: '1', name: 'Global Finance', logo: '🏦', website: 'https://globalfinance.com', description: 'Financial services', status: 'active' as const },
    { id: '2', name: 'Enterprise Solutions', logo: '🏭', website: 'https://enterprise.com', description: 'Enterprise software', status: 'active' as const }
  ] as Partner[]
};

// Company C: Startup - Creative Agency (Purple Theme)
const startupData = {
  settings: {
    id: 'startup-settings',
    companyId: 'startup',
    siteTitle: 'Startup Creative',
    siteTagline: 'Design. Build. Inspire.',
    defaultDomain: 'startup.companypro.com',
    domainStatus: 'verified' as const,
    sslEnabled: true,
    socialMedia: {
      facebook: '',
      twitter: 'https://twitter.com/startupcreative',
      instagram: 'https://instagram.com/startupcreative',
      linkedin: 'https://linkedin.com/company/startup-creative',
      youtube: ''
    },
    contactInfo: {
      email: 'hi@startup.design',
      phone: '+1 (555) 246-8135',
      address: '789 Creative Blvd, Austin, TX 78701'
    },
    themeId: 'startup-theme',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  } as WebsiteSettings,

  theme: {
    id: 'startup-theme',
    name: 'Modern Purple',
    primaryColor: '#8b5cf6',
    secondaryColor: '#6d28d9',
    accentColor: '#a78bfa',
    textColor: '#374151',
    backgroundColor: '#fafafa',
    fontFamily: 'Poppins, sans-serif',
    fontSize: '16px',
    borderRadius: '16px',
    layout: 'modern' as const,
    buttonStyle: 'pill' as const,
    cardStyle: 'shadow' as const,
    headerStyle: 'transparent' as const,
    footerStyle: 'minimal' as const,
    animationSpeed: 'fast' as const,
    isActive: true,
    isDefault: false,
    createdAt: new Date().toISOString()
  } as WebsiteTheme,

  menuItems: [
    { id: '1', label: 'Home', url: '/', linkType: 'internal' as const, isVisible: true, order: 1 },
    { id: '2', label: 'Work', url: '#portfolio', linkType: 'internal' as const, isVisible: true, order: 2 },
    { id: '3', label: 'Services', url: '#services', linkType: 'internal' as const, isVisible: true, order: 3 },
    { id: '4', label: 'Blog', url: '#news', linkType: 'internal' as const, isVisible: true, order: 4 },
    { id: '5', label: 'Let\'s Talk', url: '#contact', linkType: 'internal' as const, isVisible: true, order: 5 }
  ] as MenuItem[],

  services: [
    { id: '1', title: 'Brand Identity', description: 'Logo, colors, and visual language that defines you', icon: '🎨', image: '', features: [], status: 'active' as const, createdAt: new Date().toISOString() },
    { id: '2', title: 'UI/UX Design', description: 'Beautiful interfaces that users love', icon: '✨', image: '', features: [], status: 'active' as const, createdAt: new Date().toISOString() },
    { id: '3', title: 'Web Design', description: 'Stunning websites that convert visitors', icon: '🌐', image: '', features: [], status: 'active' as const, createdAt: new Date().toISOString() },
    { id: '4', title: 'Motion Graphics', description: 'Engaging animations and video content', icon: '🎬', image: '', features: [], status: 'active' as const, createdAt: new Date().toISOString() },
    { id: '5', title: 'Social Media', description: 'Content that stands out and engages', icon: '📱', image: '', features: [], status: 'active' as const, createdAt: new Date().toISOString() }
  ] as Service[],

  news: [
    { id: '1', title: 'Award-Winning Campaign', slug: 'award-winning-campaign', excerpt: 'Our latest work recognized at Creative Awards 2024', content: '', image: '', category: 'Awards', author: 'Emma Davis', publishedAt: '2024-01-18', status: 'published' as const },
    { id: '2', title: 'Design Trends 2024', slug: 'design-trends-2024', excerpt: 'What\'s hot in design this year', content: '', image: '', category: 'Design', author: 'Alex Turner', publishedAt: '2024-01-14', status: 'published' as const },
    { id: '3', title: 'New Studio Opening', slug: 'new-studio-opening', excerpt: 'Expanding our creative space in downtown', content: '', image: '', category: 'Company', author: 'Chris Brown', publishedAt: '2024-01-08', status: 'published' as const }
  ] as News[],

  portfolio: [
    { id: '1', title: 'Fashion Brand Launch', client: 'Luxe Fashion', description: 'Complete brand identity for luxury fashion startup', category: 'Branding', image: '', gallery: [], technologies: ['Branding', 'Design'], projectUrl: '', isFeatured: true },
    { id: '2', title: 'Food Delivery App', client: 'FoodExpress', description: 'Delightful UX for restaurant ordering platform', category: 'Mobile', image: '', gallery: [], technologies: ['UI/UX', 'Mobile'], projectUrl: '', isFeatured: false },
    { id: '3', title: 'Coffee Shop Rebrand', client: 'Brew House', description: 'Fresh identity for local coffee chain', category: 'Branding', image: '', gallery: [], technologies: ['Branding', 'Photography'], projectUrl: '', isFeatured: true },
    { id: '4', title: 'Music Festival Website', client: 'Summer Beats', description: 'Interactive site with ticket sales integration', category: 'Web', image: '', gallery: [], technologies: ['Web Design', 'Development'], projectUrl: '', isFeatured: false },
    { id: '5', title: 'Fitness Brand Campaign', client: 'FitLife', description: 'Social media content that went viral', category: 'Social', image: '', gallery: [], technologies: ['Social Media', 'Content'], projectUrl: '', isFeatured: true }
  ] as Portfolio[],

  partners: [
    { id: '1', name: 'Creative Hub', logo: '🎨', website: 'https://creativehub.com', description: 'Creative community', status: 'active' as const },
    { id: '2', name: 'Design Awards', logo: '🏆', website: 'https://designawards.com', description: 'Design recognition', status: 'active' as const },
    { id: '3', name: 'Startup Accelerator', logo: '🚀', website: 'https://accelerator.com', description: 'Business support', status: 'active' as const }
  ] as Partner[]
};

/**
 * Seed all demo companies into localStorage
 */
export function seedDemoCompanies() {
  // Seed Acme
  StorageService.set('acme', STORAGE_KEYS.SETTINGS, acmeData.settings);
  StorageService.set('acme', STORAGE_KEYS.THEMES, [acmeData.theme]);
  StorageService.set('acme', STORAGE_KEYS.THEME_ID, acmeData.theme.id);
  StorageService.set('acme', STORAGE_KEYS.MENU_ITEMS, acmeData.menuItems);
  StorageService.set('acme', STORAGE_KEYS.SERVICES, acmeData.services);
  StorageService.set('acme', STORAGE_KEYS.NEWS, acmeData.news);
  StorageService.set('acme', STORAGE_KEYS.PORTFOLIO, acmeData.portfolio);
  StorageService.set('acme', STORAGE_KEYS.PARTNERS, acmeData.partners);

  // Seed TechCorp
  StorageService.set('techcorp', STORAGE_KEYS.SETTINGS, techcorpData.settings);
  StorageService.set('techcorp', STORAGE_KEYS.THEMES, [techcorpData.theme]);
  StorageService.set('techcorp', STORAGE_KEYS.THEME_ID, techcorpData.theme.id);
  StorageService.set('techcorp', STORAGE_KEYS.MENU_ITEMS, techcorpData.menuItems);
  StorageService.set('techcorp', STORAGE_KEYS.SERVICES, techcorpData.services);
  StorageService.set('techcorp', STORAGE_KEYS.NEWS, techcorpData.news);
  StorageService.set('techcorp', STORAGE_KEYS.PORTFOLIO, techcorpData.portfolio);
  StorageService.set('techcorp', STORAGE_KEYS.PARTNERS, techcorpData.partners);

  // Seed Startup
  StorageService.set('startup', STORAGE_KEYS.SETTINGS, startupData.settings);
  StorageService.set('startup', STORAGE_KEYS.THEMES, [startupData.theme]);
  StorageService.set('startup', STORAGE_KEYS.THEME_ID, startupData.theme.id);
  StorageService.set('startup', STORAGE_KEYS.MENU_ITEMS, startupData.menuItems);
  StorageService.set('startup', STORAGE_KEYS.SERVICES, startupData.services);
  StorageService.set('startup', STORAGE_KEYS.NEWS, startupData.news);
  StorageService.set('startup', STORAGE_KEYS.PORTFOLIO, startupData.portfolio);
  StorageService.set('startup', STORAGE_KEYS.PARTNERS, startupData.partners);

  console.log('✅ Demo companies seeded successfully!');
  console.log('- /site/acme - Acme Technologies (Blue Theme)');
  console.log('- /site/techcorp - TechCorp Consulting (Red Theme)');
  console.log('- /site/startup - Startup Creative (Purple Theme)');
}

/**
 * Clear all demo data
 */
export function clearDemoData() {
  StorageService.clear('acme');
  StorageService.clear('techcorp');
  StorageService.clear('startup');
  console.log('✅ Demo data cleared!');
}
