import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Button, Input, Card, Badge, Modal, FileUpload } from '../../components/common';
import { galleryService } from '../../services';
import type { Gallery } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export const GalleryPage: React.FC = () => {
  const { user } = useAuth();
  const [gallery, setGallery] = useState<Gallery[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Gallery | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: '',
    category: '',
  });

  useEffect(() => {
    loadGallery();
  }, []);

  const loadGallery = async () => {
    try {
      setIsLoading(true);
      const data = await galleryService.getAll();
      setGallery(data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load gallery');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredGallery = gallery.filter(item =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = () => {
    setEditingItem(null);
    setUploadedFile(null);
    setFormData({
      title: '',
      description: '',
      image: '',
      category: '',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (item: Gallery) => {
    setEditingItem(item);
    setUploadedFile(null);
    setFormData({
      title: item.title,
      description: item.description,
      image: item.image,
      category: item.category,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (itemId: string) => {
    if (!window.confirm('Are you sure you want to delete this gallery item?')) {
      return;
    }

    try {
      await galleryService.delete(itemId);
      setGallery(gallery.filter(g => g.id !== itemId));
      toast.success('Gallery item deleted successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete gallery item');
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
    if (!formData.title?.trim()) {
      toast.error('Title is required');
      return;
    }
    if (!formData.category?.trim()) {
      toast.error('Category is required');
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      const submitData = {
        title: formData.title,
        description: formData.description,
        image: formData.image,
        category: formData.category,
        companyId: user.companyId,
      };
      
      let savedItem: Gallery;
      
      if (editingItem) {
        savedItem = await galleryService.update(editingItem.id, submitData);
        
        if (uploadedFile) {
          await galleryService.uploadImage(savedItem.id, uploadedFile);
          savedItem = await galleryService.getById(savedItem.id);
        }
        
        setGallery(gallery.map(g => g.id === editingItem.id ? savedItem : g));
        toast.success('Gallery item updated successfully');
      } else {
        savedItem = await galleryService.create(submitData);
        
        if (uploadedFile) {
          await galleryService.uploadImage(savedItem.id, uploadedFile);
          savedItem = await galleryService.getById(savedItem.id);
        }
        
        setGallery([...gallery, savedItem]);
        toast.success('Gallery item created successfully');
      }
      
      setIsModalOpen(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save gallery item');
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = Array.from(new Set(gallery.map(g => g.category)));

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gallery</h1>
            <p className="text-gray-600 mt-1">Manage your photo gallery</p>
          </div>
          <Button onClick={handleAdd}>
            <span className="mr-2">+</span> Add Image
          </Button>
        </div>

        <Card>
          <div className="mb-6">
            <Input
              type="text"
              placeholder="Search gallery by title or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              <p className="text-gray-500 mt-4">Loading gallery...</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredGallery.map((item) => (
                  <div key={item.id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-4">
                      <Badge variant="secondary" className="mb-2">{item.category}</Badge>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{item.title}</h3>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{item.description}</p>
                      <p className="text-xs text-gray-500 mb-3">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleEdit(item)}
                          className="flex-1"
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(item.id)}
                          className="flex-1"
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredGallery.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500">No gallery items found</p>
                </div>
              )}
            </>
          )}
        </Card>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Edit Gallery Item' : 'Add Gallery Item'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Title"
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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

          <FileUpload
            label="Image"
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
              list="categories"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              placeholder="Select or type a category"
            />
            <datalist id="categories">
              {categories.map((cat, idx) => (
                <option key={idx} value={cat} />
              ))}
            </datalist>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : (editingItem ? 'Update Item' : 'Add Item')}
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
