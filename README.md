# Company Profile Admin & SuperAdmin Dashboard

🚀 Modern, feature-rich admin dashboard for managing company profiles, built with React, TypeScript, Tailwind CSS, and Vite.

## ✨ Features

### 🔐 Authentication & User Management
- **Login** - Secure authentication with role-based access
- **Register** - User registration with email validation
- **Forgot Password** - Password reset functionality
- **Profile Management** - Update profile information and password
- **Account Activation** - Email-based account activation flow

### 👑 SuperAdmin Features
- **Dashboard Analytics** - Comprehensive analytics and statistics
- **User Management** - CRUD operations for all users
- **Company Website Management** - Full control over company information

### 👨‍💼 Admin Features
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
- **SuperAdmin**: Full access to user management and company settings
- **Admin**: Access to content modules (news, gallery, portfolio, etc.)
- Protected routes ensure users can only access authorized pages

### Data Management
All modules support:
- **Create**: Add new items with form validation
- **Read**: View items in tables or grids
- **Update**: Edit existing items
- **Delete**: Remove items with confirmation
- **Search**: Filter items by various criteria

### Responsive Design
- Mobile-first approach
- Collapsible sidebar on small screens
- Responsive tables and grids
- Touch-friendly UI elements

## 🤝 Contributing

This is a demo project. Feel free to use it as a template for your own projects!

## 📄 License

MIT License - feel free to use this project for your own purposes.

## 🙏 Acknowledgments

- Icons: Emoji icons (can be replaced with icon libraries)
- Images: Placeholder images from Unsplash and UI Avatars
- Design inspiration: Modern admin dashboard patterns

## 📞 Support

For questions or issues, please refer to the code comments or create an issue in the repository.

---

**Built with ❤️ using React + TypeScript + Tailwind CSS**
