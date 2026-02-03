/**
 * Services Index
 * Central export for all API services
 */

export { authService } from './auth.service';
export { usersService } from './users.service';
export { companiesService } from './companies.service';
export { servicesService } from './services.service';
export { newsService } from './news.service';
export { portfolioService } from './portfolio.service';
export { galleryService } from './gallery.service';
export { partnersService } from './partners.service';
export { teamService } from './team.service';
export { careersService } from './careers.service';
export { awardsService } from './awards.service';
export { themesService } from './themes.service';
export { subscriptionsService } from './subscriptions.service';
export { subscriptionPlansService } from './subscription-plans.service';
export { paymentsService } from './payments.service';
export { paymentAccountsService } from './payment-accounts.service';
export { websiteSettingsService } from './website-settings.service';
export { menuService } from './menu.service';
export { invoicesService } from './invoices.service';
export { apiClient } from './api.client';

// Re-export types
export type { LoginCredentials, RegisterData, LoginResponse } from './auth.service';
export type { CreateUserData, UpdateUserData, UserStatistics } from './users.service';
export type { CreateCompanyData, UpdateCompanyData, CompanyStatistics } from './companies.service';
export type { CreateServiceData, UpdateServiceData } from './services.service';
export type { CreateNewsData, UpdateNewsData } from './news.service';
export type { CreatePortfolioData, UpdatePortfolioData } from './portfolio.service';
export type { CreateGalleryData, UpdateGalleryData } from './gallery.service';
export type { CreatePartnerData, UpdatePartnerData } from './partners.service';
export type { CreateTeamData, UpdateTeamData } from './team.service';
export type { CreateCareerData, UpdateCareerData } from './careers.service';
export type { CreateAwardData, UpdateAwardData } from './awards.service';
export type { CreateThemeData, UpdateThemeData } from './themes.service';
export type { CreateSubscriptionData, UpdateSubscriptionData } from './subscriptions.service';
export type { CreatePlanData, UpdatePlanData, UpdateSystemSettingsData } from './subscription-plans.service';
export type { CreatePaymentData, UpdatePaymentData, ApprovePaymentData, RejectPaymentData } from './payments.service';
export type { CreatePaymentAccountData, UpdatePaymentAccountData } from './payment-accounts.service';
export type { CreateWebsiteSettingData, UpdateWebsiteSettingData } from './website-settings.service';
export type { CreateMenuData, UpdateMenuData, MenuTree } from './menu.service';
