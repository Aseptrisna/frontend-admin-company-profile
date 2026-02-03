import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Button, Input, Card, Badge, Modal } from '../../components/common';
import { careersService } from '../../services';
import type { Career } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export const CareersPage: React.FC = () => {
  const { user } = useAuth();
  const [careers, setCareers] = useState<Career[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCareer, setEditingCareer] = useState<Career | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    department: '',
    location: '',
    type: 'full-time' as 'full-time' | 'part-time' | 'contract' | 'internship',
    description: '',
    requirements: [''],
    responsibilities: [''],
    salary: '',
    deadline: '',
    status: 'open' as 'open' | 'closed',
  });

  useEffect(() => {
    loadCareers();
  }, []);

  const loadCareers = async () => {
    try {
      setIsLoading(true);
      const data = await careersService.getAll();
      setCareers(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load careers';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredCareers = careers.filter(career =>
    career.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    career.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = () => {
    setEditingCareer(null);
    setFormData({
      title: '',
      department: '',
      location: '',
      type: 'full-time',
      description: '',
      requirements: [''],
      responsibilities: [''],
      salary: '',
      deadline: '',
      status: 'open',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (career: Career) => {
    setEditingCareer(career);
    setFormData({
      title: career.title,
      department: career.department,
      location: career.location,
      type: career.type,
      description: career.description,
      requirements: career.requirements || [''],
      responsibilities: career.responsibilities || [''],
      salary: career.salary || '',
      deadline: career.deadline ? new Date(career.deadline).toISOString().split('T')[0] : '',
      status: career.status,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (careerId: string) => {
    if (!window.confirm('Are you sure you want to delete this job posting?')) {
      return;
    }

    try {
      await careersService.delete(careerId);
      setCareers(careers.filter(c => c.id !== careerId));
      toast.success('Career deleted successfully');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete career';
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
    
    if (!formData.title.trim() || !formData.department.trim() || !formData.location.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    const filteredReqs = formData.requirements.filter(r => r.trim());
    const filteredResps = formData.responsibilities.filter(r => r.trim());

    if (filteredReqs.length === 0 || filteredResps.length === 0) {
      toast.error('Please add at least one requirement and one responsibility');
      return;
    }

    try {
      setIsSubmitting(true);

      const careerData = {
        title: formData.title,
        department: formData.department,
        location: formData.location,
        employmentType: formData.type,
        description: formData.description,
        requirements: filteredReqs,
        responsibilities: filteredResps,
        status: formData.status === 'open' ? 'active' as const : 'closed' as const,
        companyId: user.companyId,
      };

      if (editingCareer) {
        const updated = await careersService.update(editingCareer.id, careerData);
        setCareers(careers.map(c => c.id === editingCareer.id ? updated : c));
        toast.success('Career updated successfully');
      } else {
        const created = await careersService.create(careerData);
        setCareers([...careers, created]);
        toast.success('Career created successfully');
      }
      
      setIsModalOpen(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to save career';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddItem = (field: 'requirements' | 'responsibilities') => {
    setFormData({ ...formData, [field]: [...formData[field], ''] });
  };

  const handleRemoveItem = (field: 'requirements' | 'responsibilities', index: number) => {
    setFormData({ 
      ...formData, 
      [field]: formData[field].filter((_, i) => i !== index) 
    });
  };

  const handleItemChange = (field: 'requirements' | 'responsibilities', index: number, value: string) => {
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
            <h1 className="text-2xl font-bold text-gray-900">Careers</h1>
            <p className="text-gray-600 mt-1">Manage job postings and applications</p>
          </div>
          <Button onClick={handleAdd} disabled={isLoading}>
            <span className="mr-2">+</span> Add Job
          </Button>
        </div>

        <Card>
          <div className="mb-6">
            <Input
              type="text"
              placeholder="Search jobs by title or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              <p className="text-gray-500 mt-2">Loading careers...</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job Title</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applicants</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredCareers.map((career) => (
                      <tr key={career.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">{career.title}</div>
                          <div className="text-xs text-gray-500">
                            {career.deadline && `Deadline: ${new Date(career.deadline).toLocaleDateString()}`}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{career.department}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{career.location}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant="secondary">{career.type}</Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{career.applicants || 0}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant={career.status === 'open' ? 'success' : 'error'}>
                            {career.status}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleEdit(career)}
                            className="mr-2"
                          >
                            Edit
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDelete(career.id)}
                          >
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredCareers.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500">No job postings found</p>
                </div>
              )}
            </>
          )}
        </Card>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        title={editingCareer ? 'Edit Job Posting' : 'Add Job Posting'}
      >
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto">
          <Input
            label="Job Title"
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            disabled={isSubmitting}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Department"
              type="text"
              required
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              disabled={isSubmitting}
            />

            <Input
              label="Location"
              type="text"
              required
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Job Type</label>
            <select
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as 'full-time' | 'part-time' | 'contract' | 'internship' })}
              disabled={isSubmitting}
            >
              <option value="full-time">Full Time</option>
              <option value="part-time">Part Time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>
          </div>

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

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">Requirements</label>
              <Button 
                type="button" 
                size="sm" 
                onClick={() => handleAddItem('requirements')}
                disabled={isSubmitting}
              >
                + Add
              </Button>
            </div>
            <div className="space-y-2">
              {formData.requirements.map((req, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    type="text"
                    value={req}
                    onChange={(e) => handleItemChange('requirements', index, e.target.value)}
                    disabled={isSubmitting}
                  />
                  {formData.requirements.length > 1 && (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => handleRemoveItem('requirements', index)}
                      disabled={isSubmitting}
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
              <label className="block text-sm font-medium text-gray-700">Responsibilities</label>
              <Button 
                type="button" 
                size="sm" 
                onClick={() => handleAddItem('responsibilities')}
                disabled={isSubmitting}
              >
                + Add
              </Button>
            </div>
            <div className="space-y-2">
              {formData.responsibilities.map((resp, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    type="text"
                    value={resp}
                    onChange={(e) => handleItemChange('responsibilities', index, e.target.value)}
                    disabled={isSubmitting}
                  />
                  {formData.responsibilities.length > 1 && (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => handleRemoveItem('responsibilities', index)}
                      disabled={isSubmitting}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Input
            label="Salary Range"
            type="text"
            placeholder="$80,000 - $120,000"
            value={formData.salary}
            onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
            disabled={isSubmitting}
          />

          <Input
            label="Application Deadline"
            type="date"
            value={formData.deadline}
            onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
            disabled={isSubmitting}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as 'open' | 'closed' })}
              disabled={isSubmitting}
            >
              <option value="open">Open</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : editingCareer ? 'Update Job' : 'Add Job'}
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
