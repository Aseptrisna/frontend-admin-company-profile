import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Button, Input, Card, FileUpload } from '../../components/common';
import { companiesService } from '../../services';
import type { CreateCompanyData } from '../../services/companies.service';
import type { Company } from '../../types';
import { toast } from 'react-toastify';

export const CompanyManagementPage: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [statistics, setStatistics] = useState({ total: 0, active: 0, inactive: 0, suspended: 0 });
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [formData, setFormData] = useState<Partial<CreateCompanyData>>({
    name: '',
    slug: '',
    email: '',
    phone: '',
    address: '',
    description: '',
    logo: '',
    website: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [companiesData, statsData] = await Promise.all([
        companiesService.getAll(),
        companiesService.getStatistics()
      ]);
      setCompanies(companiesData);
      setStatistics(statsData);
    } catch (error) {
      toast.error('Failed to load companies');
      console.error('Error loading companies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setIsEditing(false);
    setSelectedCompany(null);
    setUploadedFile(null);
    setFormData({
      name: '',
      slug: '',
      email: '',
      phone: '',
      address: '',
      description: '',
      logo: '',
      website: '',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (company: Company) => {
    setIsEditing(true);
    setSelectedCompany(company);
    setUploadedFile(null);
    setFormData({
      name: company.name,
      slug: company.id,
      email: company.email,
      phone: company.phone,
      address: company.address,
      description: '',
      logo: '',
      website: '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.phone || !formData.address) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setIsSubmitting(true);
      
      let savedCompany: Company;
      
      if (isEditing && selectedCompany) {
        savedCompany = await companiesService.update(selectedCompany.id, formData);
        
        // Upload logo if a new file was selected
        if (uploadedFile) {
          await companiesService.uploadLogo(savedCompany.id, uploadedFile);
        }
        
        toast.success('Company updated successfully!');
      } else {
        savedCompany = await companiesService.create(formData as CreateCompanyData);
        
        // Upload logo if a file was selected
        if (uploadedFile) {
          await companiesService.uploadLogo(savedCompany.id, uploadedFile);
        }
        
        toast.success('Company created successfully!');
      }
      
      setIsModalOpen(false);
      await loadData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save company');
      console.error('Error saving company:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await companiesService.delete(id);
      toast.success('Company deleted successfully!');
      await loadData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete company');
      console.error('Error deleting company:', error);
    }
  };

  const filteredCompanies = companies.filter(company =>
    company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    company.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Company Management</h1>
            <p className="text-gray-600 mt-1">Manage all companies and their subscriptions</p>
          </div>
          <Button onClick={handleCreate}>
            <span className="mr-2">➕</span> Add Company
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900">{statistics.total}</div>
              <div className="text-sm text-gray-600 mt-1">Total Companies</div>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{statistics.active}</div>
              <div className="text-sm text-gray-600 mt-1">Active</div>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600">{statistics.inactive}</div>
              <div className="text-sm text-gray-600 mt-1">Inactive</div>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">{statistics.suspended}</div>
              <div className="text-sm text-gray-600 mt-1">Suspended</div>
            </div>
          </Card>
        </div>

        {/* Search Bar */}
        <Card>
          <Input
            label="Search Companies"
            type="text"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </Card>

        {/* Companies Table */}
        <Card title="Companies List">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
              <p className="text-gray-600 mt-4">Loading companies...</p>
            </div>
          ) : filteredCompanies.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">No companies found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subscription</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredCompanies.map((company) => (
                    <tr key={company.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{company.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{company.email}</div>
                        <div className="text-sm text-gray-500">{company.phone}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{company.subscriptionPlan}</div>
                        <div className="text-xs text-gray-500">
                          {company.autoRenew ? '🔄 Auto-renew' : '⏸️ Manual'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          company.subscriptionStatus === 'active' ? 'bg-green-100 text-green-800' :
                          company.subscriptionStatus === 'trial' ? 'bg-blue-100 text-blue-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {company.subscriptionStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {company.startDate ? new Date(company.startDate).toLocaleDateString() : 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">
                          to {company.endDate ? new Date(company.endDate).toLocaleDateString() : 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(company)}
                            className="text-primary-600 hover:text-primary-900"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(company.id, company.name)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={() => setIsModalOpen(false)}></div>
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleSubmit}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    {isEditing ? 'Edit Company' : 'Add New Company'}
                  </h3>
                  
                  <div className="space-y-4">
                    <Input
                      label="Company Name *"
                      type="text"
                      required
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                    
                    <Input
                      label="Slug"
                      type="text"
                      placeholder="company-name"
                      value={formData.slug || ''}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    />
                    
                    <Input
                      label="Email *"
                      type="email"
                      required
                      value={formData.email || ''}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                    
                    <Input
                      label="Phone *"
                      type="tel"
                      required
                      value={formData.phone || ''}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                    
                    <Input
                      label="Address *"
                      type="text"
                      required
                      value={formData.address || ''}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                      <textarea
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        rows={3}
                        value={formData.description || ''}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      />
                    </div>
                    
                    <Input
                      label="Website"
                      type="url"
                      placeholder="https://example.com"
                      value={formData.website || ''}
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    />
                    
                    <FileUpload
                      label="Company Logo"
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
                  </div>
                </div>
                
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse gap-2">
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : isEditing ? 'Update' : 'Create'}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setIsModalOpen(false)}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
