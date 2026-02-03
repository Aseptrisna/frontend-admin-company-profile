import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Button, Input, Card } from '../../components/common';
import { companiesService } from '../../services/companies.service';
import type { Company } from '../../types';
import type { UpdateCompanyData } from '../../services/companies.service';
import { useAuth } from '../../contexts/AuthContext';
import { PencilIcon, BuildingOfficeIcon, GlobeAltIcon, EnvelopeIcon, PhoneIcon, MapPinIcon } from '@heroicons/react/24/outline';

export const CompanyProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Company | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [formData, setFormData] = useState<UpdateCompanyData>({
    name: '',
    description: '',
    website: '',
    email: '',
    phone: '',
    address: '',
    industry: '',
    size: '',
    foundedYear: undefined,
    mission: '',
    vision: '',
    values: [],
  });

  useEffect(() => {
    loadCompanyProfile();
  }, [user]);

  const loadCompanyProfile = async () => {
    if (!user?.companyId) {
      toast.error('No company associated with this account');
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const data = await companiesService.getById(user.companyId);
      setProfile(data);
      setLogoPreview(data.logo || '');
      setFormData({
        name: data.name || '',
        description: data.description || '',
        website: data.website || '',
        email: data.email || '',
        phone: data.phone || '',
        address: data.address || '',
        industry: data.industry || '',
        size: data.size || '',
        foundedYear: data.foundedYear || undefined,
        mission: data.mission || '',
        vision: data.vision || '',
        values: data.values || [],
      });
    } catch (error: any) {
      toast.error(error.message || 'Failed to load company profile');
      console.error('Error loading company profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Logo file size must be less than 5MB');
        return;
      }

      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleValuesChange = (index: number, value: string) => {
    const newValues = [...(formData.values || [])];
    newValues[index] = value;
    setFormData({ ...formData, values: newValues });
  };

  const addValue = () => {
    setFormData({ ...formData, values: [...(formData.values || []), ''] });
  };

  const removeValue = (index: number) => {
    const newValues = (formData.values || []).filter((_, i) => i !== index);
    setFormData({ ...formData, values: newValues });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name?.trim()) {
      toast.error('Company name is required');
      return;
    }

    if (!user?.companyId) {
      toast.error('No company ID found');
      return;
    }

    try {
      setIsSubmitting(true);
      
      const cleanedData = {
        ...formData,
        values: (formData.values || []).filter(v => v.trim() !== ''),
      };

      await companiesService.update(user.companyId, cleanedData);

      if (logoFile) {
        try {
          await companiesService.uploadLogo(user.companyId, logoFile);
        } catch (error: any) {
          toast.error('Profile updated but logo upload failed: ' + (error.message || 'Unknown error'));
          console.error('Logo upload error:', error);
        }
      }

      toast.success('Company profile updated successfully!');
      setIsEditing(false);
      setLogoFile(null);
      await loadCompanyProfile();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update company profile');
      console.error('Error updating company profile:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setLogoFile(null);
    if (profile) {
      setLogoPreview(profile.logo || '');
      setFormData({
        name: profile.name || '',
        description: profile.description || '',
        website: profile.website || '',
        email: profile.email || '',
        phone: profile.phone || '',
        address: profile.address || '',
        industry: profile.industry || '',
        size: profile.size || '',
        foundedYear: profile.foundedYear || undefined,
        mission: profile.mission || '',
        vision: profile.vision || '',
        values: profile.values || [],
      });
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading company profile...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!profile) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <BuildingOfficeIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Company Profile</h3>
            <p className="text-gray-500">Unable to load company information</p>
          </div>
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
              Company Profile
            </h1>
            <p className="text-gray-600 mt-1">Manage your company information and branding</p>
          </div>
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} disabled={isSubmitting}>
              <PencilIcon className="w-5 h-5" />
              Edit Profile
            </Button>
          ) : (
            <Button variant="secondary" onClick={handleCancel} disabled={isSubmitting}>
              Cancel
            </Button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Logo Section */}
          <Card title="🎨 Company Logo">
            <div className="flex items-start gap-6">
              <div className="flex-shrink-0">
                {logoPreview ? (
                  <img src={logoPreview} alt="Company Logo" className="w-32 h-32 object-contain rounded-lg border-2 border-gray-200" />
                ) : (
                  <div className="w-32 h-32 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
                    <BuildingOfficeIcon className="w-12 h-12 text-gray-400" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload Logo
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  disabled={!isEditing || isSubmitting}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 disabled:opacity-50"
                />
                <p className="text-sm text-gray-500 mt-2">
                  Recommended: Square image, PNG or JPG, max 5MB
                </p>
              </div>
            </div>
          </Card>

          {/* Basic Information */}
          <Card title="📋 Basic Information">
            <div className="space-y-4">
              <Input
                label="Company Name"
                type="text"
                required
                disabled={!isEditing || isSubmitting}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                icon={<BuildingOfficeIcon className="w-5 h-5" />}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Industry"
                  type="text"
                  disabled={!isEditing || isSubmitting}
                  value={formData.industry || ''}
                  onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  placeholder="e.g., Technology, Finance, Healthcare"
                />

                <Input
                  label="Company Size"
                  type="text"
                  disabled={!isEditing || isSubmitting}
                  value={formData.size || ''}
                  onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                  placeholder="e.g., 1-10, 11-50, 51-200"
                />
              </div>

              <Input
                label="Founded Year"
                type="number"
                disabled={!isEditing || isSubmitting}
                value={formData.foundedYear || ''}
                onChange={(e) => setFormData({ ...formData, foundedYear: e.target.value ? parseInt(e.target.value) : undefined })}
                placeholder="e.g., 2020"
                min="1800"
                max={new Date().getFullYear()}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
                  rows={4}
                  disabled={!isEditing || isSubmitting}
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of your company"
                />
              </div>
            </div>
          </Card>

          {/* Contact Information */}
          <Card title="📞 Contact Information">
            <div className="space-y-4">
              <Input
                label="Address"
                type="text"
                disabled={!isEditing || isSubmitting}
                value={formData.address || ''}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                icon={<MapPinIcon className="w-5 h-5" />}
                placeholder="Full business address"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Phone"
                  type="tel"
                  disabled={!isEditing || isSubmitting}
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  icon={<PhoneIcon className="w-5 h-5" />}
                  placeholder="+1 234 567 8900"
                />

                <Input
                  label="Email"
                  type="email"
                  disabled={!isEditing || isSubmitting}
                  value={formData.email || ''}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  icon={<EnvelopeIcon className="w-5 h-5" />}
                  placeholder="contact@company.com"
                />
              </div>

              <Input
                label="Website"
                type="url"
                disabled={!isEditing || isSubmitting}
                value={formData.website || ''}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                icon={<GlobeAltIcon className="w-5 h-5" />}
                placeholder="https://www.company.com"
              />
            </div>
          </Card>

          {/* Mission & Vision */}
          <Card title="🎯 Mission & Vision">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mission Statement</label>
                <textarea
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
                  rows={3}
                  disabled={!isEditing || isSubmitting}
                  value={formData.mission || ''}
                  onChange={(e) => setFormData({ ...formData, mission: e.target.value })}
                  placeholder="What drives your company's purpose"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Vision Statement</label>
                <textarea
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
                  rows={3}
                  disabled={!isEditing || isSubmitting}
                  value={formData.vision || ''}
                  onChange={(e) => setFormData({ ...formData, vision: e.target.value })}
                  placeholder="Your company's future aspirations"
                />
              </div>
            </div>
          </Card>

          {/* Core Values */}
          <Card title="⭐ Core Values">
            <div className="space-y-3">
              {(formData.values || []).map((value, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={value}
                    onChange={(e) => handleValuesChange(index, e.target.value)}
                    disabled={!isEditing || isSubmitting}
                    placeholder={`Value ${index + 1}`}
                  />
                  {isEditing && !isSubmitting && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => removeValue(index)}
                      className="flex-shrink-0"
                    >
                      ✕
                    </Button>
                  )}
                </div>
              ))}
              {isEditing && !isSubmitting && (
                <Button type="button" variant="secondary" onClick={addValue} className="w-full">
                  + Add Value
                </Button>
              )}
              {(!formData.values || formData.values.length === 0) && !isEditing && (
                <p className="text-gray-500 text-sm">No values added yet</p>
              )}
            </div>
          </Card>

          {isEditing && (
            <div className="flex gap-4">
              <Button type="submit" className="flex-1" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Saving Changes...
                  </>
                ) : (
                  'Save Changes'
                )}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={handleCancel}
                className="flex-1"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            </div>
          )}
        </form>
      </div>
    </DashboardLayout>
  );
};
