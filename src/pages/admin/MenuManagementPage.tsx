import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import type { Menu } from '../../types';
import { PlusIcon, PencilIcon, TrashIcon, EyeIcon, EyeSlashIcon, Bars3Icon } from '@heroicons/react/24/outline';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { menuService } from '../../services/menu.service';
import type { CreateMenuData, UpdateMenuData } from '../../services/menu.service';
import { useAuth } from '../../contexts/AuthContext';

interface SortableMenuItemProps {
  menu: Menu;
  level: number;
  onEdit: (menu: Menu) => void;
  onDelete: (id: string) => void;
  onToggleVisibility: (id: string) => void;
}

function SortableMenuItem({ menu, level, onEdit, onDelete, onToggleVisibility }: SortableMenuItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: menu.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="bg-white">
      <div className={`flex items-center gap-4 px-4 py-3 border-b border-gray-200 hover:bg-gray-50 ${level > 0 ? 'ml-' + (level * 8) : ''}`}>
        <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600">
          <Bars3Icon className="w-5 h-5" />
        </button>
        
        <div className="flex-1 grid grid-cols-12 gap-4 items-center">
          <div className="col-span-3 font-semibold text-gray-900 flex items-center gap-2">
            {level > 0 && <span className="text-gray-400">↳</span>}
            {menu.label}
          </div>
          <div className="col-span-3 text-sm text-gray-600 font-mono truncate">{menu.url}</div>
          <div className="col-span-2">
            <Badge variant={menu.linkType === 'internal' ? 'info' : 'secondary'}>
              {menu.linkType}
            </Badge>
          </div>
          <div className="col-span-2">
            {menu.isVisible ? (
              <Badge variant="success">
                <EyeIcon className="w-4 h-4" />
                Visible
              </Badge>
            ) : (
              <Badge variant="secondary">
                <EyeSlashIcon className="w-4 h-4" />
                Hidden
              </Badge>
            )}
          </div>
          <div className="col-span-2 flex gap-2 justify-end">
            <button
              onClick={() => onToggleVisibility(menu.id)}
              className="text-blue-600 hover:text-blue-800"
              title={menu.isVisible ? 'Hide' : 'Show'}
            >
              {menu.isVisible ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
            </button>
            <button onClick={() => onEdit(menu)} className="text-green-600 hover:text-green-800" title="Edit">
              <PencilIcon className="w-5 h-5" />
            </button>
            <button onClick={() => onDelete(menu.id)} className="text-red-600 hover:text-red-800" title="Delete">
              <TrashIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
      {menu.children && menu.children.length > 0 && (
        <div>
          {menu.children.map((child) => (
            <SortableMenuItem
              key={child.id}
              menu={child}
              level={level + 1}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleVisibility={onToggleVisibility}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function MenuManagementPage() {
  const { user } = useAuth();
  const [menuItems, setMenuItems] = useState<Menu[]>([]);
  const [flatMenus, setFlatMenus] = useState<Menu[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Menu | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<Partial<CreateMenuData>>({
    label: '',
    url: '',
    linkType: 'internal',
    parentId: undefined,
    isVisible: true,
    order: 0,
    icon: '',
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    loadMenus();
  }, []);

  const loadMenus = async () => {
    try {
      setIsLoading(true);
      const [treeData, allMenus] = await Promise.all([
        menuService.getTree(),
        menuService.getAll()
      ]);
      setMenuItems(treeData);
      setFlatMenus(allMenus);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load menus');
      console.error('Error loading menus:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const buildTree = (menus: Menu[]): Menu[] => {
    const map = new Map<string, Menu>();
    const roots: Menu[] = [];

    menus.forEach(menu => {
      map.set(menu.id, { ...menu, children: [] });
    });

    menus.forEach(menu => {
      const node = map.get(menu.id)!;
      if (menu.parentId) {
        const parent = map.get(menu.parentId);
        if (parent) {
          parent.children = parent.children || [];
          parent.children.push(node);
        } else {
          roots.push(node);
        }
      } else {
        roots.push(node);
      }
    });

    return roots.sort((a, b) => a.order - b.order);
  };

  const handleOpenModal = (item?: Menu) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        label: item.label,
        url: item.url,
        linkType: item.linkType,
        parentId: item.parentId,
        isVisible: item.isVisible,
        order: item.order,
        icon: item.icon || '',
      });
    } else {
      setEditingItem(null);
      setFormData({
        label: '',
        url: '',
        linkType: 'internal',
        parentId: undefined,
        isVisible: true,
        order: flatMenus.length,
        icon: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setFormData({
      label: '',
      url: '',
      linkType: 'internal',
      parentId: undefined,
      isVisible: true,
      order: 0,
      icon: '',
    });
  };

  const handleSave = async () => {
    if (!formData.label || !formData.url) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!user?.companyId) {
      toast.error('No company ID found');
      console.error('User or companyId missing:', { user });
      return;
    }

    try {
      setIsSubmitting(true);
      
      const menuData = {
        ...formData,
        companyId: user.companyId,
      };
      
      if (editingItem) {
        await menuService.update(editingItem.id, menuData as UpdateMenuData);
        toast.success('Menu updated successfully');
      } else {
        await menuService.create(menuData as CreateMenuData);
        toast.success('Menu created successfully');
      }
      
      await loadMenus();
      handleCloseModal();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save menu');
      console.error('Error saving menu:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this menu item? This will also delete all child items.')) {
      return;
    }

    try {
      await menuService.delete(id);
      toast.success('Menu deleted successfully');
      await loadMenus();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete menu');
      console.error('Error deleting menu:', error);
    }
  };

  const handleToggleVisibility = async (id: string) => {
    const menu = flatMenus.find(m => m.id === id);
    if (!menu) return;

    try {
      await menuService.update(id, { isVisible: !menu.isVisible });
      toast.success(`Menu ${!menu.isVisible ? 'shown' : 'hidden'} successfully`);
      await loadMenus();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update menu visibility');
      console.error('Error updating visibility:', error);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = flatMenus.findIndex(m => m.id === active.id);
    const newIndex = flatMenus.findIndex(m => m.id === over.id);

    const newOrder = arrayMove(flatMenus, oldIndex, newIndex);
    
    try {
      const reordered = newOrder.map((menu, index) => ({
        ...menu,
        order: index
      }));
      
      setFlatMenus(reordered);
      setMenuItems(buildTree(reordered));
      
      await menuService.update(active.id as string, { order: newIndex });
      toast.success('Menu order updated');
    } catch (error: any) {
      toast.error('Failed to update menu order');
      await loadMenus();
    }
  };

  const flattenTree = (menus: Menu[]): Menu[] => {
    const result: Menu[] = [];
    const traverse = (items: Menu[]) => {
      items.forEach(item => {
        result.push(item);
        if (item.children && item.children.length > 0) {
          traverse(item.children);
        }
      });
    };
    traverse(menus);
    return result;
  };

  const allFlatMenus = flattenTree(menuItems);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading menus...</p>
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
              Menu Management
            </h1>
            <p className="text-gray-600 mt-1">Customize your website navigation menu with drag & drop</p>
          </div>
          <Button onClick={() => handleOpenModal()} disabled={isSubmitting}>
            <PlusIcon className="w-5 h-5" />
            Add Menu Item
          </Button>
        </div>

        <Card>
          {flatMenus.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📋</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No Menu Items</h3>
              <p className="text-gray-500 mb-4">Add your first menu item to get started</p>
              <Button onClick={() => handleOpenModal()}>
                <PlusIcon className="w-5 h-5" />
                Add Menu Item
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-4 grid grid-cols-12 gap-4 px-4 py-2 bg-gray-50 border-b border-gray-200 text-sm font-semibold text-gray-700">
                <div className="col-span-1"></div>
                <div className="col-span-3">Label</div>
                <div className="col-span-3">URL</div>
                <div className="col-span-2">Type</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-1 text-right">Actions</div>
              </div>

              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={allFlatMenus.map(m => m.id)} strategy={verticalListSortingStrategy}>
                  {menuItems.map((menu) => (
                    <SortableMenuItem
                      key={menu.id}
                      menu={menu}
                      level={0}
                      onEdit={handleOpenModal}
                      onDelete={handleDelete}
                      onToggleVisibility={handleToggleVisibility}
                    />
                  ))}
                </SortableContext>
              </DndContext>
            </>
          )}
        </Card>

        {/* Menu Preview */}
        {flatMenus.length > 0 && (
          <Card title="📱 Menu Preview">
            <div className="bg-gray-900 text-white p-4 rounded-lg">
              <nav className="flex gap-6 flex-wrap">
                {flatMenus
                  .filter((item) => item.isVisible && !item.parentId)
                  .sort((a, b) => a.order - b.order)
                  .map((item) => (
                    <div key={item.id} className="relative group">
                      <a
                        href={item.url}
                        className="hover:text-blue-400 transition-colors"
                        onClick={(e) => e.preventDefault()}
                      >
                        {item.icon && <span className="mr-2">{item.icon}</span>}
                        {item.label}
                      </a>
                      {item.children && item.children.length > 0 && (
                        <div className="hidden group-hover:block absolute top-full left-0 mt-2 bg-gray-800 rounded-lg shadow-lg py-2 min-w-[200px] z-10">
                          {item.children
                            .filter(child => child.isVisible)
                            .map((child) => (
                              <a
                                key={child.id}
                                href={child.url}
                                className="block px-4 py-2 hover:bg-gray-700 transition-colors"
                                onClick={(e) => e.preventDefault()}
                              >
                                {child.icon && <span className="mr-2">{child.icon}</span>}
                                {child.label}
                              </a>
                            ))}
                        </div>
                      )}
                    </div>
                  ))}
              </nav>
            </div>
          </Card>
        )}

        {/* Add/Edit Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title={editingItem ? '✏️ Edit Menu Item' : '➕ Add Menu Item'}
          size="lg"
        >
          <div className="space-y-4">
            <Input
              label="Label"
              value={formData.label || ''}
              onChange={(e) => setFormData({ ...formData, label: e.target.value })}
              placeholder="e.g., Home, About Us, Contact"
              required
              disabled={isSubmitting}
            />

            <Input
              label="URL"
              value={formData.url || ''}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              placeholder="e.g., /about or https://example.com"
              required
              disabled={isSubmitting}
            />

            <Input
              label="Icon (Optional)"
              value={formData.icon || ''}
              onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
              placeholder="e.g., 🏠 or ⚙️"
              disabled={isSubmitting}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Parent Menu</label>
              <select
                value={formData.parentId || ''}
                onChange={(e) => setFormData({ ...formData, parentId: e.target.value || undefined })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                disabled={isSubmitting}
              >
                <option value="">None (Top Level)</option>
                {flatMenus
                  .filter(m => !m.parentId && (!editingItem || m.id !== editingItem.id))
                  .map((menu) => (
                    <option key={menu.id} value={menu.id}>
                      {menu.label}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Link Type</label>
              <select
                value={formData.linkType}
                onChange={(e) => setFormData({ ...formData, linkType: e.target.value as 'internal' | 'external' })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                disabled={isSubmitting}
              >
                <option value="internal">Internal (Same website)</option>
                <option value="external">External (Other website)</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isVisible"
                checked={formData.isVisible ?? true}
                onChange={(e) => setFormData({ ...formData, isVisible: e.target.checked })}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                disabled={isSubmitting}
              />
              <label htmlFor="isVisible" className="text-sm text-gray-700">
                Visible on menu
              </label>
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="secondary" onClick={handleCloseModal} className="flex-1" disabled={isSubmitting}>
                Cancel
              </Button>
              <Button onClick={handleSave} className="flex-1" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Saving...
                  </>
                ) : (
                  <>{editingItem ? 'Update' : 'Add'} Menu Item</>
                )}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
