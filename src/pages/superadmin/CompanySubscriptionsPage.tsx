import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, Button, Badge, Modal, Input } from '../../components/common';
import { subscriptionsService, companiesService } from '../../services';
import type { Subscription, Company } from '../../types';
import type { UpdateSubscriptionData } from '../../services/subscriptions.service';
import { toast } from 'react-toastify';

export const CompanySubscriptionsPage: React.FC = () => {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [companies, setCompanies] = useState<Record<string, Company>>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [extensionMonths, setExtensionMonths] = useState(12);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [subscriptionsData, companiesData] = await Promise.all([
        subscriptionsService.getAll(),
        companiesService.getAll()
      ]);
      
      setSubscriptions(subscriptionsData);
      
      // Create a map of companies by ID for quick lookup
      const companiesMap = companiesData.reduce((acc, company) => {
        acc[company.id] = company;
        return acc;
      }, {} as Record<string, Company>);
      setCompanies(companiesMap);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load subscriptions');
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSubscriptions = subscriptions.filter(subscription => {
    const company = companies[subscription.companyId];
    const companyName = company?.name || 'Unknown Company';
    const matchesSearch = 
      companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      subscription.planName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || subscription.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getDaysUntilExpiry = (endDate: string) => {
    const now = new Date();
    const end = new Date(endDate);
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getStatusBadge = (status: Subscription['status'], endDate: string) => {
    if (status === 'expired') {
      return <Badge variant="danger">Expired</Badge>;
    }
    if (status === 'cancelled') {
      return <Badge variant="danger">Cancelled</Badge>;
    }
    if (status === 'pending') {
      return <Badge variant="warning">Pending</Badge>;
    }
    if (status === 'trial') {
      return <Badge variant="info">Trial</Badge>;
    }
    
    const daysLeft = getDaysUntilExpiry(endDate);
    if (daysLeft <= 7) {
      return <Badge variant="danger">Expiring Soon</Badge>;
    }
    if (daysLeft <= 30) {
      return <Badge variant="warning">Active ({daysLeft} days left)</Badge>;
    }
    return <Badge variant="success">Active</Badge>;
  };

  const handleExtendSubscription = async () => {
    if (!selectedSubscription) return;
    
    setIsSubmitting(true);
    try {
      const currentEndDate = new Date(selectedSubscription.endDate);
      currentEndDate.setMonth(currentEndDate.getMonth() + extensionMonths);
      
      const updateData: UpdateSubscriptionData = {
        endDate: currentEndDate,
        status: 'active'
      };
      
      await subscriptionsService.update(selectedSubscription.id, updateData);
      
      toast.success(`Subscription extended by ${extensionMonths} months!`);
      setShowExtendModal(false);
      setSelectedSubscription(null);
      await loadData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to extend subscription');
      console.error('Error extending subscription:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelSubscription = async (subscriptionId: string) => {
    if (!confirm('Cancel this subscription? The company will retain access until the end date.')) return;
    
    setIsSubmitting(true);
    try {
      await subscriptionsService.update(subscriptionId, { 
        status: 'cancelled',
        autoRenew: false 
      });
      
      toast.success('Subscription cancelled successfully');
      await loadData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to cancel subscription');
      console.error('Error cancelling subscription:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRenewSubscription = async (subscriptionId: string) => {
    if (!confirm('Renew this subscription for another period?')) return;
    
    setIsSubmitting(true);
    try {
      const subscription = subscriptions.find(s => s.id === subscriptionId);
      if (!subscription) return;

      const currentEndDate = new Date(subscription.endDate);
      currentEndDate.setMonth(currentEndDate.getMonth() + 12);
      
      await subscriptionsService.update(subscriptionId, { 
        status: 'active',
        endDate: currentEndDate,
        autoRenew: true
      });
      
      toast.success('Subscription renewed successfully');
      await loadData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to renew subscription');
      console.error('Error renewing subscription:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleActivateSubscription = async (subscriptionId: string) => {
    if (!confirm('Activate this subscription?')) return;
    
    setIsSubmitting(true);
    try {
      await subscriptionsService.update(subscriptionId, { status: 'active' });
      
      toast.success('Subscription activated successfully');
      await loadData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to activate subscription');
      console.error('Error activating subscription:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSubscription = async (subscriptionId: string) => {
    if (!confirm('Delete this subscription? This action cannot be undone.')) return;
    
    setIsSubmitting(true);
    try {
      await subscriptionsService.delete(subscriptionId);
      
      toast.success('Subscription deleted successfully');
      await loadData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete subscription');
      console.error('Error deleting subscription:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const activeCount = subscriptions.filter(s => s.status === 'active').length;
  const expiredCount = subscriptions.filter(s => s.status === 'expired').length;
  const trialCount = subscriptions.filter(s => s.status === 'trial').length;
  const expiringSoonCount = subscriptions.filter(s => {
    if (s.status !== 'active') return false;
    return getDaysUntilExpiry(s.endDate) <= 30;
  }).length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Subscriptions</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{activeCount}</p>
                <p className="text-sm text-green-600 mt-1">Paying customers</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">✓</span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Trial</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{trialCount}</p>
                <p className="text-sm text-blue-600 mt-1">Testing period</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">🔍</span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Expiring Soon</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{expiringSoonCount}</p>
                <p className="text-sm text-yellow-600 mt-1">Within 30 days</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">⚠️</span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Expired</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{expiredCount}</p>
                <p className="text-sm text-red-600 mt-1">No access</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">⛔</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by company name or plan..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                icon={
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                }
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="trial">Trial</option>
              <option value="expired">Expired</option>
              <option value="cancelled">Cancelled</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </Card>

        {/* Subscriptions Table */}
        <Card title="Company Subscriptions" subtitle={`${filteredSubscriptions.length} subscriptions`}>
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead className="table-header">
                  <tr>
                    <th className="table-cell text-left font-semibold">Company</th>
                    <th className="table-cell text-left font-semibold">Plan</th>
                    <th className="table-cell text-left font-semibold">Start Date</th>
                    <th className="table-cell text-left font-semibold">End Date</th>
                    <th className="table-cell text-left font-semibold">Days Left</th>
                    <th className="table-cell text-left font-semibold">Status</th>
                    <th className="table-cell text-left font-semibold">Auto Renew</th>
                    <th className="table-cell text-left font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredSubscriptions.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="table-cell text-center text-gray-500 py-8">
                        No subscriptions found
                      </td>
                    </tr>
                  ) : (
                    filteredSubscriptions.map((subscription) => {
                      const daysLeft = getDaysUntilExpiry(subscription.endDate);
                      const company = companies[subscription.companyId];
                      return (
                        <tr key={subscription.id} className="hover:bg-gray-50">
                          <td className="table-cell">
                            <div>
                              <p className="font-medium text-gray-900">
                                {company?.name || 'Unknown Company'}
                              </p>
                              <p className="text-sm text-gray-500">{company?.email || '-'}</p>
                            </div>
                          </td>
                          <td className="table-cell">
                            <Badge variant="info">{subscription.planName}</Badge>
                          </td>
                          <td className="table-cell text-sm text-gray-600">
                            {formatDate(subscription.startDate)}
                          </td>
                          <td className="table-cell text-sm text-gray-600">
                            {formatDate(subscription.endDate)}
                          </td>
                          <td className="table-cell">
                            <span className={`font-medium ${
                              daysLeft < 0 ? 'text-red-600' :
                              daysLeft <= 7 ? 'text-red-600' :
                              daysLeft <= 30 ? 'text-yellow-600' :
                              'text-green-600'
                            }`}>
                              {daysLeft < 0 ? 'Expired' : `${daysLeft} days`}
                            </span>
                          </td>
                          <td className="table-cell">
                            {getStatusBadge(subscription.status, subscription.endDate)}
                          </td>
                          <td className="table-cell">
                            {subscription.autoRenew ? (
                              <Badge variant="success">Yes</Badge>
                            ) : (
                              <Badge variant="default">No</Badge>
                            )}
                          </td>
                          <td className="table-cell">
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setSelectedSubscription(subscription);
                                  setShowDetailModal(true);
                                }}
                                className="text-blue-600 hover:text-blue-800"
                                title="View Details"
                                disabled={isSubmitting}
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedSubscription(subscription);
                                  setShowExtendModal(true);
                                }}
                                className="text-green-600 hover:text-green-800 disabled:opacity-50"
                                title="Extend Subscription"
                                disabled={isSubmitting}
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                              </button>
                              {subscription.status === 'expired' || subscription.status === 'cancelled' ? (
                                <button
                                  onClick={() => handleRenewSubscription(subscription.id)}
                                  className="text-purple-600 hover:text-purple-800 disabled:opacity-50"
                                  title="Renew"
                                  disabled={isSubmitting}
                                >
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                  </svg>
                                </button>
                              ) : subscription.status === 'active' ? (
                                <button
                                  onClick={() => handleCancelSubscription(subscription.id)}
                                  className="text-orange-600 hover:text-orange-800 disabled:opacity-50"
                                  title="Cancel"
                                  disabled={isSubmitting}
                                >
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleActivateSubscription(subscription.id)}
                                  className="text-green-600 hover:text-green-800 disabled:opacity-50"
                                  title="Activate"
                                  disabled={isSubmitting}
                                >
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteSubscription(subscription.id)}
                                className="text-red-600 hover:text-red-800 disabled:opacity-50"
                                title="Delete"
                                disabled={isSubmitting}
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Detail Modal */}
        {selectedSubscription && (
          <Modal
            isOpen={showDetailModal}
            onClose={() => {
              setShowDetailModal(false);
              setSelectedSubscription(null);
            }}
            title="Subscription Details"
          >
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Company Name</label>
                <p className="text-gray-900 font-semibold">
                  {companies[selectedSubscription.companyId]?.name || 'Unknown Company'}
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Email</label>
                  <p className="text-gray-900">
                    {companies[selectedSubscription.companyId]?.email || '-'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Phone</label>
                  <p className="text-gray-900">
                    {companies[selectedSubscription.companyId]?.phone || '-'}
                  </p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Address</label>
                <p className="text-gray-900">
                  {companies[selectedSubscription.companyId]?.address || '-'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Plan Name</label>
                  <p className="text-gray-900 font-semibold">{selectedSubscription.planName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Status</label>
                  <div className="mt-1">
                    {getStatusBadge(selectedSubscription.status, selectedSubscription.endDate)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Start Date</label>
                  <p className="text-gray-900">{formatDate(selectedSubscription.startDate)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">End Date</label>
                  <p className="text-gray-900">{formatDate(selectedSubscription.endDate)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Days Remaining</label>
                  <p className="text-gray-900 font-semibold">
                    {selectedSubscription.daysRemaining} days
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Auto Renew</label>
                  <p className="text-gray-900">
                    {selectedSubscription.autoRenew ? 'Enabled' : 'Disabled'}
                  </p>
                </div>
              </div>

              {selectedSubscription.gracePeriod && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p className="text-sm text-yellow-800">
                    <strong>Grace Period:</strong> This subscription is in grace period
                  </p>
                </div>
              )}
            </div>
          </Modal>
        )}

        {/* Extend Subscription Modal */}
        {selectedSubscription && (
          <Modal
            isOpen={showExtendModal}
            onClose={() => {
              setShowExtendModal(false);
              setSelectedSubscription(null);
            }}
            title="Extend Subscription"
            footer={
              <>
                <Button 
                  onClick={() => setShowExtendModal(false)} 
                  variant="secondary"
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleExtendSubscription} 
                  variant="primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Extending...' : 'Extend Subscription'}
                </Button>
              </>
            }
          >
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Company</p>
                <p className="font-semibold text-gray-900">
                  {companies[selectedSubscription.companyId]?.name || 'Unknown Company'}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Current Plan</p>
                <p className="text-gray-900">{selectedSubscription.planName}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Current End Date</p>
                <p className="text-gray-900">{formatDate(selectedSubscription.endDate)}</p>
              </div>

              <Input
                label="Extend by (months)"
                type="number"
                value={extensionMonths}
                onChange={(e) => setExtensionMonths(parseInt(e.target.value) || 1)}
                min={1}
                max={36}
              />

              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-700">
                  <strong>New End Date:</strong>{' '}
                  {formatDate(
                    new Date(
                      new Date(selectedSubscription.endDate).setMonth(
                        new Date(selectedSubscription.endDate).getMonth() + extensionMonths
                      )
                    ).toISOString()
                  )}
                </p>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </DashboardLayout>
  );
};
