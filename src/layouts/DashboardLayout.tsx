import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isSuperAdmin = user?.role === 'superadmin';

  const superAdminMenuGroups = [
    {
      title: 'Overview',
      items: [
        { path: '/superadmin/dashboard', icon: '📊', label: 'Dashboard' }
      ]
    },
    {
      title: 'Management',
      items: [
        { path: '/superadmin/users', icon: '👥', label: 'Users' },
        { path: '/superadmin/company', icon: '🏢', label: 'Companies' }
      ]
    },
    {
      title: 'Billing & Payments',
      items: [
        { path: '/superadmin/subscriptions', icon: '📅', label: 'Subscriptions' },
        { path: '/superadmin/payments', icon: '💳', label: 'Payment History' },
        { path: '/superadmin/payment-accounts', icon: '🏦', label: 'Payment Accounts' }
      ]
    },
    {
      title: 'Customization',
      items: [
        { path: '/superadmin/themes', icon: '🎨', label: 'Website Themes' }
      ]
    },
    {
      title: 'System',
      items: [
        { path: '/superadmin/settings', icon: '⚙️', label: 'Settings' }
      ]
    }
  ];

  const adminMenuGroups = [
    {
      title: 'Overview',
      items: [
        { path: '/admin/dashboard', icon: '📊', label: 'Dashboard' }
      ]
    },
    {
      title: 'Company Info',
      items: [
        { path: '/admin/company-profile', icon: '🏢', label: 'Profile' },
        { path: '/admin/services', icon: '⚙️', label: 'Services' },
        { path: '/admin/team', icon: '👨‍💼', label: 'Team' }
      ]
    },
    {
      title: 'Content',
      items: [
        { path: '/admin/news', icon: '📰', label: 'News' },
        { path: '/admin/gallery', icon: '🖼️', label: 'Gallery' },
        { path: '/admin/portfolio', icon: '📁', label: 'Portfolio' }
      ]
    },
    {
      title: 'Opportunities',
      items: [
        { path: '/admin/careers', icon: '💼', label: 'Careers' },
        { path: '/admin/partners', icon: '🤝', label: 'Partners' },
        { path: '/admin/awards', icon: '🏆', label: 'Awards' }
      ]
    },
    {
      title: 'Website Configuration',
      items: [
        { path: '/admin/website-settings', icon: '🌐', label: 'Website Settings' },
        { path: '/admin/theme', icon: '🎨', label: 'Theme Selector' },
        { path: '/admin/menu', icon: '📋', label: 'Menu Management' }
      ]
    },
    {
      title: 'Billing & Subscription',
      items: [
        { path: '/admin/payment', icon: '💳', label: 'Make Payment' },
        { path: '/admin/payment-history', icon: '📜', label: 'Payment History' }
      ]
    }
  ];

  const menuGroups = isSuperAdmin ? superAdminMenuGroups : adminMenuGroups;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Modern Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full bg-gradient-to-b from-gray-900 to-gray-800 shadow-2xl transition-all duration-300 z-40 ${
          sidebarOpen ? 'w-72' : 'w-20'
        }`}
      >
        {/* Logo Section */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          {sidebarOpen ? (
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">C</span>
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">CompanyPro</h1>
                <p className="text-xs text-gray-400">{isSuperAdmin ? 'SuperAdmin' : 'Admin'}</p>
              </div>
            </div>
          ) : (
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mx-auto">
              <span className="text-white font-bold text-xl">C</span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-6 overflow-y-auto h-[calc(100vh-200px)] custom-scrollbar">
          {menuGroups.map((group, groupIndex) => (
            <div key={groupIndex}>
              {sidebarOpen && (
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">
                  {group.title}
                </h3>
              )}
              <div className="space-y-1">
                {group.items.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${
                      location.pathname === item.path
                        ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/50'
                        : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                    }`}
                  >
                    <span className="text-2xl">{item.icon}</span>
                    {sidebarOpen && (
                      <span className="font-medium text-sm">{item.label}</span>
                    )}
                    {!sidebarOpen && location.pathname === item.path && (
                      <div className="absolute left-full ml-2 px-3 py-1 bg-gray-900 text-white text-sm rounded-lg shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                        {item.label}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* User Profile in Sidebar */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-700 bg-gray-900">
          <div className="relative">
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-700/50 transition-colors ${
                !sidebarOpen ? 'justify-center' : ''
              }`}
            >
              <img
                src={user?.avatar}
                alt={user?.name}
                className="w-10 h-10 rounded-full ring-2 ring-blue-500"
              />
              {sidebarOpen && (
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium text-white">{user?.name}</p>
                  <p className="text-xs text-gray-400">{user?.email}</p>
                </div>
              )}
              {sidebarOpen && (
                <span className="text-gray-400">⋮</span>
              )}
            </button>

            {/* Profile Dropdown */}
            {profileDropdownOpen && sidebarOpen && (
              <div className="absolute bottom-full left-4 right-4 mb-2 bg-white rounded-xl shadow-xl overflow-hidden">
                <Link
                  to="/profile"
                  onClick={() => setProfileDropdownOpen(false)}
                  className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition"
                >
                  👤 View Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition"
                >
                  🚪 Logout
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Toggle Button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute -right-3 top-20 w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
        >
          {sidebarOpen ? '◀' : '▶'}
        </button>
      </aside>
      {/* Main Content */}
      <div
        className={`transition-all duration-300 ${
          sidebarOpen ? 'ml-72' : 'ml-20'
        }`}
      >
        {/* Modern Top Header */}
        <header className="bg-white/80 backdrop-blur-lg shadow-sm sticky top-0 z-30 border-b border-gray-200">
          <div className="flex items-center justify-between px-8 py-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <span className="text-xl">☰</span>
              </button>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  {menuGroups.flatMap(g => g.items).find((item) => item.path === location.pathname)?.label || 'Dashboard'}
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">Welcome back, {user?.name?.split(' ')[0]}! 👋</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="hidden md:flex items-center bg-gray-100 rounded-xl px-4 py-2 max-w-md">
                <span className="text-gray-400 mr-2">🔍</span>
                <input
                  type="text"
                  placeholder="Search..."
                  className="bg-transparent border-none outline-none text-sm w-48"
                />
              </div>

              {/* Notifications */}
              <button className="relative p-3 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all">
                <span className="text-xl">🔔</span>
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></span>
              </button>

              {/* Quick Actions (visible only on desktop) */}
              <div className="hidden lg:block h-8 w-px bg-gray-300"></div>
              
              {/* Mobile Profile Icon */}
              <Link
                to="/profile"
                className="md:hidden p-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
              >
                <span className="text-xl">👤</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content with better padding */}
        <main className="p-8 min-h-[calc(100vh-73px)]">{children}</main>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
};
