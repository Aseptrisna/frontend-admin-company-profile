import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { ProtectedRoute } from './utils/ProtectedRoute';

// Public Pages
import { LandingPage } from './pages/LandingPage';
import { PublicHomePage } from './pages/public';

// Wrapper component to pass companySlug from route params
const ThemeProviderWrapper = () => {
  const { companySlug } = useParams<{ companySlug: string }>();
  return (
    <ThemeProvider companySlug={companySlug || 'default'}>
      <PublicHomePage />
    </ThemeProvider>
  );
};

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { ProfilePage } from './pages/ProfilePage';

// SuperAdmin Pages
import { SuperAdminDashboard } from './pages/superadmin/SuperAdminDashboard';
import { UserManagementPage } from './pages/superadmin/UserManagementPage';
import { CompanyManagementPage } from './pages/superadmin/CompanyManagementPage';
import { CompanySubscriptionsPage } from './pages/superadmin/CompanySubscriptionsPage';
import { PaymentHistoryPage } from './pages/superadmin/PaymentHistoryPage';
import { SubscriptionSettingsPage } from './pages/superadmin/SubscriptionSettingsPage';
import PaymentAccountsPage from './pages/superadmin/PaymentAccountsPage';
import WebsiteThemesPage from './pages/superadmin/WebsiteThemesPage';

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
import WebsiteSettingsPage from './pages/admin/WebsiteSettingsPage';
import ThemeSelectorPage from './pages/admin/ThemeSelectorPage';
import MenuManagementPage from './pages/admin/MenuManagementPage';
import PaymentPage from './pages/admin/PaymentPage';
import PaymentHistoryPageAdmin from './pages/admin/PaymentHistoryPage';
import { SeedDataPage } from './pages/SeedDataPage';

function App() {
  return (
    <Routes>
          {/* Public Landing Page */}
          <Route path="/" element={<LandingPage />} />

          {/* Seed Data Page for Demo Setup */}
          <Route path="/seed" element={<SeedDataPage />} />

          {/* Public Company Website */}
          <Route 
            path="/site/:companySlug" 
            element={
              <ThemeProviderWrapper />
            } 
          />
          <Route 
            path="/site" 
            element={
              <ThemeProvider companySlug="default">
                <PublicHomePage />
              </ThemeProvider>
            } 
          />

          {/* Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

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
          <Route
            path="/superadmin/subscriptions"
            element={
              <ProtectedRoute requireRole="superadmin">
                <CompanySubscriptionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/superadmin/payments"
            element={
              <ProtectedRoute requireRole="superadmin">
                <PaymentHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/superadmin/settings"
            element={
              <ProtectedRoute requireRole="superadmin">
                <SubscriptionSettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/superadmin/payment-accounts"
            element={
              <ProtectedRoute requireRole="superadmin">
                <PaymentAccountsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/superadmin/themes"
            element={
              <ProtectedRoute requireRole="superadmin">
                <WebsiteThemesPage />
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
          <Route
            path="/admin/website-settings"
            element={
              <ProtectedRoute requireRole="admin">
                <WebsiteSettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/theme"
            element={
              <ProtectedRoute requireRole="admin">
                <ThemeSelectorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/menu"
            element={
              <ProtectedRoute requireRole="admin">
                <MenuManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/payment"
            element={
              <ProtectedRoute requireRole="admin">
                <PaymentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/payment-history"
            element={
              <ProtectedRoute requireRole="admin">
                <PaymentHistoryPageAdmin />
              </ProtectedRoute>
            }
          />

          {/* Default Redirect - 404 goes to landing */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
  );
}

export default App;
