import React, { useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Button, Input, Card, Badge, Modal } from '../../components/common';
import { dummyAwards } from '../../data/dummyData';
import type { Award } from '../../types';

export const AwardsPage: React.FC = () => {
  const [awards, setAwards] = useState<Award[]>(dummyAwards);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAward, setEditingAward] = useState<Award | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    organization: '',
    year: new Date().getFullYear(),
    description: '',
    image: '',
    category: '',
  });

  const filteredAwards = awards.filter(award =>
    award.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    award.organization.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = () => {
    setEditingAward(null);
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

  const handleDelete = (awardId: string) => {
    if (window.confirm('Are you sure you want to delete this award?')) {
      setAwards(awards.filter(a => a.id !== awardId));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingAward) {
      setAwards(awards.map(a => a.id === editingAward.id 
        ? { ...a, ...formData }
        : a
      ));
    } else {
      const newAward: Award = {
        id: String(awards.length + 1),
        ...formData,
      };
      setAwards([...awards, newAward]);
    }
    
    setIsModalOpen(false);
  };

  const categories = Array.from(new Set(awards.map(a => a.category)));

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Awards & Recognition</h1>
            <p className="text-gray-600 mt-1">Showcase your achievements and accolades</p>
          </div>
          <Button onClick={handleAdd}>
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
            />
          </div>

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
        </Card>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingAward ? 'Edit Award' : 'Add New Award'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Award Title"
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <Input
            label="Organization"
            type="text"
            required
            placeholder="e.g. Tech Innovation Awards"
            value={formData.organization}
            onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
          />

          <Input
            label="Year"
            type="number"
            required
            min="1900"
            max={new Date().getFullYear() + 1}
            value={formData.year}
            onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
          />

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
            label="Image URL"
            type="url"
            required
            value={formData.image}
            onChange={(e) => setFormData({ ...formData, image: e.target.value })}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <input
              list="award-categories"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              placeholder="Select or type a category"
            />
            <datalist id="award-categories">
              {categories.map((cat, idx) => (
                <option key={idx} value={cat} />
              ))}
              <option value="Company" />
              <option value="Product" />
              <option value="Service" />
              <option value="HR" />
            </datalist>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingAward ? 'Update Award' : 'Add Award'}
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
