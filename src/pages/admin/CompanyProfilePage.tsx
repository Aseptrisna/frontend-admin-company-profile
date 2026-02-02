import React, { useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Button, Input, Card } from '../../components/common';
import { dummyCompanyProfile } from '../../data/dummyData';
import type { CompanyProfile } from '../../types';

export const CompanyProfilePage: React.FC = () => {
  const [profile, setProfile] = useState<CompanyProfile>(dummyCompanyProfile);
  const [isEditing, setIsEditing] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(false);
    alert('Company profile updated successfully!');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Company Profile</h1>
            <p className="text-gray-600 mt-1">Edit company information and details</p>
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
