# CompanyPro - Admin & SuperAdmin Dashboard 🚀

Modern, professional admin dashboard for managing company profiles with beautiful UI, powerful features, and flexible pricing plans.

## ✨ New in Version 2.0 - Complete SaaS Platform 🆕

### 🌐 **Public Website System**
- **Dynamic Website** - Visitor-facing website yang render konten dari Admin Dashboard
- **Theme Integration** - Apply theme yang dipilih admin (colors, fonts, layout)
- **Dynamic Menu** - Navigation dari menu management
- **Content Display** - Services, news, portfolio, partners tampil di public website
- **Responsive Design** - Mobile-friendly dengan hamburger menu
- **SEO Ready** - Meta tags dari website settings
- **Routes**: `/site` & `/site/:companySlug`

### 🔧 **Admin Layout Fix**
- **Sidebar Integration** - All configuration pages now properly wrapped with DashboardLayout
- **Preview Button** - Quick access to view public website from dashboard

---

## ✨ New in Version 1.6 - Admin Configuration

### 🌐 Website Configuration
- **Dark Modern Sidebar** - Professional gradient theme with grouped navigation
- **Glass Effect Header** - Backdrop blur with personalized welcome
- **Smooth Animations** - Custom transitions and hover effects
- **Gradient Design System** - Beautiful blue-purple color scheme
- **Custom Scrollbar** - Styled scrollbar matching the theme
- **Fully Responsive** - Optimized for all devices

### 🌐 Landing Page
- **Public Homepage** - Showcase features, pricing, and themes
- **Interactive Pricing** - Monthly/yearly toggle with savings
- **Theme Showcase** - Live preview of all available themes
- **Trust Indicators** - Stats, features, and social proof
- **Clear CTAs** - Easy signup and login flow

---

## ✨ Features

### 🔐 Authentication & User Management
- **Login** - Secure authentication with role-based access
- **Register** - User registration with email validation
- **Forgot Password** - Password reset functionality
- **Profile Management** - Update profile information and password
- **Account Activation** - Email-based account activation flow

### 👑 SuperAdmin Features (8 Modules)
- **Dashboard Analytics** - Comprehensive analytics and statistics with payment/subscription alerts
- **User Management** - CRUD operations for all users with role management
- **Company Management** - Full control over company information and profiles
- **Company Subscriptions** - Monitor subscriptions, extend periods, suspend/activate companies
- **Payment History** - Verify/reject payments, view payment proofs, revenue tracking
- **Payment Accounts** 🆕 - Manage payment destination accounts (bank transfer, e-wallet, crypto)
- **Website Themes** 🆕 - Manage website themes with full customization (colors, fonts, layouts)
- **Subscription Settings** - Manage subscription plans, pricing, and system configurations

### 👨‍💼 Admin Features (16 Modules)
- **Dashboard** - Overview of key metrics and activities
- **Company Profile** - Manage company information, mission, vision, values
- **Services** - Manage service offerings with features and pricing
- **News** - Create and manage news articles
- **Gallery** - Photo gallery management with categories
- **Partners** - Business partners showcase
- **Team** - Team members management with bios and social links
- **Careers** - Job postings with applicant tracking
- **Portfolio** - Project portfolio with images and technologies
- **Awards** - Awards and recognition showcase
- **Website Settings** 🆕 - Configure site title, domain, SEO, social media, and analytics
- **Theme Selector** 🆕 - Choose and apply themes from library with live preview
- **Menu Management** 🆕 - Dynamic navigation menu customization with drag & drop
- **Make Payment** 🆕 - Submit subscription payments with proof upload (3-step flow)
- **Payment History** 🆕 - Track all payments with status, verification, and invoices

## 🛠️ Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router v6** - Client-side routing
- **Context API** - State management

## 📦 Installation

```bash
# Navigate to project directory
cd fe-website-admin-compro

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

### First Visit

1. **Visit Landing Page**: Open `http://localhost:5173/` to see the public landing page
2. **Explore Features**: Scroll through features, pricing, and themes
3. **Sign Up**: Click "Start Free Trial" or "Get Started"
4. **Login**: Use demo credentials below

## 🎯 Usage

### Demo Credentials

**SuperAdmin Account:**
- Email: `superadmin@company.com`
- Password: `password`
- Access: All features + user management

**Admin Account:**
- Email: `admin@company.com`
- Password: `password`
- Access: Content management modules

### Quick Start

1. Open `http://localhost:5173` in your browser
2. Login with demo credentials
3. Explore the dashboard and modules
4. All data is stored in localStorage (dummy data)

## 📁 Project Structure

```
fe-website-admin-compro/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── common/         # Button, Input, Card, Badge, Modal
│   │   ├── forms/          # Form components
│   │   ├── tables/         # Table components
│   │   └── modals/         # Modal dialogs
│   ├── contexts/           # React contexts
│   │   └── AuthContext.tsx # Authentication context
│   ├── data/               # Dummy data
│   │   └── dummyData.ts    # All mock data
│   ├── layouts/            # Layout components
│   │   └── DashboardLayout.tsx
│   ├── pages/              # Page components
│   │   ├── auth/          # Login, Register, ForgotPassword
│   │   ├── superadmin/    # SuperAdmin pages
│   │   └── admin/         # Admin pages
│   ├── types/              # TypeScript types
│   │   └── index.ts
│   ├── utils/              # Utility functions
│   │   └── ProtectedRoute.tsx
│   ├── App.tsx             # Main app component with routing
│   ├── main.tsx            # App entry point
│   └── index.css           # Global styles
├── tailwind.config.js      # Tailwind configuration
├── package.json            # Dependencies
└── README.md              # This file
```

## 🎨 UI Components

### Common Components
- **Button** - Variants: primary, secondary, danger, success
- **Input** - Form input with label, error handling, and icons
- **Card** - Container with title, subtitle, and actions
- **Badge** - Status indicators with color variants
- **Modal** - Popup dialogs with customizable size

### Features
- ✅ Fully responsive design
- ✅ Dark mode ready (can be enabled)
- ✅ Loading states
- ✅ Form validation
- ✅ Search and filter functionality
- ✅ CRUD operations for all modules
- ✅ Beautiful animations and transitions

## 🔒 Security Notes

⚠️ **Important**: This is a demo application with dummy data and mock authentication.

For production use, you should:
- Implement proper backend API integration
- Use secure authentication (JWT, OAuth)
- Add proper authorization middleware
- Implement CSRF protection
- Use HTTPS
- Add rate limiting
- Implement proper password hashing
- Add email verification
- Set up proper session management

## 🚀 Build for Production

```bash
# Create production build
npm run build

# Preview production build
npm run preview
```

Build files will be in the `dist/` directory.

## 📝 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

## 🎯 Key Features Explained

### Role-Based Access Control
- **SuperAdmin**: Full access to user management, company management, subscriptions, payments, payment accounts, themes, and settings
- **Admin**: Access to content modules (news, gallery, portfolio, etc.)
- Protected routes ensure users can only access authorized pages

### 💳 Payment & Subscription System
- **Subscription Plans**: Multiple plans with different features and pricing
- **Payment Verification**: Manual approval system for payment proof
- **Payment Accounts**: Multiple payment destinations (Bank transfer, E-wallet, Crypto)
- **QR Code Support**: Scan & pay functionality
- **Subscription Tracking**: Monitor expiry dates, grace periods, auto-suspend
- **Revenue Analytics**: Track total revenue, pending payments

### 🎨 Website Theme Management
- **Theme Builder**: Create custom themes with colors, fonts, layouts
- **5 Color Palette**: Primary, Secondary, Accent, Text, Background
- **Typography Options**: 6 font families to choose from
- **Layout Types**: Modern, Classic, Minimal, Corporate
- **Component Customization**: Customize headers, footers, buttons, cards
- **Preview Mode**: Live preview before applying theme
- **Default Theme**: Set default theme for new companies

### Data Management
All modules support:
- **Create**: Add new items with form validation
- **Read**: View items in tables or grids
- **Update**: Edit existing items
- **Delete**: Remove items with confirmation
- **Search**: Filter items by various criteria
- **Bulk Actions**: Manage multiple items at once

### Responsive Design
- Mobile-first approach
- Collapsible sidebar on small screens
- Responsive tables and grids
- Touch-friendly UI elements

## 📊 Statistics

- **Total Pages**: 28 pages (27 + Landing + Public Website)
- **Total Routes**: 31 routes
- **Total Components**: 8+ reusable components
- **Dummy Data Entries**: 200+ entries
- **SuperAdmin Modules**: 8 major features
- **Admin Modules**: 16 content & configuration modules
- **Public Website**: 1 dynamic homepage with 6 sections
- **Build Size**: ~505 KB (gzipped: ~122 KB)
- **Build Time**: ~8 seconds
- **TypeScript Errors**: 0 ✅

## 🎨 Design System

### Color Palette
- **Primary**: Blue (#0ea5e9) to Purple (#7c3aed) gradients
- **Success**: Green (#10b981) to Emerald (#059669)
- **Danger**: Red (#ef4444) to Pink (#ec4899)
- **Neutral**: Gray scale (50-900)

### UI Components
- Gradient buttons with shadows
- Glass morphism effects
- Custom styled scrollbar
- Smooth animations (slide-in, fade-in)
- Hover lift effects on cards
- Backdrop blur headers

## 🤝 Contributing

This is a demo project. Feel free to use it as a template for your own projects!

## 📄 License

MIT License - feel free to use this project for your own purposes.

## 📚 Additional Documentation

- **[SETUP-COMPLETE.md](SETUP-COMPLETE.md)** - Complete feature list and setup guide
- **[QUICK-START.md](QUICK-START.md)** - Quick start guide with demo credentials
- **[BUILD-SUCCESS.md](BUILD-SUCCESS.md)** - Build information and troubleshooting
- **[PAYMENT-SUBSCRIPTION-FEATURES.md](PAYMENT-SUBSCRIPTION-FEATURES.md)** - Payment & subscription system details
- **[PAYMENT-ACCOUNTS-THEMES-FEATURES.md](PAYMENT-ACCOUNTS-THEMES-FEATURES.md)** - New features: Payment accounts & themes 🆕

## 🙏 Acknowledgments

- Icons: Emoji icons (can be replaced with icon libraries)
- Images: Placeholder images from Unsplash and UI Avatars
- Design inspiration: Modern admin dashboard patterns

## 📞 Support

For questions or issues, please refer to the code comments or create an issue in the repository.

---

**Built with ❤️ using React + TypeScript + Tailwind CSS**

## 🎉 Version History

- **v1.0** - Initial release with authentication & basic CRUD
- **v1.1** - Added SuperAdmin dashboard and user management
- **v1.2** - Added Admin modules (9 content modules)
- **v1.3** - Added payment history and subscription management
- **v1.4** - Added payment accounts and website themes management
- **v1.5** - Major UI overhaul + Landing page
- **v1.6** - Admin configuration features (Website Settings, Theme Selector, Menu Management, Payment System)
- **v2.0** - Complete SaaS Platform with Public Website System 🆕 (Current)

---

## 🌟 Screenshots

### Landing Page
- Modern hero section with gradient text
- Interactive pricing comparison
- Live theme showcase
- Trust indicators and stats

### SuperAdmin Dashboard
- Dark modern sidebar with grouped navigation
- Glass effect header with search
- Gradient cards with statistics
- Smooth animations and transitions

### Features
- Payment accounts management with QR codes
- Website themes with live color picker
- Subscription management with expiry tracking
- Revenue analytics and charts

---

**Visit the live demo at** `http://localhost:5173/` **after running `npm run dev`**
