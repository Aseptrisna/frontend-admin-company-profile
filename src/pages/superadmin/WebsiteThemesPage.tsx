import { useState, useEffect } from 'react';
import { themesService } from '../../services';
import type { Theme } from '../../types';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import { toast } from 'react-toastify';
import { 
  PlusIcon, 
  PencilIcon, 
  TrashIcon, 
  EyeIcon, 
  CheckIcon,
  SwatchIcon
} from '@heroicons/react/24/outline';

interface ThemeFormData {
  name: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  isDefault: boolean;
  previewImage?: string;
}

const FONT_OPTIONS = [
  'Inter, sans-serif',
  'Roboto, sans-serif',
  'Open Sans, sans-serif',
  'Lato, sans-serif',
  'Montserrat, sans-serif',
  'Poppins, sans-serif',
  'Raleway, sans-serif',
  'PT Sans, sans-serif',
  'Merriweather, serif',
  'Playfair Display, serif',
  'Georgia, serif',
  'Times New Roman, serif',
];

export default function WebsiteThemesPage() {
  const [themes, setThemes] = useState<Theme[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<Theme | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<ThemeFormData>({
    name: '',
    primaryColor: '#0ea5e9',
    secondaryColor: '#0284c7',
    fontFamily: 'Inter, sans-serif',
    isDefault: false,
    previewImage: '',
  });

  // Load themes on mount
  useEffect(() => {
    loadThemes();
  }, []);

  const loadThemes = async () => {
    try {
      setLoading(true);
      const data = await themesService.getAll();
      setThemes(data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load themes');
      console.error('Load themes error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter themes
  const filteredThemes = themes.filter((theme) =>
    theme.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Theme name is required');
      return;
    }

    try {
      setSubmitting(true);

      if (isEditing && selectedTheme) {
        // Update existing theme
        const updateData: any = {
          name: formData.name,
          colorScheme: {
            primary: formData.primaryColor,
            secondary: formData.secondaryColor,
            accent: formData.secondaryColor,
            text: '#1f2937',
            background: '#ffffff',
          },
          typography: {
            fontFamily: formData.fontFamily,
            fontSize: {
              base: '16px',
              heading: '2rem',
            },
          },
          layout: {
            type: 'modern' as const,
            containerWidth: '1280px',
            spacing: '1rem',
          },
          components: {
            header: {
              height: '80px',
              background: formData.primaryColor,
              sticky: true,
            },
            footer: {
              background: '#1f2937',
              columns: 3,
            },
            button: {
              borderRadius: '8px',
              size: 'medium',
            },
            card: {
              borderRadius: '12px',
              shadow: '0 4px 6px rgba(0,0,0,0.1)',
            },
          },
          animations: {
            enabled: true,
            speed: 'normal',
          },
          isDefault: formData.isDefault,
          previewImage: formData.previewImage,
        };

        await themesService.update(selectedTheme.id, updateData);
        toast.success('Theme updated successfully');
      } else {
        // Create new theme
        const createData: any = {
          name: formData.name,
          description: `${formData.name} theme`,
          colorScheme: {
            primary: formData.primaryColor,
            secondary: formData.secondaryColor,
            accent: formData.secondaryColor,
            text: '#1f2937',
            background: '#ffffff',
          },
          typography: {
            fontFamily: formData.fontFamily,
            fontSize: {
              base: '16px',
              heading: '2rem',
            },
          },
          layout: {
            type: 'modern' as const,
            containerWidth: '1280px',
            spacing: '1rem',
          },
          components: {
            header: {
              height: '80px',
              background: formData.primaryColor,
              sticky: true,
            },
            footer: {
              background: '#1f2937',
              columns: 3,
            },
            button: {
              borderRadius: '8px',
              size: 'medium',
            },
            card: {
              borderRadius: '12px',
              shadow: '0 4px 6px rgba(0,0,0,0.1)',
            },
          },
          animations: {
            enabled: true,
            speed: 'normal',
          },
          isDefault: formData.isDefault,
          previewImage: formData.previewImage,
        };

        await themesService.create(createData);
        toast.success('Theme created successfully');
      }

      await loadThemes();
      setIsModalOpen(false);
      resetForm();
    } catch (error: any) {
      toast.error(error.message || `Failed to ${isEditing ? 'update' : 'create'} theme`);
      console.error('Submit error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (theme: Theme) => {
    setSelectedTheme(theme);
    setFormData({
      name: theme.name,
      primaryColor: (theme as any).colorScheme?.primary || '#0ea5e9',
      secondaryColor: (theme as any).colorScheme?.secondary || '#0284c7',
      fontFamily: (theme as any).typography?.fontFamily || 'Inter, sans-serif',
      isDefault: theme.isDefault || false,
      previewImage: theme.preview,
    });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handlePreview = (theme: Theme) => {
    setSelectedTheme(theme);
    setIsPreviewModalOpen(true);
  };

  const handleDelete = async (theme: Theme) => {
    if (theme.isDefault) {
      toast.error('Cannot delete default theme. Please set another theme as default first.');
      return;
    }

    if (!confirm(`Are you sure you want to delete "${theme.name}"?`)) {
      return;
    }

    try {
      setLoading(true);
      await themesService.delete(theme.id);
      toast.success('Theme deleted successfully');
      await loadThemes();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete theme');
      console.error('Delete error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSetDefault = async (theme: Theme) => {
    try {
      setLoading(true);
      await themesService.update(theme.id, { isDefault: true });
      toast.success(`"${theme.name}" set as default theme`);
      await loadThemes();
    } catch (error: any) {
      toast.error(error.message || 'Failed to set default theme');
      console.error('Set default error:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      primaryColor: '#0ea5e9',
      secondaryColor: '#0284c7',
      fontFamily: 'Inter, sans-serif',
      isDefault: false,
      previewImage: '',
    });
    setSelectedTheme(null);
    setIsEditing(false);
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Website Themes</h1>
            <p className="text-gray-600 mt-1">Manage website themes for companies</p>
          </div>
          <Button onClick={openCreateModal} className="flex items-center gap-2">
            <PlusIcon className="h-5 w-5" />
            Create Theme
          </Button>
        </div>

        {/* Search */}
        <Card>
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="Search themes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </Card>

        {/* Themes Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-600"></div>
          </div>
        ) : filteredThemes.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <SwatchIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No themes found</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by creating a new theme.</p>
              <div className="mt-6">
                <Button onClick={openCreateModal}>
                  <PlusIcon className="h-5 w-5 mr-2" />
                  Create Theme
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredThemes.map((theme) => (
              <Card key={theme.id} className="hover:shadow-lg transition-shadow">
                <div className="space-y-4">
                  {/* Theme Preview */}
                  <div 
                    className="h-32 rounded-lg flex items-center justify-center text-white font-semibold text-lg"
                    style={{ 
                      background: `linear-gradient(135deg, ${(theme as any).colorScheme?.primary || '#0ea5e9'} 0%, ${(theme as any).colorScheme?.secondary || '#0284c7'} 100%)` 
                    }}
                  >
                    {theme.preview ? (
                      <img 
                        src={theme.preview}
                        alt={theme.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <span>{theme.name}</span>
                    )}
                  </div>

                  {/* Theme Info */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-lg text-gray-900">{theme.name}</h3>
                      {theme.isDefault && (
                        <Badge variant="success">Default</Badge>
                      )}
                    </div>
                    
                    {/* Color Swatches */}
                    <div className="flex gap-2 mb-3">
                      <div 
                        className="w-8 h-8 rounded-full border-2 border-gray-200"
                        style={{ backgroundColor: (theme as any).colorScheme?.primary || '#0ea5e9' }}
                        title="Primary Color"
                      />
                      <div 
                        className="w-8 h-8 rounded-full border-2 border-gray-200"
                        style={{ backgroundColor: (theme as any).colorScheme?.secondary || '#0284c7' }}
                        title="Secondary Color"
                      />
                    </div>

                    {/* Font Family */}
                    <p className="text-sm text-gray-600 mb-3">
                      <span className="font-medium">Font:</span> {(theme as any).typography?.fontFamily || 'Inter, sans-serif'}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handlePreview(theme)}
                      className="flex-1"
                    >
                      <EyeIcon className="h-4 w-4 mr-1" />
                      Preview
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleEdit(theme)}
                    >
                      <PencilIcon className="h-4 w-4" />
                    </Button>
                    {!theme.isDefault && (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleSetDefault(theme)}
                          title="Set as default"
                        >
                          <CheckIcon className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleDelete(theme)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Create/Edit Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            resetForm();
          }}
          title={isEditing ? 'Edit Theme' : 'Create New Theme'}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Theme Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Theme Name *
              </label>
              <Input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Modern Blue"
                required
              />
            </div>

            {/* Color Pickers */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Primary Color *
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={formData.primaryColor}
                    onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                    className="h-10 w-20 rounded border border-gray-300 cursor-pointer"
                  />
                  <Input
                    type="text"
                    value={formData.primaryColor}
                    onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                    placeholder="#0ea5e9"
                    className="flex-1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Secondary Color *
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={formData.secondaryColor}
                    onChange={(e) => setFormData({ ...formData, secondaryColor: e.target.value })}
                    className="h-10 w-20 rounded border border-gray-300 cursor-pointer"
                  />
                  <Input
                    type="text"
                    value={formData.secondaryColor}
                    onChange={(e) => setFormData({ ...formData, secondaryColor: e.target.value })}
                    placeholder="#0284c7"
                    className="flex-1"
                  />
                </div>
              </div>
            </div>

            {/* Font Family Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Font Family *
              </label>
              <select
                value={formData.fontFamily}
                onChange={(e) => setFormData({ ...formData, fontFamily: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                style={{ fontFamily: formData.fontFamily }}
              >
                {FONT_OPTIONS.map((font) => (
                  <option key={font} value={font} style={{ fontFamily: font }}>
                    {font.split(',')[0]}
                  </option>
                ))}
              </select>
            </div>

            {/* Preview Image URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preview Image URL
              </label>
              <Input
                type="url"
                value={formData.previewImage || ''}
                onChange={(e) => setFormData({ ...formData, previewImage: e.target.value })}
                placeholder="https://example.com/preview.jpg"
              />
            </div>

            {/* Set as Default */}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isDefault"
                checked={formData.isDefault}
                onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                className="h-4 w-4 text-sky-600 focus:ring-sky-500 border-gray-300 rounded"
              />
              <label htmlFor="isDefault" className="ml-2 block text-sm text-gray-900">
                Set as default theme
              </label>
            </div>

            {/* Live Preview */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Live Preview
              </label>
              <div 
                className="h-24 rounded-lg flex items-center justify-center text-white font-semibold"
                style={{ 
                  background: `linear-gradient(135deg, ${formData.primaryColor} 0%, ${formData.secondaryColor} 100%)`,
                  fontFamily: formData.fontFamily
                }}
              >
                {formData.name || 'Theme Preview'}
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    {isEditing ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  isEditing ? 'Update Theme' : 'Create Theme'
                )}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Preview Modal */}
        <Modal
          isOpen={isPreviewModalOpen}
          onClose={() => {
            setIsPreviewModalOpen(false);
            setSelectedTheme(null);
          }}
          title="Theme Preview"
        >
          {selectedTheme && (
            <div className="space-y-6">
              {/* Hero Section Preview */}
              <div 
                className="h-48 rounded-lg flex flex-col items-center justify-center text-white p-6"
                style={{ 
                  background: `linear-gradient(135deg, ${(selectedTheme as any).colorScheme?.primary || '#0ea5e9'} 0%, ${(selectedTheme as any).colorScheme?.secondary || '#0284c7'} 100%)`,
                  fontFamily: (selectedTheme as any).typography?.fontFamily || 'Inter, sans-serif'
                }}
              >
                <h2 className="text-3xl font-bold mb-2">{selectedTheme.name}</h2>
                <p className="text-lg opacity-90">Welcome to your website</p>
              </div>

              {/* Content Preview */}
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg mb-2">Theme Details</h3>
                  <dl className="grid grid-cols-2 gap-4">
                    <div>
                      <dt className="text-sm text-gray-600">Primary Color</dt>
                      <dd className="flex items-center gap-2 mt-1">
                        <div 
                          className="w-6 h-6 rounded border border-gray-200"
                          style={{ backgroundColor: (selectedTheme as any).colorScheme?.primary || '#0ea5e9' }}
                        />
                        <span className="text-sm font-mono">{(selectedTheme as any).colorScheme?.primary || '#0ea5e9'}</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-600">Secondary Color</dt>
                      <dd className="flex items-center gap-2 mt-1">
                        <div 
                          className="w-6 h-6 rounded border border-gray-200"
                          style={{ backgroundColor: (selectedTheme as any).colorScheme?.secondary || '#0284c7' }}
                        />
                        <span className="text-sm font-mono">{(selectedTheme as any).colorScheme?.secondary || '#0284c7'}</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-600">Font Family</dt>
                      <dd className="text-sm mt-1" style={{ fontFamily: (selectedTheme as any).typography?.fontFamily || 'Inter, sans-serif' }}>
                        {(selectedTheme as any).typography?.fontFamily || 'Inter, sans-serif'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-600">Status</dt>
                      <dd className="mt-1">
                        {selectedTheme.isDefault ? (
                          <Badge variant="success">Default</Badge>
                        ) : (
                          <Badge variant="secondary">Available</Badge>
                        )}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Sample Elements */}
                <div>
                  <h3 className="font-semibold text-lg mb-3">Sample Elements</h3>
                  <div className="space-y-3">
                    {/* Button Samples */}
                    <div className="flex gap-2">
                      <button
                        className="px-4 py-2 rounded-lg text-white font-medium"
                        style={{ backgroundColor: (selectedTheme as any).colorScheme?.primary || '#0ea5e9' }}
                      >
                        Primary Button
                      </button>
                      <button
                        className="px-4 py-2 rounded-lg text-white font-medium"
                        style={{ backgroundColor: (selectedTheme as any).colorScheme?.secondary || '#0284c7' }}
                      >
                        Secondary Button
                      </button>
                    </div>

                    {/* Card Sample */}
                    <div className="p-4 border rounded-lg" style={{ fontFamily: (selectedTheme as any).typography?.fontFamily || 'Inter, sans-serif' }}>
                      <h4 className="font-semibold mb-2" style={{ color: (selectedTheme as any).colorScheme?.primary || '#0ea5e9' }}>
                        Sample Card
                      </h4>
                      <p className="text-gray-600 text-sm">
                        This is how your content will look with the selected theme.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setIsPreviewModalOpen(false);
                    setSelectedTheme(null);
                  }}
                >
                  Close
                </Button>
                <Button onClick={() => {
                  setIsPreviewModalOpen(false);
                  handleEdit(selectedTheme);
                }}>
                  <PencilIcon className="h-4 w-4 mr-2" />
                  Edit Theme
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
}
