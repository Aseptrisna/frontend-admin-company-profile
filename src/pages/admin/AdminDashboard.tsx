import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/common';
import { servicesService } from '../../services/services.service';
import { newsService } from '../../services/news.service';
import { portfolioService } from '../../services/portfolio.service';
import { galleryService } from '../../services/gallery.service';
import { partnersService } from '../../services/partners.service';
import { teamService } from '../../services/team.service';
import { careersService } from '../../services/careers.service';
import { awardsService } from '../../services/awards.service';
import type { News, Portfolio } from '../../types';

interface Career {
  id: string;
  title: string;
  createdAt?: string;
}

interface DashboardStats {
  services: number;
  news: number;
  portfolios: number;
  galleries: number;
  partners: number;
  team: number;
  careers: number;
  awards: number;
}

interface RecentItem {
  id: string;
  type: 'news' | 'service' | 'portfolio' | 'career';
  title: string;
  subtitle: string;
  timestamp: string;
  icon: string;
  bgColor: string;
}

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    services: 0,
    news: 0,
    portfolios: 0,
    galleries: 0,
    partners: 0,
    team: 0,
    careers: 0,
    awards: 0,
  });
  const [recentItems, setRecentItems] = useState<RecentItem[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [
        servicesData,
        newsData,
        portfoliosData,
        galleriesData,
        partnersData,
        teamData,
        careersData,
        awardsData,
      ] = await Promise.all([
        servicesService.getAll(),
        newsService.getAll(),
        portfolioService.getAll(),
        galleryService.getAll(),
        partnersService.getAll(),
        teamService.getAll(),
        careersService.getAll(),
        awardsService.getAll(),
      ]);

      setStats({
        services: servicesData.length,
        news: newsData.length,
        portfolios: portfoliosData.length,
        galleries: galleriesData.length,
        partners: partnersData.length,
        team: teamData.length,
        careers: careersData.length,
        awards: awardsData.length,
      });

      // Collect recent items
      const recent: RecentItem[] = [];

      // Add recent news (limit 2)
      newsData.slice(0, 2).forEach((item: News) => {
        recent.push({
          id: item.id,
          type: 'news',
          title: 'News Published',
          subtitle: item.title,
          timestamp: item.publishedAt || 'Recently',
          icon: '📰',
          bgColor: 'bg-blue-100',
        });
      });

      // Add recent portfolios (limit 1)
      if (portfoliosData.length > 0) {
        const item = portfoliosData[0] as Portfolio;
        recent.push({
          id: item.id,
          type: 'portfolio',
          title: 'Portfolio Added',
          subtitle: item.title,
          timestamp: item.completedAt || 'Recently',
          icon: '📁',
          bgColor: 'bg-yellow-100',
        });
      }

      // Add recent careers (limit 1)
      if (careersData.length > 0) {
        const item = careersData[0] as Career;
        recent.push({
          id: item.id,
          type: 'career',
          title: 'Job Posted',
          subtitle: item.title,
          timestamp: item.createdAt || 'Recently',
          icon: '💼',
          bgColor: 'bg-purple-100',
        });
      }

      setRecentItems(recent.slice(0, 4));
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load dashboard data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffHours < 1) return 'Just now';
      if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
      if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
      return date.toLocaleDateString();
    } catch {
      return timestamp;
    }
  };

  const StatCard: React.FC<{
    title: string;
    value: number;
    icon: string;
    bgColor: string;
    onClick?: () => void;
  }> = ({ title, value, icon, bgColor, onClick }) => (
    <div 
      className={`${onClick ? 'cursor-pointer hover:shadow-lg' : ''}`} 
      onClick={onClick}
    >
      <Card>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {isLoading ? (
              <span className="inline-block w-16 h-8 bg-gray-200 animate-pulse rounded"></span>
            ) : (
              value
            )}
          </p>
          <p className="text-xs text-gray-500 mt-1">Total items</p>
        </div>
        <div className={`w-12 h-12 ${bgColor} rounded-lg flex items-center justify-center`}>
          <span className="text-2xl">{icon}</span>
        </div>
      </div>
    </Card>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome back! Here's your content overview</p>
          </div>
          <a
            href="/site"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            🌐 Preview Website
          </a>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Services"
            value={stats.services}
            icon="⚙️"
            bgColor="bg-green-100"
            onClick={() => navigate('/admin/services')}
          />
          <StatCard
            title="News Articles"
            value={stats.news}
            icon="📰"
            bgColor="bg-blue-100"
            onClick={() => navigate('/admin/news')}
          />
          <StatCard
            title="Portfolio Projects"
            value={stats.portfolios}
            icon="📁"
            bgColor="bg-yellow-100"
            onClick={() => navigate('/admin/portfolio')}
          />
          <StatCard
            title="Gallery Items"
            value={stats.galleries}
            icon="🖼️"
            bgColor="bg-pink-100"
            onClick={() => navigate('/admin/gallery')}
          />
          <StatCard
            title="Partners"
            value={stats.partners}
            icon="🤝"
            bgColor="bg-indigo-100"
            onClick={() => navigate('/admin/partners')}
          />
          <StatCard
            title="Team Members"
            value={stats.team}
            icon="👥"
            bgColor="bg-cyan-100"
            onClick={() => navigate('/admin/team')}
          />
          <StatCard
            title="Career Openings"
            value={stats.careers}
            icon="💼"
            bgColor="bg-purple-100"
            onClick={() => navigate('/admin/careers')}
          />
          <StatCard
            title="Awards"
            value={stats.awards}
            icon="🏆"
            bgColor="bg-orange-100"
            onClick={() => navigate('/admin/awards')}
          />
        </div>

        {/* Content Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Recent Activity" subtitle="Your latest content updates">
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(4)].map((_, idx) => (
                  <div key={idx} className="flex items-start gap-3 animate-pulse">
                    <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : recentItems.length > 0 ? (
              <div className="space-y-4">
                {recentItems.map((item) => (
                  <div key={item.id} className="flex items-start gap-3">
                    <div className={`w-8 h-8 ${item.bgColor} rounded-full flex items-center justify-center flex-shrink-0`}>
                      <span className="text-sm">{item.icon}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.title}</p>
                      <p className="text-xs text-gray-500 truncate">{item.subtitle}</p>
                      <p className="text-xs text-gray-400 mt-1">{formatTimestamp(item.timestamp)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p className="text-sm">No recent activity yet</p>
                <p className="text-xs mt-1">Start creating content to see updates here</p>
              </div>
            )}
          </Card>

          <Card title="Quick Actions" subtitle="Common tasks">
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => navigate('/admin/news')}
                className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group"
              >
                <span className="text-3xl mb-2 block">📰</span>
                <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700">Create News</span>
              </button>
              <button
                onClick={() => navigate('/admin/services')}
                className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group"
              >
                <span className="text-3xl mb-2 block">⚙️</span>
                <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700">Add Service</span>
              </button>
              <button
                onClick={() => navigate('/admin/portfolio')}
                className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group"
              >
                <span className="text-3xl mb-2 block">📁</span>
                <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700">Add Portfolio</span>
              </button>
              <button
                onClick={() => navigate('/admin/gallery')}
                className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group"
              >
                <span className="text-3xl mb-2 block">🖼️</span>
                <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700">Add Gallery</span>
              </button>
              <button
                onClick={() => navigate('/admin/team')}
                className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group"
              >
                <span className="text-3xl mb-2 block">👥</span>
                <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700">Add Team</span>
              </button>
              <button
                onClick={() => navigate('/admin/partners')}
                className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group"
              >
                <span className="text-3xl mb-2 block">🤝</span>
                <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700">Add Partner</span>
              </button>
              <button
                onClick={() => navigate('/admin/careers')}
                className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group"
              >
                <span className="text-3xl mb-2 block">💼</span>
                <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700">Post Job</span>
              </button>
              <button
                onClick={() => navigate('/admin/awards')}
                className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all group"
              >
                <span className="text-3xl mb-2 block">🏆</span>
                <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700">Add Award</span>
              </button>
            </div>
          </Card>
        </div>

        {/* Content Distribution */}
        <Card title="Content Distribution" subtitle="Overview of your content types">
          <div className="space-y-4">
            {[
              { label: 'Services', value: stats.services, color: 'bg-green-500', total: Math.max(stats.services, stats.news, stats.portfolios, stats.galleries, 1) },
              { label: 'News', value: stats.news, color: 'bg-blue-500', total: Math.max(stats.services, stats.news, stats.portfolios, stats.galleries, 1) },
              { label: 'Portfolio', value: stats.portfolios, color: 'bg-yellow-500', total: Math.max(stats.services, stats.news, stats.portfolios, stats.galleries, 1) },
              { label: 'Gallery', value: stats.galleries, color: 'bg-pink-500', total: Math.max(stats.services, stats.news, stats.portfolios, stats.galleries, 1) },
              { label: 'Partners', value: stats.partners, color: 'bg-indigo-500', total: Math.max(stats.services, stats.news, stats.portfolios, stats.galleries, 1) },
              { label: 'Team', value: stats.team, color: 'bg-cyan-500', total: Math.max(stats.services, stats.news, stats.portfolios, stats.galleries, 1) },
              { label: 'Careers', value: stats.careers, color: 'bg-purple-500', total: Math.max(stats.services, stats.news, stats.portfolios, stats.galleries, 1) },
              { label: 'Awards', value: stats.awards, color: 'bg-orange-500', total: Math.max(stats.services, stats.news, stats.portfolios, stats.galleries, 1) },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-4">
                <span className="text-sm font-medium text-gray-700 w-24">{item.label}</span>
                <div className="flex-1 bg-gray-200 rounded-full h-3 overflow-hidden">
                  {isLoading ? (
                    <div className="h-full bg-gray-300 animate-pulse"></div>
                  ) : (
                    <div
                      className={`h-full ${item.color} transition-all duration-500`}
                      style={{ width: `${(item.value / item.total) * 100}%` }}
                    ></div>
                  )}
                </div>
                <span className="text-sm font-bold text-gray-900 w-12 text-right">
                  {isLoading ? '...' : item.value}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};
