import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { StorageService, STORAGE_KEYS } from '../utils/storage';
import type { MenuItem } from '../types';

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme, settings, companySlug } = useTheme();
  const [menuItems, setMenuItems] = React.useState<MenuItem[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  React.useEffect(() => {
    const items = StorageService.get<MenuItem[]>(companySlug, STORAGE_KEYS.MENU_ITEMS);
    if (items) {
      setMenuItems(items.filter((item: MenuItem) => item.isVisible).sort((a: MenuItem, b: MenuItem) => a.order - b.order));
    }
  }, [companySlug]);

  const headerStyle = theme?.headerStyle || 'fixed';
  const footerStyle = theme?.footerStyle || 'detailed';

  return (
    <div className="min-h-screen flex flex-col" style={{ 
      fontFamily: theme?.fontFamily || 'Inter, sans-serif',
      fontSize: theme?.fontSize || '16px',
      color: theme?.textColor || '#1f2937',
      backgroundColor: theme?.backgroundColor || '#ffffff'
    }}>
      {/* Header */}
      <header 
        className={`${headerStyle === 'fixed' ? 'fixed top-0 left-0 right-0 z-50' : 'relative'} ${
          headerStyle === 'transparent' ? 'bg-transparent' : 'bg-white'
        } shadow-md`}
        style={{
          backgroundColor: headerStyle === 'transparent' ? 'transparent' : theme?.backgroundColor || '#ffffff'
        }}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3">
              {settings?.logo && (
                <img src={settings.logo} alt="Logo" className="h-10 w-auto" />
              )}
              <div>
                <div className="text-2xl font-bold" style={{ color: theme?.primaryColor || '#0ea5e9' }}>
                  {settings?.siteTitle || 'Company'}
                </div>
                {settings?.siteTagline && (
                  <div className="text-sm text-gray-600">{settings.siteTagline}</div>
                )}
              </div>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex space-x-8">
              {menuItems.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target={item.linkType === 'external' ? '_blank' : undefined}
                  rel={item.linkType === 'external' ? 'noopener noreferrer' : undefined}
                  className="hover:opacity-80 transition-opacity font-medium"
                  style={{ color: theme?.textColor || '#1f2937' }}
                >
                  {item.label}
                </a>
              ))}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4">
              {menuItems.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target={item.linkType === 'external' ? '_blank' : undefined}
                  rel={item.linkType === 'external' ? 'noopener noreferrer' : undefined}
                  className="block py-2 hover:opacity-80 transition-opacity"
                  style={{ color: theme?.textColor || '#1f2937' }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </a>
              ))}
            </div>
          )}
        </nav>
      </header>

      {/* Main Content */}
      <main className={`flex-1 ${headerStyle === 'fixed' ? 'mt-16' : ''}`}>
        {children}
      </main>

      {/* Footer */}
      <footer 
        className="mt-auto"
        style={{
          backgroundColor: theme?.primaryColor || '#0ea5e9',
          color: theme?.backgroundColor || '#ffffff'
        }}
      >
        {footerStyle === 'detailed' ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Company Info */}
              <div>
                <h3 className="text-lg font-bold mb-4">{settings?.siteTitle || 'Company'}</h3>
                <p className="text-sm opacity-90 mb-4">{settings?.siteTagline}</p>
                {settings?.contactInfo && (
                  <div className="space-y-2 text-sm opacity-90">
                    {settings.contactInfo.email && <div>📧 {settings.contactInfo.email}</div>}
                    {settings.contactInfo.phone && <div>📞 {settings.contactInfo.phone}</div>}
                  </div>
                )}
              </div>

              {/* Quick Links */}
              <div>
                <h3 className="text-lg font-bold mb-4">Quick Links</h3>
                <div className="space-y-2">
                  {menuItems.slice(0, 5).map((item) => (
                    <a
                      key={item.id}
                      href={item.url}
                      className="block text-sm opacity-90 hover:opacity-100 transition-opacity"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>

              {/* Social Media */}
              <div>
                <h3 className="text-lg font-bold mb-4">Follow Us</h3>
                <div className="flex space-x-4">
                  {settings?.socialMedia?.facebook && (
                    <a href={settings.socialMedia.facebook} target="_blank" rel="noopener noreferrer" className="hover:opacity-80">
                      📘
                    </a>
                  )}
                  {settings?.socialMedia?.instagram && (
                    <a href={settings.socialMedia.instagram} target="_blank" rel="noopener noreferrer" className="hover:opacity-80">
                      📷
                    </a>
                  )}
                  {settings?.socialMedia?.linkedin && (
                    <a href={settings.socialMedia.linkedin} target="_blank" rel="noopener noreferrer" className="hover:opacity-80">
                      💼
                    </a>
                  )}
                  {settings?.socialMedia?.twitter && (
                    <a href={settings.socialMedia.twitter} target="_blank" rel="noopener noreferrer" className="hover:opacity-80">
                      🐦
                    </a>
                  )}
                  {settings?.socialMedia?.youtube && (
                    <a href={settings.socialMedia.youtube} target="_blank" rel="noopener noreferrer" className="hover:opacity-80">
                      📺
                    </a>
                  )}
                </div>
              </div>
            </div>
            
            <div className="border-t border-white/20 mt-8 pt-8 text-center text-sm opacity-90">
              © {new Date().getFullYear()} {settings?.siteTitle || 'Company'}. All rights reserved.
            </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-sm opacity-90">
            © {new Date().getFullYear()} {settings?.siteTitle || 'Company'}. All rights reserved.
          </div>
        )}
      </footer>
    </div>
  );
};
