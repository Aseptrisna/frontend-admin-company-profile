import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Button, Input, Card, Badge, Modal, FileUpload } from '../../components/common';
import { partnersService } from '../../services';
import type { Partner } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export const PartnersPage: React.FC = () => {
  const { user } = useAuth();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    logo: '',
    website: '',
    description: '',
  });

  useEffect(() => {
    loadPartners();
  }, []);

  const loadPartners = async () => {
    try {
      setIsLoading(true);
      const data = await partnersService.getAll();
      setPartners(data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load partners');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPartners = partners.filter(partner =>
    partner.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = () => {
    setEditingPartner(null);
    setUploadedFile(null);
    setFormData({
      name: '',
      logo: '',
      website: '',
      description: '',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (partner: Partner) => {
    setEditingPartner(partner);
    setUploadedFile(null);
    setFormData({
      name: partner.name,
      logo: partner.logo,
      website: partner.website,
      description: partner.description,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (partnerId: string) => {
    if (!window.confirm('Are you sure you want to delete this partner?')) {
      return;
    }

    try {
      await partnersService.delete(partnerId);
      setPartners(partners.filter(p => p.id !== partnerId));
      toast.success('Partner deleted successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete partner');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user?.companyId) {
      toast.error('No company ID found');
      console.error('User or companyId missing:', { user });
      return;
    }
    
    // Validation
    if (!formData.name?.trim()) {
      toast.error('Partner name is required');
      return;
    }
    if (!formData.website?.trim()) {
      toast.error('Website is required');
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      const submitData = {
        name: formData.name,
        logo: formData.logo,
        website: formData.website,
        description: formData.description,
        companyId: user.companyId,
      };

      let savedPartner: Partner;
      
      if (editingPartner) {
        savedPartner = await partnersService.update(editingPartner.id, submitData);
        
        // Upload logo if a new file was selected
        if (uploadedFile) {
          await partnersService.uploadLogo(savedPartner.id, uploadedFile);
          savedPartner = await partnersService.getById(savedPartner.id);
        }
        
        setPartners(partners.map(p => p.id === editingPartner.id ? savedPartner : p));
        toast.success('Partner updated successfully');
      } else {
        savedPartner = await partnersService.create(submitData);
        
        // Upload logo if a file was selected
        if (uploadedFile) {
          await partnersService.uploadLogo(savedPartner.id, uploadedFile);
          savedPartner = await partnersService.getById(savedPartner.id);
        }
        
        setPartners([...partners, savedPartner]);
        toast.success('Partner created successfully');
      }
      
      setIsModalOpen(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save partner');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Partners</h1>
            <p className="text-gray-600 mt-1">Manage your business partners</p>
          </div>
          <Button onClick={handleAdd}>
            <span className="mr-2">+</span> Add Partner
          </Button>
        </div>

        <Card>
          <div className="mb-6">
            <Input
              type="text"
              placeholder="Search partners..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              <p className="text-gray-500 mt-4">Loading partners...</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPartners.map((partner) => (
                  <div key={partner.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <img 
                        src={partner.logo} 
                        alt={partner.name} 
                        className="h-12 object-contain"
                      />
                      <Badge variant={partner.status === 'active' ? 'success' : 'error'}>
                        {partner.status}
                      </Badge>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{partner.name}</h3>
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">{partner.description}</p>
                    <a 
                      href={partner.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm text-primary-600 hover:text-primary-700 mb-4 block"
                    >
                      Visit Website →
                    </a>
                    <div className="flex gap-2 mt-4">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleEdit(partner)}
                        className="flex-1"
                      >
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(partner.id)}
                        className="flex-1"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {filteredPartners.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500">No partners found</p>
                </div>
              )}
            </>
          )}
        </Card>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        title={editingPartner ? 'Edit Partner' : 'Add New Partner'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Partner Name"
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            disabled={isSubmitting}
          />

          <FileUpload
            label="Partner Logo"
            accept="image/*"
            maxSize={5 * 1024 * 1024}
            onUpload={(file) => setUploadedFile(file)}
            currentFile={formData.logo}
            onRemove={() => {
              setUploadedFile(null);
              setFormData({ ...formData, logo: '' });
            }}
            disabled={isSubmitting}
          />

          <Input
            label="Website"
            type="url"
            required
            value={formData.website}
            onChange={(e) => setFormData({ ...formData, website: e.target.value })}
            disabled={isSubmitting}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
              rows={3}
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              disabled={isSubmitting}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : (editingPartner ? 'Update Partner' : 'Add Partner')}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
              className="flex-1"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
