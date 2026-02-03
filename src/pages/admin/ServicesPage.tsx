import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Button, Input, Card, Badge, Modal, RichTextEditor, FileUpload } from '../../components/common';
import { servicesModuleService } from '../../services/services-module.service';
import type { ServiceModule, CreateServiceModuleData } from '../../services/services-module.service';
import { useAuth } from '../../contexts/AuthContext';

export const ServicesPage: React.FC = () => {
  const { user } = useAuth();
  const [services, setServices] = useState<ServiceModule[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceModule | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState<CreateServiceModuleData>({
    title: '',
    description: '',
    icon: '',
    image: '',
    features: [''],
    isActive: true,
  });

  // Fetch services on mount
  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      setIsLoading(true);
      const data = await servicesModuleService.getAll();
      setServices(data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load services');
      console.error('Error loading services:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredServices = services.filter(service =>
    service.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = () => {
    setEditingService(null);
    setUploadedFile(null);
    setFormData({
      title: '',
      description: '',
      icon: '',
      image: '',
      features: [''],
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const handleEdit = (service: ServiceModule) => {
    setEditingService(service);
    setUploadedFile(null);
    setFormData({
      title: service.title,
      description: service.description,
      icon: service.icon,
      image: service.image || '',
      features: service.features.length > 0 ? service.features : [''],
      isActive: service.isActive,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (serviceId: string) => {
    if (!window.confirm('Are you sure you want to delete this service? This action cannot be undone.')) {
      return;
    }

    try {
      setIsDeleting(serviceId);
      await servicesModuleService.delete(serviceId);
      setServices(services.filter(s => s.id !== serviceId));
      toast.success('Service deleted successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete service');
      console.error('Error deleting service:', error);
    } finally {
      setIsDeleting(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!user?.companyId) {
      toast.error('No company ID found');
      console.error('User or companyId missing:', { user });
      return;
    }
    
    if (!formData.title.trim()) {
      toast.error('Service title is required');
      return;
    }
    if (!formData.description.trim()) {
      toast.error('Service description is required');
      return;
    }
    if (!formData.icon.trim()) {
      toast.error('Service icon is required');
      return;
    }

    // Filter out empty features
    const cleanedFeatures = formData.features.filter(f => f.trim() !== '');
    if (cleanedFeatures.length === 0) {
      toast.error('At least one feature is required');
      return;
    }

    const dataToSubmit: CreateServiceModuleData = {
      ...formData,
      features: cleanedFeatures,
      companyId: user.companyId,
    };

    try {
      setIsSubmitting(true);

      let savedService: ServiceModule;

      if (editingService) {
        savedService = await servicesModuleService.update(editingService.id, dataToSubmit);
        
        // Upload image if a new file was selected
        if (uploadedFile) {
          await servicesModuleService.uploadImage(savedService.id, uploadedFile);
          savedService = await servicesModuleService.getById(savedService.id);
        }
        
        setServices(services.map(s => s.id === editingService.id ? savedService : s));
        toast.success('Service updated successfully');
      } else {
        savedService = await servicesModuleService.create(dataToSubmit);
        
        // Upload image if a file was selected
        if (uploadedFile) {
          await servicesModuleService.uploadImage(savedService.id, uploadedFile);
          savedService = await servicesModuleService.getById(savedService.id);
        }
        
        setServices([savedService, ...services]);
        toast.success('Service created successfully');
      }

      setIsModalOpen(false);
      setEditingService(null);
    } catch (error: any) {
      toast.error(error.message || `Failed to ${editingService ? 'update' : 'create'} service`);
      console.error('Error submitting service:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddFeature = () => {
    setFormData({ ...formData, features: [...formData.features, ''] });
  };

  const handleRemoveFeature = (index: number) => {
    setFormData({ 
      ...formData, 
      features: formData.features.filter((_, i) => i !== index) 
    });
  };

  const handleFeatureChange = (index: number, value: string) => {
    setFormData({
      ...formData,
      features: formData.features.map((f, i) => i === index ? value : f),
    });
  };

  const handleToggleActive = async (serviceId: string, currentStatus: boolean) => {
    try {
      const updated = await servicesModuleService.toggleActive(serviceId, !currentStatus);
      setServices(services.map(s => s.id === serviceId ? updated : s));
      toast.success(`Service ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update service status');
      console.error('Error toggling service status:', error);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Services</h1>
            <p className="text-gray-600 mt-1">Manage your company services</p>
          </div>
          <Button onClick={handleAdd}>
            <span className="mr-2">+</span> Add Service
          </Button>
        </div>

        <Card>
          <div className="mb-6">
            <Input
              type="text"
              placeholder="Search services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              <p className="text-gray-500 mt-4">Loading services...</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Features</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredServices.map((service) => (
                      <tr key={service.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <span className="text-2xl mr-3">{service.icon}</span>
                            <div>
                              <div className="text-sm font-medium text-gray-900">{service.title}</div>
                              {service.image && (
                                <div className="text-xs text-gray-500">Has image</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div 
                            className="text-sm text-gray-900 line-clamp-2 max-w-md prose prose-sm"
                            dangerouslySetInnerHTML={{ __html: service.description }}
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{service.features.length} feature{service.features.length !== 1 ? 's' : ''}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => handleToggleActive(service.id, service.isActive)}
                            className="focus:outline-none"
                          >
                            <Badge variant={service.isActive ? 'success' : 'error'}>
                              {service.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </button>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleEdit(service)}
                            className="mr-2"
                            disabled={isDeleting === service.id}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDelete(service.id)}
                            disabled={isDeleting === service.id}
                          >
                            {isDeleting === service.id ? 'Deleting...' : 'Delete'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredServices.length === 0 && !isLoading && (
                <div className="text-center py-12">
                  <p className="text-gray-500">
                    {searchTerm ? 'No services found matching your search' : 'No services yet. Click "Add Service" to create one.'}
                  </p>
                </div>
              )}
            </>
          )}
        </Card>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        title={editingService ? 'Edit Service' : 'Add New Service'}
      >
        <form onSubmit={handleSubmit} className="space-y-5 max-h-[70vh] overflow-y-auto pr-2">
          <Input
            label="Service Title"
            type="text"
            required
            placeholder="e.g., Web Development"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            disabled={isSubmitting}
          />

          <RichTextEditor
            label="Description"
            value={formData.description}
            onChange={(value) => setFormData({ ...formData, description: value })}
            placeholder="Enter detailed service description..."
            required
            minHeight="150px"
          />

          <Input
            label="Icon (emoji)"
            type="text"
            placeholder="🌐"
            required
            value={formData.icon}
            onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
            disabled={isSubmitting}
          />

          <FileUpload
            label="Service Icon/Image"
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
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Features <span className="text-red-500">*</span>
              </label>
              <Button 
                type="button" 
                size="sm" 
                onClick={handleAddFeature}
                disabled={isSubmitting}
              >
                + Add Feature
              </Button>
            </div>
            <div className="space-y-2">
              {formData.features.map((feature, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    type="text"
                    placeholder={`Feature ${index + 1}`}
                    value={feature}
                    onChange={(e) => handleFeatureChange(index, e.target.value)}
                    disabled={isSubmitting}
                  />
                  {formData.features.length > 1 && (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => handleRemoveFeature(index)}
                      disabled={isSubmitting}
                    >
                      ✕
                    </Button>
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1">Add key features or benefits of this service</p>
          </div>

          <div>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                disabled={isSubmitting}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="text-sm font-medium text-gray-700">Active (visible on website)</span>
            </label>
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <Button 
              type="submit" 
              className="flex-1"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="inline-block animate-spin mr-2">⏳</span>
                  {editingService ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                <>{editingService ? 'Update Service' : 'Create Service'}</>
              )}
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
