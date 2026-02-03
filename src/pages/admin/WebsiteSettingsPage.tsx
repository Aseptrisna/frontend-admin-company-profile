import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { FileUpload } from '../../components/common';
import type { WebsiteSettings } from '../../types';
import { websiteSettingsService } from '../../services';
import { CheckCircleIcon, XCircleIcon, ClockIcon } from '@heroicons/react/24/outline';

export default function WebsiteSettingsPage() {
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadedLogo, setUploadedLogo] = useState<File | null>(null);
  const [uploadedFavicon, setUploadedFavicon] = useState<File | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setIsLoading(true);
      const data = await websiteSettingsService.getMySettings();
      setSettings(data);
      setUploadedLogo(null);
      setUploadedFavicon(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load website settings';
      toast.error(message);
      console.error('Load settings error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!settings) return;

    try {
      setIsSaving(true);

      // Upload logo if a new file is selected
      if (uploadedLogo) {
        const result = await websiteSettingsService.uploadLogo(settings.id, uploadedLogo);
        settings.logo = result.logoUrl;
      }

      // Upload favicon if a new file is selected
      if (uploadedFavicon) {
        const result = await websiteSettingsService.uploadFavicon(settings.id, uploadedFavicon);
        settings.favicon = result.faviconUrl;
      }

      const updated = await websiteSettingsService.update(settings.id, {
        siteTitle: settings.siteTitle,
        siteTagline: settings.siteTagline,
        logo: settings.logo,
        favicon: settings.favicon,
        customDomain: settings.customDomain,
        seoMeta: {
          title: settings.metaTitle,
          description: settings.metaDescription,
          keywords: settings.metaKeywords?.split(',').map(k => k.trim()),
        },
        analytics: {
          googleAnalyticsId: settings.googleAnalytics,
          facebookPixelId: settings.facebookPixel,
        },
        socialMedia: settings.socialMedia,
        contact: settings.contactInfo,
      });
      setSettings(updated);
      setUploadedLogo(null);
      setUploadedFavicon(null);
      toast.success('✅ Website settings saved successfully!');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to save website settings';
      toast.error(message);
      console.error('Save settings error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const getDomainStatusBadge = () => {
    if (!settings) return null;

    const statusConfig = {
      verified: { icon: CheckCircleIcon, color: 'text-green-500', bg: 'bg-green-50', text: 'Verified' },
      pending: { icon: ClockIcon, color: 'text-yellow-500', bg: 'bg-yellow-50', text: 'Pending' },
      failed: { icon: XCircleIcon, color: 'text-red-500', bg: 'bg-red-50', text: 'Failed' },
      not_configured: { icon: XCircleIcon, color: 'text-gray-500', bg: 'bg-gray-50', text: 'Not Configured' },
    };

    const config = statusConfig[settings.domainStatus];
    const Icon = config.icon;

    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${config.bg}`}>
        <Icon className={`w-5 h-5 ${config.color}`} />
        <span className={`text-sm font-medium ${config.color}`}>{config.text}</span>
      </div>
    );
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading website settings...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!settings) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <div className="text-6xl mb-4">⚠️</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Settings Not Available</h3>
          <p className="text-gray-500 mb-4">Unable to load website settings. Please try again.</p>
          <Button onClick={loadSettings}>Retry</Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Website Settings
          </h1>
          <p className="text-gray-600 mt-1">Configure your website settings and domain</p>
        </div>
        <Button onClick={handleSave} isLoading={isSaving}>
          💾 Save Changes
        </Button>
      </div>

      {/* Basic Settings */}
      <Card title="📝 Basic Information">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input
            label="Site Title"
            value={settings.siteTitle}
            onChange={(e) => setSettings({ ...settings, siteTitle: e.target.value })}
            placeholder="My Company"
          />
          <Input
            label="Site Tagline"
            value={settings.siteTagline}
            onChange={(e) => setSettings({ ...settings, siteTagline: e.target.value })}
            placeholder="Your trusted partner"
          />
          <FileUpload
            label="Logo"
            accept="image/*"
            maxSize={5 * 1024 * 1024}
            onUpload={(file) => setUploadedLogo(file)}
            currentFile={settings.logo}
            onRemove={() => {
              setUploadedLogo(null);
              setSettings({ ...settings, logo: '' });
            }}
            disabled={isSaving}
          />
          <FileUpload
            label="Favicon"
            accept="image/*"
            maxSize={2 * 1024 * 1024}
            onUpload={(file) => setUploadedFavicon(file)}
            currentFile={settings.favicon}
            onRemove={() => {
              setUploadedFavicon(null);
              setSettings({ ...settings, favicon: '' });
            }}
            disabled={isSaving}
          />
        </div>
      </Card>

      {/* Domain Settings */}
      <Card title="🌐 Domain Configuration">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Default Domain
            </label>
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={settings.defaultDomain}
                disabled
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
              />
              {getDomainStatusBadge()}
            </div>
            <p className="text-sm text-gray-500 mt-2">
              Your default subdomain is automatically configured and SSL enabled
            </p>
          </div>

          <div>
            <Input
              label="Custom Domain (Optional)"
              value={settings.customDomain || ''}
              onChange={(e) => setSettings({ ...settings, customDomain: e.target.value })}
              placeholder="www.mycompany.com"
            />
            <p className="text-sm text-gray-500 mt-1">Point your domain's DNS to our servers. Contact support for setup instructions.</p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">🔒 SSL Certificate</h4>
            <p className="text-sm text-blue-800">
              {settings.sslEnabled ? '✅ SSL is enabled and active' : '⚠️ SSL is not enabled'}
            </p>
          </div>
        </div>
      </Card>

      {/* SEO Settings */}
      <Card title="🔍 SEO Configuration">
        <div className="space-y-4">
          <Input
            label="Meta Title"
            value={settings.metaTitle || ''}
            onChange={(e) => setSettings({ ...settings, metaTitle: e.target.value })}
            placeholder="Best Company for..."
          />
          <p className="text-sm text-gray-500 mt-1">Optimal length: 50-60 characters</p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meta Description
            </label>
            <textarea
              value={settings.metaDescription || ''}
              onChange={(e) => setSettings({ ...settings, metaDescription: e.target.value })}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Brief description of your company..."
            />
            <p className="text-sm text-gray-500 mt-1">Optimal length: 150-160 characters</p>
          </div>
          <Input
            label="Meta Keywords"
            value={settings.metaKeywords || ''}
            onChange={(e) => setSettings({ ...settings, metaKeywords: e.target.value })}
            placeholder="business, services, company"
          />
          <p className="text-sm text-gray-500 mt-1">Separate with commas</p>
        </div>
      </Card>

      {/* Contact Information */}
      <Card title="📞 Contact Information">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input
            label="Phone"
            value={settings.contactInfo.phone}
            onChange={(e) => setSettings({ ...settings, contactInfo: { ...settings.contactInfo, phone: e.target.value } })}
            placeholder="+62 812 3456 7890"
          />
          <Input
            label="Email"
            type="email"
            value={settings.contactInfo.email}
            onChange={(e) => setSettings({ ...settings, contactInfo: { ...settings.contactInfo, email: e.target.value } })}
            placeholder="contact@company.com"
          />
          <Input
            label="WhatsApp"
            value={settings.contactInfo.whatsapp || ''}
            onChange={(e) => setSettings({ ...settings, contactInfo: { ...settings.contactInfo, whatsapp: e.target.value } })}
            placeholder="+62 812 3456 7890"
          />
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
            <textarea
              value={settings.contactInfo.address}
              onChange={(e) => setSettings({ ...settings, contactInfo: { ...settings.contactInfo, address: e.target.value } })}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Full business address..."
            />
          </div>
        </div>
      </Card>

      {/* Social Media */}
      <Card title="📱 Social Media Links">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input
            label="Facebook"
            value={settings.socialMedia.facebook || ''}
            onChange={(e) => setSettings({ ...settings, socialMedia: { ...settings.socialMedia, facebook: e.target.value } })}
            placeholder="https://facebook.com/yourcompany"
          />
          <Input
            label="Instagram"
            value={settings.socialMedia.instagram || ''}
            onChange={(e) => setSettings({ ...settings, socialMedia: { ...settings.socialMedia, instagram: e.target.value } })}
            placeholder="https://instagram.com/yourcompany"
          />
          <Input
            label="LinkedIn"
            value={settings.socialMedia.linkedin || ''}
            onChange={(e) => setSettings({ ...settings, socialMedia: { ...settings.socialMedia, linkedin: e.target.value } })}
            placeholder="https://linkedin.com/company/yourcompany"
          />
          <Input
            label="Twitter"
            value={settings.socialMedia.twitter || ''}
            onChange={(e) => setSettings({ ...settings, socialMedia: { ...settings.socialMedia, twitter: e.target.value } })}
            placeholder="https://twitter.com/yourcompany"
          />
          <Input
            label="YouTube"
            value={settings.socialMedia.youtube || ''}
            onChange={(e) => setSettings({ ...settings, socialMedia: { ...settings.socialMedia, youtube: e.target.value } })}
            placeholder="https://youtube.com/@yourcompany"
          />
          <Input
            label="TikTok"
            value={settings.socialMedia.tiktok || ''}
            onChange={(e) => setSettings({ ...settings, socialMedia: { ...settings.socialMedia, tiktok: e.target.value } })}
            placeholder="https://tiktok.com/@yourcompany"
          />
        </div>
      </Card>

      {/* Analytics */}
      <Card title="📊 Analytics & Tracking">
        <div className="space-y-4">
          <div>
            <Input
              label="Google Analytics ID"
              value={settings.googleAnalytics || ''}
              onChange={(e) => setSettings({ ...settings, googleAnalytics: e.target.value })}
              placeholder="G-XXXXXXXXXX"
            />
            <p className="text-sm text-gray-500 mt-1">Your Google Analytics Measurement ID</p>
          </div>
          <div>
            <Input
              label="Facebook Pixel ID"
              value={settings.facebookPixel || ''}
              onChange={(e) => setSettings({ ...settings, facebookPixel: e.target.value })}
              placeholder="123456789012345"
            />
            <p className="text-sm text-gray-500 mt-1">Your Facebook Pixel ID for tracking</p>
          </div>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} isLoading={isSaving} size="lg">
          💾 Save All Settings
        </Button>
      </div>
    </div>
    </DashboardLayout>
  );
}
