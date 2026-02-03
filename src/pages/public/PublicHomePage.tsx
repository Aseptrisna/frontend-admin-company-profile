import React, { useEffect, useState } from 'react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useTheme } from '../../contexts/ThemeContext';
import { StorageService, STORAGE_KEYS } from '../../utils/storage';
import type { Service, News, Portfolio, Partner } from '../../types';

export const PublicHomePage: React.FC = () => {
  const { theme, settings, companySlug } = useTheme();
  const [services, setServices] = useState<Service[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [portfolio, setPortfolio] = useState<Portfolio[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);

  useEffect(() => {
    // Load data from namespaced localStorage
    const servicesData = StorageService.get<Service[]>(companySlug, STORAGE_KEYS.SERVICES);
    if (servicesData) {
      setServices(servicesData.filter((s: Service) => s.status === 'active').slice(0, 6));
    }

    const newsData = StorageService.get<News[]>(companySlug, STORAGE_KEYS.NEWS);
    if (newsData) {
      setNews(newsData.filter((n: News) => n.status === 'published').slice(0, 3));
    }

    const portfolioData = StorageService.get<Portfolio[]>(companySlug, STORAGE_KEYS.PORTFOLIO);
    if (portfolioData) {
      setPortfolio(portfolioData.filter((p: Portfolio) => p.isFeatured).slice(0, 6));
    }

    const partnersData = StorageService.get<Partner[]>(companySlug, STORAGE_KEYS.PARTNERS);
    if (partnersData) {
      setPartners(partnersData.filter((p: Partner) => p.status === 'active'));
    }
  }, [companySlug]);

  const buttonStyle = {
    backgroundColor: theme?.primaryColor || '#0ea5e9',
    color: theme?.backgroundColor || '#ffffff',
    borderRadius: theme?.buttonStyle === 'pill' ? '999px' : theme?.buttonStyle === 'rounded' ? '8px' : '2px',
  };

  const cardStyle = {
    borderRadius: theme?.borderRadius || '8px',
    ...(theme?.cardStyle === 'shadow' ? { boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' } : {}),
    ...(theme?.cardStyle === 'border' ? { border: '1px solid #e5e7eb' } : {}),
  };

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section 
        className="relative py-20 md:py-32"
        style={{
          background: `linear-gradient(135deg, ${theme?.primaryColor || '#0ea5e9'}, ${theme?.secondaryColor || '#7c3aed'})`
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 
            className="text-4xl md:text-6xl font-bold mb-6"
            style={{ color: theme?.backgroundColor || '#ffffff' }}
          >
            {settings?.siteTitle || 'Welcome to Our Company'}
          </h1>
          <p 
            className="text-xl md:text-2xl mb-8 opacity-90"
            style={{ color: theme?.backgroundColor || '#ffffff' }}
          >
            {settings?.siteTagline || 'Your trusted partner in business'}
          </p>
          <div className="flex gap-4 justify-center">
            <button
              className="px-8 py-3 font-semibold hover:opacity-90 transition-opacity"
              style={{
                ...buttonStyle,
                backgroundColor: theme?.backgroundColor || '#ffffff',
                color: theme?.primaryColor || '#0ea5e9'
              }}
            >
              Get Started
            </button>
            <button
              className="px-8 py-3 font-semibold hover:opacity-90 transition-opacity border-2"
              style={{
                ...buttonStyle,
                backgroundColor: 'transparent',
                color: theme?.backgroundColor || '#ffffff',
                borderColor: theme?.backgroundColor || '#ffffff'
              }}
            >
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* Services Section */}
      {services.length > 0 && (
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 
                className="text-3xl md:text-4xl font-bold mb-4"
                style={{ color: theme?.primaryColor || '#0ea5e9' }}
              >
                Our Services
              </h2>
              <p className="text-lg text-gray-600">What we offer to help your business grow</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="p-6 hover:scale-105 transition-transform duration-300"
                  style={cardStyle}
                >
                  <div className="text-4xl mb-4">{service.icon}</div>
                  <h3 className="text-xl font-bold mb-3" style={{ color: theme?.primaryColor }}>
                    {service.title}
                  </h3>
                  <p className="text-gray-600 mb-4">{service.description}</p>
                  {service.price && (
                    <p className="font-semibold" style={{ color: theme?.accentColor }}>
                      {service.price}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Portfolio Section */}
      {portfolio.length > 0 && (
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 
                className="text-3xl md:text-4xl font-bold mb-4"
                style={{ color: theme?.primaryColor || '#0ea5e9' }}
              >
                Our Portfolio
              </h2>
              <p className="text-lg text-gray-600">Projects we're proud of</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {portfolio.map((project) => (
                <div
                  key={project.id}
                  className="overflow-hidden hover:shadow-xl transition-shadow duration-300"
                  style={cardStyle}
                >
                  <img 
                    src={project.image} 
                    alt={project.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-2" style={{ color: theme?.primaryColor }}>
                      {project.title}
                    </h3>
                    <p className="text-sm text-gray-500 mb-3">{project.client}</p>
                    <p className="text-gray-600">{project.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* News Section */}
      {news.length > 0 && (
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 
                className="text-3xl md:text-4xl font-bold mb-4"
                style={{ color: theme?.primaryColor || '#0ea5e9' }}
              >
                Latest News
              </h2>
              <p className="text-lg text-gray-600">Stay updated with our latest stories</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {news.map((article) => (
                <div
                  key={article.id}
                  className="overflow-hidden hover:shadow-xl transition-shadow duration-300"
                  style={cardStyle}
                >
                  <img 
                    src={article.image} 
                    alt={article.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-6">
                    <span 
                      className="text-xs font-semibold px-3 py-1 rounded-full"
                      style={{
                        backgroundColor: `${theme?.accentColor || '#ec4899'}20`,
                        color: theme?.accentColor || '#ec4899'
                      }}
                    >
                      {article.category}
                    </span>
                    <h3 className="text-xl font-bold mt-3 mb-2" style={{ color: theme?.primaryColor }}>
                      {article.title}
                    </h3>
                    <p className="text-gray-600 mb-3">{article.excerpt}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(article.publishedAt || '').toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Partners Section */}
      {partners.length > 0 && (
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 
                className="text-3xl md:text-4xl font-bold mb-4"
                style={{ color: theme?.primaryColor || '#0ea5e9' }}
              >
                Our Partners
              </h2>
              <p className="text-lg text-gray-600">Trusted by leading companies</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
              {partners.map((partner) => (
                <div
                  key={partner.id}
                  className="flex items-center justify-center p-4 grayscale hover:grayscale-0 transition-all duration-300"
                  style={cardStyle}
                >
                  <img 
                    src={partner.logo} 
                    alt={partner.name}
                    className="max-h-16 w-auto object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section 
        className="py-20 px-4 sm:px-6 lg:px-8"
        style={{
          background: `linear-gradient(135deg, ${theme?.secondaryColor || '#7c3aed'}, ${theme?.primaryColor || '#0ea5e9'})`
        }}
      >
        <div className="max-w-4xl mx-auto text-center">
          <h2 
            className="text-3xl md:text-4xl font-bold mb-6"
            style={{ color: theme?.backgroundColor || '#ffffff' }}
          >
            Ready to Get Started?
          </h2>
          <p 
            className="text-xl mb-8 opacity-90"
            style={{ color: theme?.backgroundColor || '#ffffff' }}
          >
            Contact us today and let's discuss how we can help your business grow
          </p>
          <button
            className="px-8 py-3 font-semibold hover:opacity-90 transition-opacity text-lg"
            style={{
              backgroundColor: theme?.backgroundColor || '#ffffff',
              color: theme?.primaryColor || '#0ea5e9',
              borderRadius: theme?.buttonStyle === 'pill' ? '999px' : theme?.buttonStyle === 'rounded' ? '8px' : '2px',
            }}
          >
            Contact Us
          </button>
        </div>
      </section>
    </PublicLayout>
  );
};
