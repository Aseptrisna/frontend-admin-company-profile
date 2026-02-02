import React from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/common';
import { dummyDashboardStats, monthlyVisitorsData } from '../../data/dummyData';

export const AdminDashboard: React.FC = () => {
  const stats = dummyDashboardStats;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's your content overview</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total News</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalNews}</p>
                <p className="text-sm text-green-600 mt-1">+8% from last month</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">📰</span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Services</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalServices}</p>
                <p className="text-sm text-gray-600 mt-1">No change</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">⚙️</span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Portfolio Projects</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalPortfolio}</p>
                <p className="text-sm text-green-600 mt-1">+5 this month</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">📁</span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Monthly Visitors</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.monthlyVisitors.toLocaleString()}</p>
                <p className="text-sm text-green-600 mt-1">+18% from last month</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">📊</span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Jobs</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.activeJobs}</p>
                <p className="text-sm text-gray-600 mt-1">2 closing soon</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">💼</span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Gallery Items</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">42</p>
                <p className="text-sm text-green-600 mt-1">+3 this week</p>
              </div>
              <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">🖼️</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Website Traffic" subtitle="Monthly visitors trend">
            <div className="h-64 flex items-end justify-between gap-2">
              {monthlyVisitorsData.slice(-6).map((item, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center">
                  <div
                    className="w-full bg-primary-500 rounded-t transition-all hover:bg-primary-600"
                    style={{ height: `${(item.visitors / 20000) * 100}%` }}
                  ></div>
                  <span className="text-xs text-gray-600 mt-2">{item.name}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Recent Activity" subtitle="Your latest activities">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-sm">📰</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">News published</p>
                  <p className="text-xs text-gray-500">AI Platform Launch article went live</p>
                  <p className="text-xs text-gray-400 mt-1">2 hours ago</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-sm">⚙️</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">Service updated</p>
                  <p className="text-xs text-gray-500">Web Development service details changed</p>
                  <p className="text-xs text-gray-400 mt-1">5 hours ago</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-sm">📁</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">Portfolio added</p>
                  <p className="text-xs text-gray-500">New project case study published</p>
                  <p className="text-xs text-gray-400 mt-1">1 day ago</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-sm">💼</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">Job application received</p>
                  <p className="text-xs text-gray-500">15 new applications for Senior Developer</p>
                  <p className="text-xs text-gray-400 mt-1">2 days ago</p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card title="Quick Actions">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group">
              <span className="text-3xl mb-2 block">📰</span>
              <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700">Create News</span>
            </button>
            <button className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group">
              <span className="text-3xl mb-2 block">⚙️</span>
              <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700">Add Service</span>
            </button>
            <button className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group">
              <span className="text-3xl mb-2 block">📁</span>
              <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700">Add Portfolio</span>
            </button>
            <button className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group">
              <span className="text-3xl mb-2 block">🖼️</span>
              <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700">Add Gallery</span>
            </button>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};
