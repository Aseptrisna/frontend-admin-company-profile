import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Button, Input, Card, Badge, Modal, FileUpload } from '../../components/common';
import { newsService } from '../../services';
import type { News } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export const NewsPage: React.FC = () => {
  const { user } = useAuth();
  const [news, setNews] = useState<News[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<News | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    image: '',
    category: '',
    author: '',
    status: 'draft' as 'draft' | 'published',
  });

  useEffect(() => {
    loadNews();
  }, []);

  const loadNews = async () => {
    try {
      setIsLoading(true);
      const data = await newsService.getAll();
      setNews(data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load news');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredNews = news.filter(item =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = () => {
    setEditingNews(null);
    setUploadedFile(null);
    setFormData({
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      image: '',
      category: '',
      author: '',
      status: 'draft',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (newsItem: News) => {
    setEditingNews(newsItem);
    setUploadedFile(null);
    setFormData({
      title: newsItem.title,
      slug: newsItem.slug,
      excerpt: newsItem.excerpt,
      content: newsItem.content,
      image: newsItem.image || '',
      category: newsItem.category,
      author: newsItem.author,
      status: newsItem.status,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (newsId: string) => {
    if (!window.confirm('Are you sure you want to delete this news article?')) {
      return;
    }

    try {
      await newsService.delete(newsId);
      setNews(news.filter(n => n.id !== newsId));
      toast.success('News deleted successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete news');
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
    if (!formData.excerpt?.trim()) {
      toast.error('Excerpt is required');
      return;
    }
    if (!formData.content?.trim()) {
      toast.error('Content is required');
      return;
    }
    if (!formData.category?.trim()) {
      toast.error('Category is required');
      return;
    }
    if (!formData.author?.trim()) {
      toast.error('Author is required');
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      // Auto-generate slug from title if not provided or editing
      const slug = formData.slug?.trim() || formData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      
      let savedItem: News;
      
      if (editingNews) {
        savedItem = await newsService.update(editingNews.id, {
          title: formData.title,
          slug: slug,
          content: formData.content,
          excerpt: formData.excerpt,
          image: formData.image,
          category: formData.category,
          author: formData.author,
          status: formData.status,
          companyId: user.companyId,
        });
        
        // Upload image if a new file was selected
        if (uploadedFile) {
          await newsService.uploadImage(savedItem.id, uploadedFile);
          savedItem = await newsService.getById(savedItem.id);
        }
        
        setNews(news.map(n => n.id === editingNews.id ? savedItem : n));
        toast.success('News updated successfully');
      } else {
        savedItem = await newsService.create({
          title: formData.title,
          slug: slug,
          content: formData.content,
          excerpt: formData.excerpt,
          image: formData.image,
          category: formData.category,
          author: formData.author,
          status: formData.status,
          companyId: user.companyId,
        });
        
        // Upload image if a file was selected
        if (uploadedFile) {
          await newsService.uploadImage(savedItem.id, uploadedFile);
          savedItem = await newsService.getById(savedItem.id);
        }
        
        setNews([savedItem, ...news]);
        toast.success('News created successfully');
      }
      
      setIsModalOpen(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save news');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTogglePublish = async (newsItem: News) => {
    try {
      const newStatus = newsItem.status === 'published' ? 'draft' : 'published';
      const updated = await newsService.update(newsItem.id, {
        status: newStatus,
      });
      setNews(news.map(n => n.id === newsItem.id ? updated : n));
      toast.success(`News ${newStatus === 'published' ? 'published' : 'unpublished'} successfully`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update news status');
    }
  };

  const generateSlug = (title: string) => {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">News & Articles</h1>
            <p className="text-gray-600 mt-1">Manage your company news and blog posts</p>
          </div>
          <Button onClick={handleAdd} disabled={isLoading}>
            <span className="mr-2">+</span> Add News
          </Button>
        </div>

        <Card>
          <div className="mb-6">
            <Input
              type="text"
              placeholder="Search news by title or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              <p className="text-gray-500 mt-2">Loading news...</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Article</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Author</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Views</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredNews.map((newsItem) => (
                      <tr key={newsItem.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            {newsItem.image && (
                              <img src={newsItem.image} alt={newsItem.title} className="w-16 h-16 object-cover rounded" />
                            )}
                            <div className={newsItem.image ? "ml-4" : ""}>
                              <div className="text-sm font-medium text-gray-900 line-clamp-1">{newsItem.title}</div>
                              <div className="text-xs text-gray-500 line-clamp-1">{newsItem.excerpt}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant="secondary">{newsItem.category}</Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{newsItem.author}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{newsItem.views}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant={newsItem.status === 'published' ? 'success' : 'secondary'}>
                            {newsItem.status}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <Button
                            variant={newsItem.status === 'published' ? 'secondary' : 'success'}
                            size="sm"
                            onClick={() => handleTogglePublish(newsItem)}
                            className="mr-2"
                          >
                            {newsItem.status === 'published' ? 'Unpublish' : 'Publish'}
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleEdit(newsItem)}
                            className="mr-2"
                          >
                            Edit
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDelete(newsItem.id)}
                          >
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredNews.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500">No news found</p>
                </div>
              )}
            </>
          )}
        </Card>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        title={editingNews ? 'Edit News' : 'Add New News'}
      >
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto">
          <Input
            label="Title"
            type="text"
            required
            value={formData.title}
            onChange={(e) => {
              const newTitle = e.target.value;
              setFormData({ 
                ...formData, 
                title: newTitle,
                slug: generateSlug(newTitle)
              });
            }}
            disabled={isSubmitting}
          />

          <Input
            label="Slug"
            type="text"
            required
            value={formData.slug}
            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
            disabled={isSubmitting}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt</label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
              rows={2}
              required
              value={formData.excerpt}
              onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
              disabled={isSubmitting}
              placeholder="Brief summary of the article"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
              rows={8}
              required
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              disabled={isSubmitting}
              placeholder="Full article content"
            />
          </div>

          <FileUpload
            label="Featured Image"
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

          <Input
            label="Category"
            type="text"
            required
            placeholder="e.g. Product Launch, Company News"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            disabled={isSubmitting}
          />

          <Input
            label="Author"
            type="text"
            required
            value={formData.author}
            onChange={(e) => setFormData({ ...formData, author: e.target.value })}
            disabled={isSubmitting}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as 'draft' | 'published' })}
              disabled={isSubmitting}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <span className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                  {editingNews ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                editingNews ? 'Update News' : 'Create News'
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
