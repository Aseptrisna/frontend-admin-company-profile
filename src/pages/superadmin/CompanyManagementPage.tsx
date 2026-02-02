import React, { useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Button, Input, Card } from '../../components/common';
import { dummyCompanyProfile } from '../../data/dummyData';
import type { CompanyProfile } from '../../types';

export const CompanyManagementPage: React.FC = () => {
  const [profile, setProfile] = useState<CompanyProfile>(dummyCompanyProfile);
  const [isEditing, setIsEditing] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(false);
    alert('Company profile updated successfully!');
  };

  const handleAddValue = () => {
    setProfile({
      ...profile,
      values: [...profile.values, ''],
    });
  };

  const handleRemoveValue = (index: number) => {
    setProfile({
      ...profile,
      values: profile.values.filter((_, i) => i !== index),
    });
  };

  const handleValueChange = (index: number, value: string) => {
    setProfile({
      ...profile,
      values: profile.values.map((v, i) => i === index ? value : v),
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Company Management</h1>
            <p className="text-gray-600 mt-1">Manage company profile and information</p>
          </div>
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)}>
              <span className="mr-2">✏️</span> Edit Profile
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card title="Basic Information">
            <div className="space-y-4">
              <Input
                label="Company Name"
                type="text"
                required
                disabled={!isEditing}
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />

              <Input
                label="Tagline"
                type="text"
                disabled={!isEditing}
                value={profile.tagline}
                onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
                  rows={4}
                  disabled={!isEditing}
                  value={profile.description}
                  onChange={(e) => setProfile({ ...profile, description: e.target.value })}
                />
              </div>
            </div>
          </Card>

          <Card title="Mission & Vision">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mission</label>
                <textarea
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
                  rows={3}
                  disabled={!isEditing}
                  value={profile.mission}
                  onChange={(e) => setProfile({ ...profile, mission: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vision</label>
                <textarea
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
                  rows={3}
                  disabled={!isEditing}
                  value={profile.vision}
                  onChange={(e) => setProfile({ ...profile, vision: e.target.value })}
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-gray-700">Core Values</label>
                  {isEditing && (
                    <Button type="button" size="sm" onClick={handleAddValue}>
                      + Add Value
                    </Button>
                  )}
                </div>
                <div className="space-y-2">
                  {profile.values.map((value, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        type="text"
                        disabled={!isEditing}
                        value={value}
                        onChange={(e) => handleValueChange(index, e.target.value)}
                      />
                      {isEditing && (
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() => handleRemoveValue(index)}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          <Card title="Contact Information">
            <div className="space-y-4">
              <Input
                label="Address"
                type="text"
                disabled={!isEditing}
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Phone"
                  type="text"
                  disabled={!isEditing}
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                />

                <Input
                  label="Email"
                  type="email"
                  disabled={!isEditing}
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                />
              </div>

              <Input
                label="Website"
                type="url"
                disabled={!isEditing}
                value={profile.website}
                onChange={(e) => setProfile({ ...profile, website: e.target.value })}
              />
            </div>
          </Card>

          <Card title="Social Media">
            <div className="space-y-4">
              <Input
                label="Facebook"
                type="url"
                disabled={!isEditing}
                value={profile.socialMedia?.facebook || ''}
                onChange={(e) => setProfile({ 
                  ...profile, 
                  socialMedia: { ...profile.socialMedia, facebook: e.target.value } 
                })}
              />

              <Input
                label="Instagram"
                type="url"
                disabled={!isEditing}
                value={profile.socialMedia?.instagram || ''}
                onChange={(e) => setProfile({ 
                  ...profile, 
                  socialMedia: { ...profile.socialMedia, instagram: e.target.value } 
                })}
              />

              <Input
                label="LinkedIn"
                type="url"
                disabled={!isEditing}
                value={profile.socialMedia?.linkedin || ''}
                onChange={(e) => setProfile({ 
                  ...profile, 
                  socialMedia: { ...profile.socialMedia, linkedin: e.target.value } 
                })}
              />

              <Input
                label="Twitter"
                type="url"
                disabled={!isEditing}
                value={profile.socialMedia?.twitter || ''}
                onChange={(e) => setProfile({ 
                  ...profile, 
                  socialMedia: { ...profile.socialMedia, twitter: e.target.value } 
                })}
              />
            </div>
          </Card>

          <Card title="Branding">
            <div className="space-y-4">
              <Input
                label="Logo URL"
                type="url"
                disabled={!isEditing}
                value={profile.logo}
                onChange={(e) => setProfile({ ...profile, logo: e.target.value })}
              />
              {profile.logo && (
                <div className="mt-2">
                  <img src={profile.logo} alt="Logo" className="h-16 object-contain" />
                </div>
              )}

              <Input
                label="Cover Image URL"
                type="url"
                disabled={!isEditing}
                value={profile.coverImage}
                onChange={(e) => setProfile({ ...profile, coverImage: e.target.value })}
              />
              {profile.coverImage && (
                <div className="mt-2">
                  <img src={profile.coverImage} alt="Cover" className="w-full h-48 object-cover rounded-lg" />
                </div>
              )}
            </div>
          </Card>

          {isEditing && (
            <div className="flex gap-4">
              <Button type="submit" className="flex-1">
                Save Changes
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsEditing(false)}
                className="flex-1"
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
