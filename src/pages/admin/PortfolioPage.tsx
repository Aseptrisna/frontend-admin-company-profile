import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Button, Input, Card, Badge, Modal, FileUpload } from '../../components/common';
import { portfolioService } from '../../services';
import type { Portfolio } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export const PortfolioPage: React.FC = () => {
  const { user } = useAuth();
  const [portfolio, setPortfolio] = useState<Portfolio[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Portfolio | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedGallery, setUploadedGallery] = useState<File[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    client: '',
    category: '',
    description: '',
    image: '',
    gallery: [''],
    technologies: [''],
    projectUrl: '',
    completedAt: '',
    isFeatured: false,
  });

  useEffect(() => {
    loadPortfolio();
  }, []);

  const loadPortfolio = async () => {
    try {
      setIsLoading(true);
      const data = await portfolioService.getAll();
      setPortfolio(data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load portfolio');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPortfolio = portfolio.filter(project =>
    project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.client.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = () => {
    setEditingProject(null);
    setUploadedFile(null);
    setUploadedGallery([]);
    setFormData({
      title: '',
      client: '',
      category: '',
      description: '',
      image: '',
      gallery: [''],
      technologies: [''],
      projectUrl: '',
      completedAt: '',
      isFeatured: false,
    });
    setIsModalOpen(true);
  };

  const handleEdit = (project: Portfolio) => {
    setEditingProject(project);
    setUploadedFile(null);
    setUploadedGallery([]);
    setFormData({
      title: project.title,
      client: project.client,
      category: project.category,
      description: project.description,
      image: project.image,
      gallery: project.gallery || [''],
      technologies: project.technologies || [''],
      projectUrl: project.projectUrl || '',
      completedAt: project.completedAt ? new Date(project.completedAt).toISOString().split('T')[0] : '',
      isFeatured: project.isFeatured || false,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (projectId: string) => {
    if (!window.confirm('Are you sure you want to delete this project?')) {
      return;
    }

    try {
      await portfolioService.delete(projectId);
      setPortfolio(portfolio.filter(p => p.id !== projectId));
      toast.success('Project deleted successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete project');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user?.companyId) {
      toast.error('No company ID found');
      console.error('User or companyId missing:', { user });
      return;
    }
    
    try {
      setIsSubmitting(true);

      const filteredGallery = formData.gallery.filter(img => img.trim() !== '');
      const filteredTechnologies = formData.technologies.filter(tech => tech.trim() !== '');
      
      const submitData = {
        title: formData.title,
        description: formData.description,
        image: formData.image,
        gallery: filteredGallery,
        client: formData.client,
        category: formData.category,
        technologies: filteredTechnologies,
        projectUrl: formData.projectUrl || undefined,
        completedAt: formData.completedAt ? new Date(formData.completedAt) : undefined,
        featured: formData.isFeatured,
        companyId: user.companyId,
      };
      
      let savedProject: Portfolio;
      
      if (editingProject) {
        savedProject = await portfolioService.update(editingProject.id, submitData);
        
        // Upload main image if a new file was selected
        if (uploadedFile) {
          await portfolioService.uploadImage(savedProject.id, uploadedFile);
          savedProject = await portfolioService.getById(savedProject.id);
        }
        
        // Upload gallery if new files were selected
        if (uploadedGallery.length > 0) {
          await portfolioService.uploadGallery(savedProject.id, uploadedGallery);
          savedProject = await portfolioService.getById(savedProject.id);
        }
        
        setPortfolio(portfolio.map(p => p.id === editingProject.id ? savedProject : p));
        toast.success('Project updated successfully');
      } else {
        savedProject = await portfolioService.create(submitData);
        
        // Upload main image if a file was selected
        if (uploadedFile) {
          await portfolioService.uploadImage(savedProject.id, uploadedFile);
          savedProject = await portfolioService.getById(savedProject.id);
        }
        
        // Upload gallery if files were selected
        if (uploadedGallery.length > 0) {
          await portfolioService.uploadGallery(savedProject.id, uploadedGallery);
          savedProject = await portfolioService.getById(savedProject.id);
        }
        
        setPortfolio([...portfolio, savedProject]);
        toast.success('Project created successfully');
      }
      
      setIsModalOpen(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save project');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddItem = (field: 'gallery' | 'technologies') => {
    setFormData({ ...formData, [field]: [...formData[field], ''] });
  };

  const handleRemoveItem = (field: 'gallery' | 'technologies', index: number) => {
    setFormData({ 
      ...formData, 
      [field]: formData[field].filter((_, i) => i !== index) 
    });
  };

  const handleItemChange = (field: 'gallery' | 'technologies', index: number, value: string) => {
    setFormData({
      ...formData,
      [field]: formData[field].map((item, i) => i === index ? value : item),
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Portfolio</h1>
            <p className="text-gray-600 mt-1">Showcase your projects and case studies</p>
          </div>
          <Button onClick={handleAdd}>
            <span className="mr-2">+</span> Add Project
          </Button>
        </div>

        <Card>
          <div className="mb-6">
            <Input
              type="text"
              placeholder="Search projects by title or client..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              <p className="text-gray-500 mt-4">Loading portfolio...</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredPortfolio.map((project) => (
                  <div key={project.id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                    <img 
                      src={project.image} 
                      alt={project.title} 
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant="secondary">{project.category}</Badge>
                        {project.isFeatured && (
                          <Badge variant="success">Featured</Badge>
                        )}
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{project.title}</h3>
                      <p className="text-sm text-gray-600 mb-2">Client: {project.client}</p>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{project.description}</p>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {project.technologies.slice(0, 3).map((tech, idx) => (
                          <span key={idx} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                            {tech}
                          </span>
                        ))}
                        {project.technologies.length > 3 && (
                          <span className="text-xs text-gray-500">+{project.technologies.length - 3} more</span>
                        )}
                      </div>
                      {project.completedAt && (
                        <p className="text-xs text-gray-500 mb-3">
                          Completed: {new Date(project.completedAt).toLocaleDateString()}
                        </p>
                      )}
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleEdit(project)}
                          className="flex-1"
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(project.id)}
                          className="flex-1"
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredPortfolio.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500">No projects found</p>
                </div>
              )}
            </>
          )}
        </Card>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProject ? 'Edit Project' : 'Add New Project'}
      >
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto">
          <Input
            label="Project Title"
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Client"
              type="text"
              required
              value={formData.client}
              onChange={(e) => setFormData({ ...formData, client: e.target.value })}
            />

            <Input
              label="Category"
              type="text"
              required
              placeholder="e.g. Web Development"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              rows={3}
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <FileUpload
            label="Main Image"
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
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Gallery Images (Upload Multiple)
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                if (files.length > 0) {
                  setUploadedGallery(files);
                }
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              disabled={isSubmitting}
            />
            {uploadedGallery.length > 0 && (
              <p className="text-sm text-gray-600 mt-1">
                {uploadedGallery.length} file(s) selected
              </p>
            )}
            {formData.gallery.filter(g => g).length > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                Current: {formData.gallery.filter(g => g).length} image(s)
              </p>
            )}
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">Technologies Used</label>
              <Button type="button" size="sm" onClick={() => handleAddItem('technologies')}>
                + Add Tech
              </Button>
            </div>
            <div className="space-y-2">
              {formData.technologies.map((tech, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="e.g. React, Node.js"
                    value={tech}
                    onChange={(e) => handleItemChange('technologies', index, e.target.value)}
                  />
                  {formData.technologies.length > 1 && (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => handleRemoveItem('technologies', index)}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Input
            label="Project URL"
            type="url"
            value={formData.projectUrl}
            onChange={(e) => setFormData({ ...formData, projectUrl: e.target.value })}
          />

          <Input
            label="Completion Date"
            type="date"
            value={formData.completedAt}
            onChange={(e) => setFormData({ ...formData, completedAt: e.target.value })}
          />

          <div>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.isFeatured}
                onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm font-medium text-gray-700">Featured Project</span>
            </label>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : (editingProject ? 'Update Project' : 'Add Project')}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
