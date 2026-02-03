import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import type { WebsiteTheme } from '../../types';
import { themesService, websiteSettingsService } from '../../services';
import { CheckCircleIcon, EyeIcon } from '@heroicons/react/24/outline';

export default function ThemeSelectorPage() {
  const [themes, setThemes] = useState<WebsiteTheme[]>([]);
  const [selectedThemeId, setSelectedThemeId] = useState<string>('');
  const [currentThemeId, setCurrentThemeId] = useState<string>('');
  const [previewTheme, setPreviewTheme] = useState<WebsiteTheme | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isApplying, setIsApplying] = useState(false);
  const [settingsId, setSettingsId] = useState<string>('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Load available themes
      const themesData = await themesService.getAll();
      const activeThemes = themesData.filter((t: WebsiteTheme) => t.isActive);
      setThemes(activeThemes);

      // Load current theme from website settings
      const settings = await websiteSettingsService.getMySettings();
      setSettingsId(settings.id);
      
      if (settings.themeId) {
        setCurrentThemeId(settings.themeId);
        setSelectedThemeId(settings.themeId);
      } else {
        // Use default theme if none selected
        const defaultTheme = activeThemes.find(t => t.isDefault);
        if (defaultTheme) {
          setCurrentThemeId(defaultTheme.id);
          setSelectedThemeId(defaultTheme.id);
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load themes';
      toast.error(message);
      console.error('Load themes error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyTheme = async () => {
    if (!settingsId || !selectedThemeId) return;

    try {
      setIsApplying(true);
      await websiteSettingsService.update(settingsId, {
        themeId: selectedThemeId,
      });
      
      setCurrentThemeId(selectedThemeId);
      toast.success('✨ Theme applied successfully!');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to apply theme';
      toast.error(message);
      console.error('Apply theme error:', error);
    } finally {
      setIsApplying(false);
    }
  };

  const handlePreview = (theme: WebsiteTheme) => {
    setPreviewTheme(theme);
  };

  const closePreview = () => {
    setPreviewTheme(null);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading themes...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Theme Selector
          </h1>
          <p className="text-gray-600 mt-1">Choose a theme for your website</p>
        </div>
        <Button
          onClick={handleApplyTheme}
          isLoading={isApplying}
          disabled={selectedThemeId === currentThemeId || !selectedThemeId}
        >
          ✨ Apply Theme
        </Button>
      </div>

      {selectedThemeId !== currentThemeId && (
        <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg">
          💡 You have unsaved changes. Click "Apply Theme" to activate the selected theme.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {themes.map((theme) => (
          <div
            key={theme.id}
            className={`border-2 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl cursor-pointer ${
              selectedThemeId === theme.id
                ? 'border-blue-500 shadow-lg'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setSelectedThemeId(theme.id)}
          >
            {/* Theme Preview */}
            <div className="h-48 p-6 flex flex-col justify-between" style={{ backgroundColor: theme.backgroundColor }}>
              <div>
                <div
                  className="text-2xl font-bold mb-2"
                  style={{ color: theme.primaryColor, fontFamily: theme.fontFamily }}
                >
                  {theme.name}
                </div>
                <div className="flex gap-2">
                  <div
                    className="w-12 h-12 rounded"
                    style={{ backgroundColor: theme.primaryColor, borderRadius: theme.borderRadius }}
                  />
                  <div
                    className="w-12 h-12 rounded"
                    style={{ backgroundColor: theme.secondaryColor, borderRadius: theme.borderRadius }}
                  />
                  <div
                    className="w-12 h-12 rounded"
                    style={{ backgroundColor: theme.accentColor, borderRadius: theme.borderRadius }}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  className="flex-1 py-2 rounded font-medium transition-all"
                  style={{
                    backgroundColor: theme.primaryColor,
                    color: theme.backgroundColor,
                    borderRadius: theme.buttonStyle === 'rounded' ? '8px' : theme.buttonStyle === 'pill' ? '999px' : '2px',
                  }}
                >
                  Button
                </button>
              </div>
            </div>

            {/* Theme Info */}
            <div className="p-6 bg-white border-t">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">{theme.name}</h3>
                {currentThemeId === theme.id && (
                  <Badge variant="success">
                    <CheckCircleIcon className="w-4 h-4" />
                    Active
                  </Badge>
                )}
                {theme.isDefault && !currentThemeId && (
                  <Badge variant="info">Default</Badge>
                )}
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Layout:</span>
                  <span className="font-medium capitalize">{theme.layout}</span>
                </div>
                <div className="flex justify-between">
                  <span>Font:</span>
                  <span className="font-medium">{theme.fontFamily}</span>
                </div>
                <div className="flex justify-between">
                  <span>Animation:</span>
                  <span className="font-medium capitalize">{theme.animationSpeed}</span>
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePreview(theme);
                }}
                className="w-full mt-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2 font-medium transition-colors"
              >
                <EyeIcon className="w-5 h-5" />
                Preview Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {themes.length === 0 && (
        <Card>
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎨</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Themes Available</h3>
            <p className="text-gray-500">
              Contact your administrator to create themes for your website.
            </p>
          </div>
        </Card>
      )}

      {/* Preview Modal */}
      {previewTheme && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold">{previewTheme.name}</h2>
                  <p className="text-gray-600 mt-1">Theme Details & Configuration</p>
                </div>
                <button
                  onClick={closePreview}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Color Palette */}
              <div>
                <h3 className="font-semibold mb-3">🎨 Color Palette</h3>
                <div className="grid grid-cols-5 gap-3">
                  {[
                    { label: 'Primary', color: previewTheme.primaryColor },
                    { label: 'Secondary', color: previewTheme.secondaryColor },
                    { label: 'Accent', color: previewTheme.accentColor },
                    { label: 'Text', color: previewTheme.textColor },
                    { label: 'Background', color: previewTheme.backgroundColor },
                  ].map((item) => (
                    <div key={item.label}>
                      <div
                        className="w-full h-20 rounded-lg border-2 border-gray-200 mb-2"
                        style={{ backgroundColor: item.color }}
                      />
                      <div className="text-xs text-center">
                        <div className="font-medium">{item.label}</div>
                        <div className="text-gray-500">{item.color}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Typography */}
              <div>
                <h3 className="font-semibold mb-3">📝 Typography</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-gray-600">Font Family</div>
                    <div className="font-semibold">{previewTheme.fontFamily}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-gray-600">Font Size</div>
                    <div className="font-semibold">{previewTheme.fontSize}</div>
                  </div>
                </div>
              </div>

              {/* Layout Settings */}
              <div>
                <h3 className="font-semibold mb-3">🎯 Layout Configuration</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-gray-600">Layout Type</div>
                    <div className="font-semibold capitalize">{previewTheme.layout}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-gray-600">Header Style</div>
                    <div className="font-semibold capitalize">{previewTheme.headerStyle}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-gray-600">Footer Style</div>
                    <div className="font-semibold capitalize">{previewTheme.footerStyle}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-gray-600">Animation Speed</div>
                    <div className="font-semibold capitalize">{previewTheme.animationSpeed}</div>
                  </div>
                </div>
              </div>

              {/* Component Styles */}
              <div>
                <h3 className="font-semibold mb-3">🧩 Component Styles</h3>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-gray-600">Buttons</div>
                    <div className="font-semibold capitalize">{previewTheme.buttonStyle}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-gray-600">Cards</div>
                    <div className="font-semibold capitalize">{previewTheme.cardStyle}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-gray-600">Border Radius</div>
                    <div className="font-semibold">{previewTheme.borderRadius}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t flex gap-3">
              <Button
                variant="secondary"
                onClick={closePreview}
                className="flex-1"
              >
                Close
              </Button>
              <Button
                onClick={() => {
                  setSelectedThemeId(previewTheme.id);
                  closePreview();
                }}
                className="flex-1"
              >
                Select This Theme
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
    </DashboardLayout>
  );
}
