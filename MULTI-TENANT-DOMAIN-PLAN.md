# Multi-Tenant Domain System - Implementation Plan

## 🎯 Business Goal
Setiap company punya website dengan domain sendiri:
- **Default Subdomain**: `{company-slug}.companypro.com`
- **Custom Domain**: `www.company.com` (optional)

---

## 🏗️ Architecture Design

### **Current (Demo - Single Tenant):**
```
http://localhost:5173/site
→ Shows website dari localStorage
→ All companies share same URL
```

### **Target (Production - Multi-Tenant):**
```
Company A:
→ https://acme.companypro.com
→ https://www.acme.com (custom domain)

Company B:
→ https://techcorp.companypro.com
→ https://www.techcorp.com (custom domain)

Company C:
→ https://startup.companypro.com
```

---

## 🔍 How It Works

### **1. Domain Detection**
```typescript
// Get current hostname
const hostname = window.location.hostname;

// Examples:
// "acme.companypro.com" → company slug = "acme"
// "www.acme.com" → lookup custom domain mapping
// "localhost" → development mode
```

### **2. Company Identification**
```typescript
// Parse subdomain
function getCompanySlugFromDomain(hostname: string): string | null {
  // Production: acme.companypro.com
  if (hostname.includes('.companypro.com')) {
    const slug = hostname.split('.')[0];
    return slug;
  }
  
  // Custom domain: www.acme.com
  // Need to lookup from database
  const company = await lookupCustomDomain(hostname);
  return company?.slug || null;
}
```

### **3. Load Company Data**
```typescript
// Load specific company's data
const companySlug = getCompanySlugFromDomain();
const companyData = await fetchCompanyData(companySlug);
const theme = await fetchCompanyTheme(companySlug);
const settings = await fetchCompanySettings(companySlug);
const content = await fetchCompanyContent(companySlug);
```

---

## 📊 Database Schema Needed

### **Companies Table:**
```sql
CREATE TABLE companies (
  id UUID PRIMARY KEY,
  slug VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  default_domain VARCHAR(255), -- acme.companypro.com
  custom_domain VARCHAR(255),  -- www.acme.com
  domain_verified BOOLEAN DEFAULT false,
  theme_id UUID REFERENCES themes(id),
  status VARCHAR(50), -- active, suspended, expired
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### **Website Settings Table:**
```sql
CREATE TABLE website_settings (
  id UUID PRIMARY KEY,
  company_id UUID REFERENCES companies(id),
  site_title VARCHAR(255),
  site_tagline TEXT,
  logo_url TEXT,
  favicon_url TEXT,
  meta_title VARCHAR(255),
  meta_description TEXT,
  meta_keywords TEXT,
  social_media JSONB,
  contact_info JSONB,
  analytics_code TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### **Domain Mappings Table:**
```sql
CREATE TABLE domain_mappings (
  id UUID PRIMARY KEY,
  company_id UUID REFERENCES companies(id),
  domain VARCHAR(255) UNIQUE NOT NULL,
  domain_type VARCHAR(50), -- default_subdomain, custom_domain
  verification_status VARCHAR(50), -- pending, verified, failed
  ssl_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMP,
  verified_at TIMESTAMP
);
```

---

## 🔧 Implementation Steps

### **Step 1: Update ThemeContext**
```typescript
// src/contexts/ThemeContext.tsx

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [companySlug, setCompanySlug] = useState<string | null>(null);
  
  useEffect(() => {
    // Get company slug from domain
    const hostname = window.location.hostname;
    const slug = getCompanySlugFromDomain(hostname);
    setCompanySlug(slug);
    
    // Load company-specific data
    if (slug) {
      loadCompanyData(slug);
    }
  }, []);
  
  const getCompanySlugFromDomain = (hostname: string): string | null => {
    // Development
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      // Use path-based routing for dev
      const pathSegments = window.location.pathname.split('/');
      if (pathSegments[1] === 'site' && pathSegments[2]) {
        return pathSegments[2]; // /site/acme
      }
      return 'demo'; // Default company for /site
    }
    
    // Production: subdomain
    if (hostname.includes('.companypro.com')) {
      return hostname.split('.')[0]; // acme.companypro.com → acme
    }
    
    // Custom domain (need backend lookup)
    return lookupCustomDomainSlug(hostname);
  };
  
  // ... rest of implementation
};
```

### **Step 2: Update Routes**
```typescript
// src/App.tsx

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Landing Page */}
          <Route path="/" element={<LandingPage />} />
          
          {/* Public Website - Path-based for Development */}
          <Route 
            path="/site/:companySlug" 
            element={
              <ThemeProvider>
                <PublicHomePage />
              </ThemeProvider>
            } 
          />
          
          {/* Public Website - Root for Production */}
          {/* When accessed via subdomain/custom domain */}
          <Route 
            path="*" 
            element={
              <CompanyWebsiteRouter />
            } 
          />
          
          {/* Admin & Auth routes... */}
        </Routes>
      </Router>
    </AuthProvider>
  );
}

// Smart router that detects if it's company website or admin panel
function CompanyWebsiteRouter() {
  const hostname = window.location.hostname;
  const isAdminDomain = hostname === 'admin.companypro.com' || 
                        hostname === 'localhost' ||
                        window.location.pathname.startsWith('/admin');
  
  if (isAdminDomain) {
    return <Navigate to="/admin/dashboard" />;
  }
  
  // It's a company website
  return (
    <ThemeProvider>
      <PublicHomePage />
    </ThemeProvider>
  );
}
```

### **Step 3: Company Data Loader**
```typescript
// src/utils/companyLoader.ts

export async function loadCompanyData(slug: string) {
  try {
    // Development: localStorage
    if (isDevelopment()) {
      return loadFromLocalStorage(slug);
    }
    
    // Production: API
    const response = await fetch(`/api/companies/${slug}/website`);
    const data = await response.json();
    
    return {
      settings: data.settings,
      theme: data.theme,
      menu: data.menu,
      content: {
        services: data.services,
        news: data.news,
        portfolio: data.portfolio,
        partners: data.partners,
        team: data.team,
        // ... other content
      }
    };
  } catch (error) {
    console.error('Failed to load company data:', error);
    return null;
  }
}
```

### **Step 4: Backend API Structure**
```typescript
// Backend API Endpoints

// Get company website data by slug
GET /api/companies/:slug/website
Response: {
  company: { id, name, slug, domain, ... },
  settings: { siteTitle, siteTagline, ... },
  theme: { primaryColor, secondaryColor, ... },
  menu: [ { id, label, url, ... } ],
  content: {
    services: [...],
    news: [...],
    portfolio: [...],
    // ...
  }
}

// Get company by custom domain
GET /api/domains/:hostname/company
Response: {
  companySlug: "acme"
}
```

---

## 🌐 DNS & Domain Setup

### **Default Subdomain Setup:**
```
DNS Configuration (Cloudflare/AWS Route53):

*.companypro.com → CNAME → app.companypro.com
app.companypro.com → A → [Server IP]

Result:
- acme.companypro.com → Your app
- techcorp.companypro.com → Your app
- any-slug.companypro.com → Your app
```

### **Custom Domain Setup:**
```
When Admin adds custom domain "www.acme.com":

1. Admin inputs: www.acme.com
2. System generates verification:
   - DNS Record: TXT _companypro-verify "abc123xyz"
   - Or CNAME: CNAME www.acme.com → proxy.companypro.com

3. Admin adds DNS records to their domain
4. System verifies DNS propagation
5. System provisions SSL certificate
6. Domain activated ✅
```

---

## 🔒 SSL Certificate Management

### **Options:**

**Option 1: Wildcard SSL (Default Subdomains)**
```
*.companypro.com SSL Certificate
- Covers all subdomains automatically
- Managed by platform
```

**Option 2: Let's Encrypt (Custom Domains)**
```
For each custom domain:
1. Verify domain ownership
2. Request SSL from Let's Encrypt
3. Auto-renew every 90 days
```

**Option 3: Cloudflare (Easiest)**
```
- Use Cloudflare Proxy
- Free SSL for all domains
- Automatic HTTPS
- DDoS protection
```

---

## 📝 Admin Dashboard Changes

### **Domain Management Page:**
```typescript
// New page: /admin/domain-management

<Card title="Your Domain">
  {/* Default Subdomain */}
  <div>
    <label>Default Subdomain (Free)</label>
    <input value="acme.companypro.com" disabled />
    <Badge variant="success">✓ Active</Badge>
  </div>
  
  {/* Custom Domain */}
  <div>
    <label>Custom Domain (Optional)</label>
    <input 
      value={customDomain}
      onChange={(e) => setCustomDomain(e.target.value)}
      placeholder="www.yourcompany.com"
    />
    <Button onClick={handleVerifyDomain}>
      Verify Domain
    </Button>
  </div>
  
  {/* DNS Instructions */}
  {showInstructions && (
    <Alert type="info">
      Add these DNS records to your domain:
      <code>
        CNAME www → proxy.companypro.com
        TXT _verify → {verificationCode}
      </code>
    </Alert>
  )}
</Card>
```

---

## 🚀 Migration Path (Current → Multi-Tenant)

### **Phase 1: Add Company Slug Support (No Breaking Changes)**
```typescript
// Update routes to support both:
/site → Default company (backward compatible)
/site/:slug → Specific company (new)
```

### **Phase 2: Domain Detection**
```typescript
// Add domain detection logic
// Still works with path-based routing for development
```

### **Phase 3: Backend Integration**
```typescript
// Replace localStorage with API calls
// Add database for multi-company data
```

### **Phase 4: DNS & Domain Setup**
```typescript
// Configure wildcard DNS
// Add custom domain verification
// SSL management
```

---

## 💡 Development vs Production

### **Development (Current):**
```
http://localhost:5173/site → Demo company
http://localhost:5173/site/acme → Company "acme"
http://localhost:5173/site/techcorp → Company "techcorp"
```

### **Production (Future):**
```
https://acme.companypro.com → Company "acme"
https://www.acme.com → Company "acme" (custom)
https://techcorp.companypro.com → Company "techcorp"
```

---

## 🎯 Quick Implementation (Add to Current System)

### **Minimal Changes for Multi-Company Support:**

1. **Add company slug to URL:**
   ```typescript
   // Already done! Route exists:
   /site/:companySlug
   ```

2. **Update ThemeProvider to read slug:**
   ```typescript
   const { companySlug } = useParams();
   // Load data for specific company
   ```

3. **Namespace localStorage by company:**
   ```typescript
   localStorage.setItem(`${companySlug}_services`, data);
   localStorage.getItem(`${companySlug}_theme`);
   ```

4. **Test with multiple companies:**
   ```
   /site/acme → Acme website
   /site/techcorp → TechCorp website
   ```

---

## 🔮 Next Steps

Want me to:
1. ✅ **Implement path-based multi-tenant** (`/site/:slug`) right now?
2. ✅ **Add company slug parameter** to all data loading?
3. ✅ **Create demo for 2-3 different companies**?
4. ⏳ **Full domain-based implementation** (needs backend)?

---

**Recommendation:**
Start with **path-based multi-tenant** now (easier to test), then migrate to **domain-based** when you have backend ready!

Mau saya implement yang mana dulu? 🚀
