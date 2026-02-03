import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, Badge } from '../../components/common';
import { 
  usersService, 
  companiesService, 
  paymentsService, 
  subscriptionsService 
} from '../../services';
import type { Payment } from '../../types';

interface DashboardStats {
  totalUsers: number;
  totalCompanies: number;
  activeCompanies: number;
  pendingPayments: number;
  totalRevenue: number;
  expiringSoon: number;
}

export const SuperAdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalCompanies: 0,
    activeCompanies: 0,
    pendingPayments: 0,
    totalRevenue: 0,
    expiringSoon: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [recentPayments, setRecentPayments] = useState<Payment[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Fetch all statistics in parallel
      const [userStats, companyStats, paymentsResponse, subscriptionsResponse] = await Promise.all([
        usersService.getStatistics(),
        companiesService.getStatistics(),
        paymentsService.getAll(),
        subscriptionsService.getAll(),
      ]);

      // Calculate stats from API responses
      const pendingPayments = (paymentsResponse as any).data?.filter((p: Payment) => p.status === 'pending').length || 0;
      const approvedPayments = (paymentsResponse as any).data?.filter((p: Payment) => p.status === 'approved') || [];
      const totalRevenue = approvedPayments.reduce((sum: number, p: Payment) => sum + p.amount, 0);

      // Calculate expiring subscriptions (within 30 days)
      const now = new Date();
      const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const expiringSoon = (subscriptionsResponse as any).data?.filter((sub: any) => {
        if (sub.status !== 'active') return false;
        const endDate = new Date(sub.endDate);
        return endDate <= thirtyDaysFromNow && endDate > now;
      }).length || 0;

      setStats({
        totalUsers: userStats.total || 0,
        totalCompanies: companyStats.total || 0,
        activeCompanies: companyStats.active || 0,
        pendingPayments,
        totalRevenue,
        expiringSoon,
      });

      setRecentPayments((paymentsResponse as any).data?.slice(0, 5) || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Alerts */}
        {(stats.expiringSoon > 0 || stats.pendingPayments > 0) && (
          <div className="space-y-3">
            {stats.pendingPayments > 0 && (
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <span className="text-2xl">⚠️</span>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-yellow-800">
                      {stats.pendingPayments} payment{stats.pendingPayments > 1 ? 's' : ''} waiting for verification
                    </p>
                    <p className="mt-1 text-sm text-yellow-700">
                      <Link to="/superadmin/payments" className="font-semibold underline hover:text-yellow-900">
                        Review payments →
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            {stats.expiringSoon > 0 && (
              <div className="bg-orange-50 border-l-4 border-orange-400 p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <span className="text-2xl">⏰</span>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-orange-800">
                      {stats.expiringSoon} compan{stats.expiringSoon > 1 ? 'ies' : 'y'} expiring within 30 days
                    </p>
                    <p className="mt-1 text-sm text-orange-700">
                      <Link to="/superadmin/subscriptions" className="font-semibold underline hover:text-orange-900">
                        View subscriptions →
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Stats Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <Card key={i} className="animate-pulse">
                <div className="h-24 bg-gray-200 rounded"></div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Link to="/superadmin/companies">
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Companies</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalCompanies}</p>
                    <p className="text-sm text-gray-500 mt-1">{stats.activeCompanies} active</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">🏢</span>
                  </div>
                </div>
              </Card>
            </Link>

            <Link to="/superadmin/users">
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Users</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalUsers}</p>
                    <p className="text-sm text-gray-500 mt-1">All registered</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">👥</span>
                  </div>
                </div>
              </Card>
            </Link>

            <Link to="/superadmin/payments">
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Revenue</p>
                    <p className="text-2xl font-bold text-gray-900 mt-2">{formatCurrency(stats.totalRevenue)}</p>
                    <p className="text-sm text-blue-600 mt-1">All-time</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">💰</span>
                  </div>
                </div>
              </Card>
            </Link>

            <Link to="/superadmin/payments">
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Pending Payments</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stats.pendingPayments}</p>
                    <p className="text-sm text-yellow-600 mt-1">Needs review</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">⏳</span>
                  </div>
                </div>
              </Card>
            </Link>
          </div>
        )}

        {/* Recent Payments */}
        {!isLoading && recentPayments.length > 0 && (
          <Card title="Recent Payments" subtitle={`Latest payment submissions`}>
            <div className="space-y-3">
              {recentPayments.map((payment) => (
                <div key={payment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{formatCurrency(payment.amount)}</p>
                    <p className="text-sm text-gray-600">
                      {payment.subscriptionId ? 'Subscription Payment' : 'Payment'}
                    </p>
                  </div>
                  <div className="text-right mr-4">
                    <Badge 
                      variant={
                        payment.status === 'approved' ? 'success' : 
                        payment.status === 'rejected' ? 'danger' : 
                        'warning'
                      }
                    >
                      {payment.status}
                    </Badge>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(payment.createdAt).toLocaleDateString('id-ID', { 
                        day: 'numeric', 
                        month: 'short',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                  <Link
                    to="/superadmin/payments"
                    className="text-primary-600 hover:text-primary-800 text-sm font-medium"
                  >
                    View →
                  </Link>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Quick Actions */}
        <Card title="Quick Actions">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link to="/superadmin/users" className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group">
              <span className="text-3xl mb-2 block">👤</span>
              <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700">Manage Users</span>
            </Link>
            <Link to="/superadmin/companies" className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group">
              <span className="text-3xl mb-2 block">🏢</span>
              <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700">Manage Companies</span>
            </Link>
            <Link to="/superadmin/payments" className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group">
              <span className="text-3xl mb-2 block">💰</span>
              <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700">Review Payments</span>
            </Link>
            <Link to="/superadmin/themes" className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group">
              <span className="text-3xl mb-2 block">🎨</span>
              <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700">Manage Themes</span>
            </Link>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};
