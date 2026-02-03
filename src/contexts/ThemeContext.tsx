import React, { createContext, useContext, useEffect, useState } from 'react';
import type { WebsiteTheme, WebsiteSettings } from '../types';
import { StorageService, STORAGE_KEYS } from '../utils/storage';

interface ThemeContextType {
  theme: WebsiteTheme | null;
  settings: WebsiteSettings | null;
  companySlug: string;
  applyTheme: (themeId: string) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode; companySlug?: string }> = ({ 
  children, 
  companySlug = 'default'
}) => {
  const [theme, setTheme] = useState<WebsiteTheme | null>(null);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);

  useEffect(() => {
    // Load website settings for this company
    const savedSettings = StorageService.get<WebsiteSettings>(companySlug, STORAGE_KEYS.SETTINGS);
    if (savedSettings) {
      setSettings(savedSettings);

      // Load theme
      const themeId = savedSettings.themeId || StorageService.get<string>(companySlug, STORAGE_KEYS.THEME_ID) || 'theme-1';
      const savedThemes = StorageService.get<WebsiteTheme[]>(companySlug, STORAGE_KEYS.THEMES);
      if (savedThemes) {
        const selectedTheme = savedThemes.find((t: WebsiteTheme) => t.id === themeId);
        if (selectedTheme) {
          setTheme(selectedTheme);
          applyThemeStyles(selectedTheme);
        }
      }
    }
  }, [companySlug]);

  const applyThemeStyles = (theme: WebsiteTheme) => {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', theme.primaryColor);
    root.style.setProperty('--secondary-color', theme.secondaryColor);
    root.style.setProperty('--accent-color', theme.accentColor);
    root.style.setProperty('--text-color', theme.textColor);
    root.style.setProperty('--bg-color', theme.backgroundColor);
    root.style.setProperty('--font-family', theme.fontFamily);
    root.style.setProperty('--font-size', theme.fontSize);
    root.style.setProperty('--border-radius', theme.borderRadius);
  };

  const applyTheme = (themeId: string) => {
    const savedThemes = StorageService.get<WebsiteTheme[]>(companySlug, STORAGE_KEYS.THEMES);
    if (savedThemes) {
      const selectedTheme = savedThemes.find((t: WebsiteTheme) => t.id === themeId);
      if (selectedTheme) {
        setTheme(selectedTheme);
        applyThemeStyles(selectedTheme);
      }
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, settings, companySlug, applyTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
