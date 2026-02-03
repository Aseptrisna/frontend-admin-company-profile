/**
 * Multi-tenant localStorage utility
 * Provides namespaced storage for each company
 */

export class StorageService {
  private static getKey(companySlug: string, key: string): string {
    return `${companySlug}_${key}`;
  }

  static set(companySlug: string, key: string, value: any): void {
    const namespacedKey = this.getKey(companySlug, key);
    localStorage.setItem(namespacedKey, JSON.stringify(value));
  }

  static get<T>(companySlug: string, key: string): T | null {
    const namespacedKey = this.getKey(companySlug, key);
    const item = localStorage.getItem(namespacedKey);
    return item ? JSON.parse(item) : null;
  }

  static remove(companySlug: string, key: string): void {
    const namespacedKey = this.getKey(companySlug, key);
    localStorage.removeItem(namespacedKey);
  }

  static clear(companySlug: string): void {
    // Clear all data for a specific company
    const prefix = `${companySlug}_`;
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith(prefix)) {
        localStorage.removeItem(key);
      }
    });
  }

  static getAllCompanies(): string[] {
    // Get list of all companies that have data
    const companies = new Set<string>();
    Object.keys(localStorage).forEach(key => {
      if (key.includes('_settings')) {
        const slug = key.split('_')[0];
        companies.add(slug);
      }
    });
    return Array.from(companies);
  }
}

// Storage keys constants
export const STORAGE_KEYS = {
  SETTINGS: 'settings',
  THEME_ID: 'themeId',
  THEMES: 'themes',
  MENU_ITEMS: 'menuItems',
  SERVICES: 'services',
  NEWS: 'news',
  PORTFOLIO: 'portfolio',
  PARTNERS: 'partners',
  PAGES: 'pages',
  PAYMENTS: 'payments',
  SUBSCRIPTION: 'subscription'
};
