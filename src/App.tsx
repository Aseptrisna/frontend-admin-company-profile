import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './utils/ProtectedRoute';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ProfilePage } from './pages/ProfilePage';

// SuperAdmin Pages
import { SuperAdminDashboard } from './pages/superadmin/SuperAdminDashboard';
import { UserManagementPage } from './pages/superadmin/UserManagementPage';
import { CompanyManagementPage } from './pages/superadmin/CompanyManagementPage';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { CompanyProfilePage } from './pages/admin/CompanyProfilePage';
import { ServicesPage } from './pages/admin/ServicesPage';
import { NewsPage } from './pages/admin/NewsPage';
import { GalleryPage } from './pages/admin/GalleryPage';
import { PartnersPage } from './pages/admin/PartnersPage';
import { TeamPage } from './pages/admin/TeamPage';
import { CareersPage } from './pages/admin/CareersPage';
import { PortfolioPage } from './pages/admin/PortfolioPage';
import { AwardsPage } from './pages/admin/AwardsPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Protected Profile Route */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* SuperAdmin Routes */}
          <Route
            path="/superadmin/dashboard"
            element={
              <ProtectedRoute requireRole="superadmin">
                <SuperAdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/superadmin/users"
            element={
              <ProtectedRoute requireRole="superadmin">
                <UserManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/superadmin/company"
            element={
              <ProtectedRoute requireRole="superadmin">
                <CompanyManagementPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requireRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/company-profile"
            element={
              <ProtectedRoute requireRole="admin">
                <CompanyProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/services"
            element={
              <ProtectedRoute requireRole="admin">
                <ServicesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/news"
            element={
              <ProtectedRoute requireRole="admin">
                <NewsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/gallery"
            element={
              <ProtectedRoute requireRole="admin">
                <GalleryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/partners"
            element={
              <ProtectedRoute requireRole="admin">
                <PartnersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/team"
            element={
              <ProtectedRoute requireRole="admin">
                <TeamPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/careers"
            element={
              <ProtectedRoute requireRole="admin">
                <CareersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/portfolio"
            element={
              <ProtectedRoute requireRole="admin">
                <PortfolioPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/awards"
            element={
              <ProtectedRoute requireRole="admin">
                <AwardsPage />
              </ProtectedRoute>
            }
          />

          {/* Default Redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
