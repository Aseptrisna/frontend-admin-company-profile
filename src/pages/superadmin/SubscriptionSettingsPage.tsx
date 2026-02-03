import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, Button, Badge, Modal, Input } from '../../components/common';
import { subscriptionPlansService } from '../../services';
import type { SubscriptionPlan, SystemSettings } from '../../types';
import type { CreatePlanData, UpdateSystemSettingsData } from '../../services/subscription-plans.service';

export const SubscriptionSettingsPage: React.FC = () => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [featureInput, setFeatureInput] = useState('');

  const [formData, setFormData] = useState<Partial<CreatePlanData>>({
    name: '',
    duration: 12,
    durationUnit: 'months',
    price: 0,
    currency: 'IDR',
    features: [],
    maxUsers: 10,
    maxStorage: 10240,
    isActive: true,
    isPopular: false,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [plansData, settingsData] = await Promise.all([
        subscriptionPlansService.getAllPlans(),
        subscriptionPlansService.getSystemSettings(),
      ]);
      setPlans(plansData);
      setSettings(settingsData);
    } catch (error: any) {
      console.error('Failed to load data:', error);
      toast.error(error?.message || 'Failed to load subscription data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddPlan = () => {
    setEditingPlan(null);
    setFormData({
      name: '',
      duration: 12,
      durationUnit: 'months',
      price: 0,
      currency: 'IDR',
      features: [],
      maxUsers: 10,
      maxStorage: 10240,
      isActive: true,
      isPopular: false,
    });
    setFeatureInput('');
    setShowPlanModal(true);
  };

  const handleEditPlan = (plan: SubscriptionPlan) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name,
      duration: plan.duration,
      durationUnit: plan.durationUnit,
      price: plan.price,
      currency: plan.currency,
      features: [...plan.features],
      maxUsers: plan.maxUsers,
      maxStorage: plan.maxStorage,
      isActive: plan.isActive,
      isPopular: plan.isPopular || false,
    });
    setFeatureInput('');
    setShowPlanModal(true);
  };

  const validatePlanForm = (): boolean => {
    if (!formData.name?.trim()) {
      toast.error('Plan name is required');
      return false;
    }
    if (!formData.duration || formData.duration <= 0) {
      toast.error('Duration must be greater than 0');
      return false;
    }
    if (formData.price === undefined || formData.price < 0) {
      toast.error('Price cannot be negative');
      return false;
    }
    if (!formData.maxUsers || formData.maxUsers <= 0) {
      toast.error('Max users must be greater than 0');
      return false;
    }
    if (!formData.maxStorage || formData.maxStorage <= 0) {
      toast.error('Max storage must be greater than 0');
      return false;
    }
    if (!formData.features || formData.features.length === 0) {
      toast.error('At least one feature is required');
      return false;
    }
    return true;
  };

  const handleSavePlan = async () => {
    if (!validatePlanForm()) return;

    setIsSubmitting(true);
    try {
      if (editingPlan) {
        const updated = await subscriptionPlansService.updatePlan(editingPlan.id, formData);
        setPlans(plans.map(p => p.id === editingPlan.id ? updated : p));
        toast.success('Plan updated successfully!');
      } else {
        const newPlan = await subscriptionPlansService.createPlan(formData as CreatePlanData);
        setPlans([...plans, newPlan]);
        toast.success('Plan created successfully!');
      }
      setShowPlanModal(false);
      setFeatureInput('');
    } catch (error: any) {
      console.error('Failed to save plan:', error);
      toast.error(error?.message || 'Failed to save plan');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePlan = async (planId: string, planName: string) => {
    if (!confirm(`Delete "${planName}" plan? This action cannot be undone.`)) {
      return;
    }

    try {
      await subscriptionPlansService.deletePlan(planId);
      setPlans(plans.filter(p => p.id !== planId));
      toast.success('Plan deleted successfully!');
    } catch (error: any) {
      console.error('Failed to delete plan:', error);
      toast.error(error?.message || 'Failed to delete plan');
    }
  };

  const handleTogglePlanStatus = async (planId: string) => {
    try {
      const updated = await subscriptionPlansService.togglePlanStatus(planId);
      setPlans(plans.map(p => p.id === planId ? updated : p));
      toast.success(`Plan ${updated.isActive ? 'activated' : 'deactivated'} successfully!`);
    } catch (error: any) {
      console.error('Failed to toggle plan status:', error);
      toast.error(error?.message || 'Failed to update plan status');
    }
  };

  const validateSettingsForm = (): boolean => {
    if (!settings) return false;
    
    if (settings.trialDuration <= 0) {
      toast.error('Trial duration must be greater than 0');
      return false;
    }
    if (settings.expiryNotificationDays < 0) {
      toast.error('Expiry notification days cannot be negative');
      return false;
    }
    if (settings.gracePeriodDays < 0) {
      toast.error('Grace period days cannot be negative');
      return false;
    }
    return true;
  };

  const handleSaveSettings = async () => {
    if (!validateSettingsForm()) return;

    setIsSubmitting(true);
    try {
      const updateData: UpdateSystemSettingsData = {
        trialDuration: settings!.trialDuration,
        trialDurationUnit: settings!.trialDurationUnit,
        expiryNotificationDays: settings!.expiryNotificationDays,
        autoSuspendExpired: settings!.autoSuspendExpired,
        gracePeriodDays: settings!.gracePeriodDays,
        defaultCurrency: settings!.defaultCurrency,
        allowManualPayment: settings!.allowManualPayment,
        requirePaymentProof: settings!.requirePaymentProof,
      };
      const updated = await subscriptionPlansService.updateSystemSettings(updateData);
      setSettings(updated);
      toast.success('Settings saved successfully!');
      setShowSettingsModal(false);
    } catch (error: any) {
      console.error('Failed to save settings:', error);
      toast.error(error?.message || 'Failed to save settings');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (amount: number, currency: string = 'IDR') => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const addFeature = () => {
    if (featureInput.trim()) {
      setFormData({
        ...formData,
        features: [...(formData.features || []), featureInput.trim()],
      });
      setFeatureInput('');
    }
  };

  const removeFeature = (index: number) => {
    setFormData({
      ...formData,
      features: formData.features?.filter((_, i) => i !== index) || [],
    });
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
            <p className="text-gray-600">Loading subscription settings...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* System Settings */}
        <Card 
          title="System Settings" 
          subtitle="Configure subscription and payment settings"
          actions={
            <Button 
              onClick={() => setShowSettingsModal(true)} 
              variant="primary"
              disabled={!settings}
            >
              Edit Settings
            </Button>
          }
        >
          {settings ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-700">Trial Duration</label>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {settings.trialDuration} {settings.trialDurationUnit}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Expiry Notification</label>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {settings.expiryNotificationDays} days
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Grace Period</label>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {settings.gracePeriodDays} days
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Auto Suspend</label>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {settings.autoSuspendExpired ? 'Yes' : 'No'}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">No settings available</p>
          )}
        </Card>

        {/* Subscription Plans */}
        <Card 
          title="Subscription Plans" 
          subtitle={`${plans.length} plan${plans.length !== 1 ? 's' : ''} available`}
          actions={
            <Button onClick={handleAddPlan} variant="primary">
              Add Plan
            </Button>
          }
        >
          {plans.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">No subscription plans available</p>
              <Button onClick={handleAddPlan} variant="primary">
                Create Your First Plan
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`border rounded-lg p-6 relative ${
                  plan.isPopular ? 'border-primary-500 shadow-lg' : 'border-gray-200'
                }`}
              >
                {plan.isPopular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge variant="primary">Most Popular</Badge>
                  </div>
                )}
                
                <div className="text-center mb-4">
                  <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                  <div className="mt-2">
                    <span className="text-3xl font-bold text-gray-900">
                      {formatCurrency(plan.price, plan.currency)}
                    </span>
                    <span className="text-gray-600">
                      /{plan.duration} {plan.durationUnit}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="mr-2">👥</span>
                    <span>Max {plan.maxUsers} users</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="mr-2">💾</span>
                    <span>{(plan.maxStorage / 1024).toFixed(0)}GB storage</span>
                  </div>
                </div>

                <div className="border-t pt-4 mb-4 space-y-2">
                  {plan.features.slice(0, 3).map((feature, idx) => (
                    <div key={idx} className="flex items-start text-sm">
                      <span className="text-green-600 mr-2">✓</span>
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                  {plan.features.length > 3 && (
                    <p className="text-xs text-gray-500">+{plan.features.length - 3} more features</p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={plan.isActive ? 'success' : 'danger'}>
                      {plan.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleEditPlan(plan)}
                      variant="secondary"
                      size="sm"
                      className="flex-1"
                    >
                      Edit
                    </Button>
                    <Button
                      onClick={() => handleTogglePlanStatus(plan.id)}
                      variant={plan.isActive ? 'danger' : 'success'}
                      size="sm"
                      className="flex-1"
                    >
                      {plan.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                  
                  {plan.name !== 'Trial' && (
                    <Button
                      onClick={() => handleDeletePlan(plan.id, plan.name)}
                      variant="danger"
                      size="sm"
                      className="w-full"
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
          )}
        </Card>

        {/* Plan Form Modal */}
        <Modal
          isOpen={showPlanModal}
          onClose={() => setShowPlanModal(false)}
          title={editingPlan ? 'Edit Subscription Plan' : 'Add New Plan'}
          size="lg"
          footer={
            <>
              <Button 
                onClick={() => setShowPlanModal(false)} 
                variant="secondary"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSavePlan} 
                variant="primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving...' : 'Save Plan'}
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <Input
              label="Plan Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Professional, Enterprise"
              required
              disabled={isSubmitting}
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Duration"
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 0 })}
                min="1"
                required
                disabled={isSubmitting}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duration Unit</label>
                <select
                  value={formData.durationUnit}
                  onChange={(e) => setFormData({ ...formData, durationUnit: e.target.value as any })}
                  className="input"
                  disabled={isSubmitting}
                >
                  <option value="days">Days</option>
                  <option value="months">Months</option>
                  <option value="years">Years</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Price"
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
                min="0"
                required
                disabled={isSubmitting}
              />
              <Input
                label="Currency"
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                placeholder="IDR, USD, etc."
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Max Users"
                type="number"
                value={formData.maxUsers}
                onChange={(e) => setFormData({ ...formData, maxUsers: parseInt(e.target.value) || 0 })}
                min="1"
                required
                disabled={isSubmitting}
              />
              <Input
                label="Max Storage (MB)"
                type="number"
                value={formData.maxStorage}
                onChange={(e) => setFormData({ ...formData, maxStorage: parseInt(e.target.value) || 0 })}
                min="1"
                required
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Features <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={featureInput}
                  onChange={(e) => setFeatureInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addFeature();
                    }
                  }}
                  placeholder="e.g., Custom domain support"
                  className="input"
                  disabled={isSubmitting}
                />
                <Button 
                  onClick={addFeature} 
                  variant="secondary"
                  disabled={isSubmitting || !featureInput.trim()}
                  type="button"
                >
                  Add
                </Button>
              </div>
              {formData.features && formData.features.length > 0 ? (
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {formData.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                      <span className="text-sm flex-1">{feature}</span>
                      <button
                        type="button"
                        onClick={() => removeFeature(idx)}
                        className="text-red-600 hover:text-red-800 ml-2 px-2"
                        disabled={isSubmitting}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 mt-2">No features added yet</p>
              )}
            </div>

            <div className="space-y-3 border-t pt-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  disabled={isSubmitting}
                />
                <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
                  Active (visible to customers)
                </label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isPopular"
                  checked={formData.isPopular}
                  onChange={(e) => setFormData({ ...formData, isPopular: e.target.checked })}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  disabled={isSubmitting}
                />
                <label htmlFor="isPopular" className="ml-2 text-sm text-gray-700">
                  Mark as popular (recommended plan)
                </label>
              </div>
            </div>
          </div>
        </Modal>

        {/* Settings Modal */}
        <Modal
          isOpen={showSettingsModal}
          onClose={() => !isSubmitting && setShowSettingsModal(false)}
          title="System Settings"
          footer={
            <>
              <Button 
                onClick={() => setShowSettingsModal(false)} 
                variant="secondary"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSaveSettings} 
                variant="primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving...' : 'Save Settings'}
              </Button>
            </>
          }
        >
          {settings && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Trial Duration"
                  type="number"
                  value={settings.trialDuration}
                  onChange={(e) => setSettings({ ...settings, trialDuration: parseInt(e.target.value) || 0 })}
                  min="1"
                  disabled={isSubmitting}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                  <select
                    value={settings.trialDurationUnit}
                    onChange={(e) => setSettings({ ...settings, trialDurationUnit: e.target.value as any })}
                    className="input"
                    disabled={isSubmitting}
                  >
                    <option value="days">Days</option>
                    <option value="months">Months</option>
                  </select>
                </div>
              </div>

              <Input
                label="Expiry Notification (days before)"
                type="number"
                value={settings.expiryNotificationDays}
                onChange={(e) => setSettings({ ...settings, expiryNotificationDays: parseInt(e.target.value) || 0 })}
                min="0"
                disabled={isSubmitting}
              />

              <Input
                label="Grace Period (days)"
                type="number"
                value={settings.gracePeriodDays}
                onChange={(e) => setSettings({ ...settings, gracePeriodDays: parseInt(e.target.value) || 0 })}
                min="0"
                disabled={isSubmitting}
              />

              <div className="space-y-3 border-t pt-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="autoSuspend"
                    checked={settings.autoSuspendExpired}
                    onChange={(e) => setSettings({ ...settings, autoSuspendExpired: e.target.checked })}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    disabled={isSubmitting}
                  />
                  <label htmlFor="autoSuspend" className="ml-2 text-sm text-gray-700">
                    Auto-suspend expired subscriptions
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="allowManual"
                    checked={settings.allowManualPayment}
                    onChange={(e) => setSettings({ ...settings, allowManualPayment: e.target.checked })}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    disabled={isSubmitting}
                  />
                  <label htmlFor="allowManual" className="ml-2 text-sm text-gray-700">
                    Allow manual payment verification
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="requireProof"
                    checked={settings.requirePaymentProof}
                    onChange={(e) => setSettings({ ...settings, requirePaymentProof: e.target.checked })}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    disabled={isSubmitting}
                  />
                  <label htmlFor="requireProof" className="ml-2 text-sm text-gray-700">
                    Require payment proof upload
                  </label>
                </div>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
};

export default SubscriptionSettingsPage;
