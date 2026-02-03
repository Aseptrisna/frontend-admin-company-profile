import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Button, Input, Card, Badge, Modal, FileUpload } from '../../components/common';
import { awardsService } from '../../services';
import type { Award } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export const AwardsPage: React.FC = () => {
  const { user } = useAuth();
  const [awards, setAwards] = useState<Award[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAward, setEditingAward] = useState<Award | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    organization: '',
    year: new Date().getFullYear(),
    description: '',
    image: '',
    category: '',
  });

  useEffect(() => {
    loadAwards();
  }, []);

  const loadAwards = async () => {
    try {
      setIsLoading(true);
      const data = await awardsService.getAll();
      setAwards(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load awards';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredAwards = awards.filter(award =>
    award.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    award.organization.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = () => {
    setEditingAward(null);
    setUploadedFile(null);
    setFormData({
      title: '',
      organization: '',
      year: new Date().getFullYear(),
      description: '',
      image: '',
      category: '',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (award: Award) => {
    setEditingAward(award);
    setUploadedFile(null);
    setFormData({
      title: award.title,
      organization: award.organization,
      year: award.year,
      description: award.description,
      image: award.image,
      category: award.category,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (awardId: string) => {
    if (!window.confirm('Are you sure you want to delete this award?')) {
      return;
    }

    try {
      await awardsService.delete(awardId);
      setAwards(awards.filter(a => a.id !== awardId));
      toast.success('Award deleted successfully');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete award';
      toast.error(message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user?.companyId) {
      toast.error('No company ID found');
      console.error('User or companyId missing:', { user });
      return;
    }
    
    if (!formData.title.trim() || !formData.organization.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (formData.year < 1900 || formData.year > new Date().getFullYear() + 1) {
      toast.error('Please enter a valid year');
      return;
    }

    try {
      setIsSubmitting(true);

      const awardData = {
        title: formData.title,
        issuer: formData.organization,
        year: formData.year,
        description: formData.description,
        certificateImage: formData.image,
        companyId: user.companyId,
      };

      let savedAward: Award;
      
      if (editingAward) {
        savedAward = await awardsService.update(editingAward.id, awardData);
        
        // Upload certificate image if a new file was selected
        if (uploadedFile) {
          await awardsService.uploadImage(savedAward.id, uploadedFile);
          savedAward = await awardsService.getById(savedAward.id);
        }
        
        setAwards(awards.map(a => a.id === editingAward.id ? savedAward : a));
        toast.success('Award updated successfully');
      } else {
        savedAward = await awardsService.create(awardData);
        
        // Upload certificate image if a file was selected
        if (uploadedFile) {
          await awardsService.uploadImage(savedAward.id, uploadedFile);
          savedAward = await awardsService.getById(savedAward.id);
        }
        
        setAwards([...awards, savedAward]);
        toast.success('Award created successfully');
      }
      
      setIsModalOpen(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to save award';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Awards & Recognition</h1>
            <p className="text-gray-600 mt-1">Showcase your achievements and accolades</p>
          </div>
          <Button onClick={handleAdd} disabled={isLoading}>
            <span className="mr-2">+</span> Add Award
          </Button>
        </div>

        <Card>
          <div className="mb-6">
            <Input
              type="text"
              placeholder="Search awards by title or organization..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              <p className="text-gray-500 mt-2">Loading awards...</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAwards.map((award) => (
                  <div key={award.id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                    <img 
                      src={award.image} 
                      alt={award.title} 
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant="warning">🏆 {award.year}</Badge>
                        <Badge variant="secondary">{award.category}</Badge>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{award.title}</h3>
                      <p className="text-sm text-gray-600 mb-2 font-medium">{award.organization}</p>
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{award.description}</p>
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleEdit(award)}
                          className="flex-1"
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(award.id)}
                          className="flex-1"
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredAwards.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500">No awards found</p>
                </div>
              )}
            </>
          )}
        </Card>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        title={editingAward ? 'Edit Award' : 'Add New Award'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Award Title"
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            disabled={isSubmitting}
          />

          <Input
            label="Organization"
            type="text"
            required
            placeholder="e.g. Tech Innovation Awards"
            value={formData.organization}
            onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
            disabled={isSubmitting}
          />

          <Input
            label="Year"
            type="number"
            required
            min="1900"
            max={new Date().getFullYear() + 1}
            value={formData.year}
            onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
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

          <FileUpload
            label="Certificate Image"
            accept="image/*"
            maxSize={5 * 1024 * 1024}
            onUpload={(file) => setUploadedFile(file)}
            currentFile={formData.image}
            onRemove={() => {
              setUploadedFile(null);
              setFormData({ ...formData, image: '' });
            }}
            disabled={isSubmitting}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <input
              list="award-categories"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              placeholder="Select or type a category"
              disabled={isSubmitting}
            />
            <datalist id="award-categories">
              <option value="Company" />
              <option value="Product" />
              <option value="Service" />
              <option value="HR" />
              <option value="Innovation" />
              <option value="Excellence" />
            </datalist>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : editingAward ? 'Update Award' : 'Add Award'}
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
