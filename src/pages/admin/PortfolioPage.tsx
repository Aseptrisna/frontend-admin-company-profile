import React, { useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Button, Input, Card, Badge, Modal } from '../../components/common';
import { dummyPortfolio } from '../../data/dummyData';
import type { Portfolio } from '../../types';

export const PortfolioPage: React.FC = () => {
  const [portfolio, setPortfolio] = useState<Portfolio[]>(dummyPortfolio);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Portfolio | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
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
    status: 'active' as 'active' | 'inactive',
  });

  const filteredPortfolio = portfolio.filter(project =>
    project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.client.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = () => {
    setEditingProject(null);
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
      status: 'active',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (project: Portfolio) => {
    setEditingProject(project);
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
      status: project.status,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (projectId: string) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      setPortfolio(portfolio.filter(p => p.id !== projectId));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingProject) {
      setPortfolio(portfolio.map(p => p.id === editingProject.id 
        ? { 
            ...p, 
            ...formData,
            completedAt: formData.completedAt ? new Date(formData.completedAt).toISOString() : undefined,
          }
        : p
      ));
    } else {
      const newProject: Portfolio = {
        id: String(portfolio.length + 1),
        ...formData,
        completedAt: formData.completedAt ? new Date(formData.completedAt).toISOString() : undefined,
      };
      setPortfolio([...portfolio, newProject]);
    }
    
    setIsModalOpen(false);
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
                    <Badge variant={project.status === 'active' ? 'success' : 'error'}>
                      {project.status}
                    </Badge>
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

          <Input
            label="Main Image URL"
            type="url"
            required
            value={formData.image}
            onChange={(e) => setFormData({ ...formData, image: e.target.value })}
          />

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">Gallery Images</label>
              <Button type="button" size="sm" onClick={() => handleAddItem('gallery')}>
                + Add Image
              </Button>
            </div>
            <div className="space-y-2">
              {formData.gallery.map((img, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    type="url"
                    placeholder="Image URL"
                    value={img}
                    onChange={(e) => handleItemChange('gallery', index, e.target.value)}
                  />
                  {formData.gallery.length > 1 && (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => handleRemoveItem('gallery', index)}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              ))}
            </div>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingProject ? 'Update Project' : 'Add Project'}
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
