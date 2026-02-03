import { Link } from 'react-router-dom';
import { useState } from 'react';
import { dummySubscriptionPlans, dummyWebsiteThemes } from '../data/dummyData';
import { Button } from '../components/common/Button';

export const LandingPage = () => {
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('yearly');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header/Navbar */}
      <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-lg shadow-sm z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">C</span>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                CompanyPro
              </span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-gray-700 hover:text-blue-600 transition">Features</a>
              <a href="#pricing" className="text-gray-700 hover:text-blue-600 transition">Pricing</a>
              <a href="#themes" className="text-gray-700 hover:text-blue-600 transition">Themes</a>
              <Link to="/login" className="text-gray-700 hover:text-blue-600 transition">Login</Link>
              <Link to="/register">
                <Button>Get Started</Button>
              </Link>
            </div>
            <div className="md:hidden">
              <Link to="/login">
                <Button>Login</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-8">
            <span className="mr-2">🎉</span>
            Trusted by 500+ companies worldwide
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Build Your Company Profile
            </span>
            <br />
            <span className="text-gray-900">In Minutes, Not Months</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-3xl mx-auto">
            Professional company profile management system with powerful features,
            beautiful themes, and flexible pricing plans.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register">
              <Button className="px-8 py-4 text-lg">
                Start Free Trial
                <span className="ml-2">→</span>
              </Button>
            </Link>
            <a href="#pricing">
              <Button variant="secondary" className="px-8 py-4 text-lg">
                View Pricing
              </Button>
            </a>
          </div>
          <p className="text-sm text-gray-500 mt-6">
            No credit card required • 30 days free trial • Cancel anytime
          </p>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-blue-600 mb-2">500+</div>
              <div className="text-gray-600">Active Companies</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-purple-600 mb-2">99.9%</div>
              <div className="text-gray-600">Uptime</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-green-600 mb-2">50+</div>
              <div className="text-gray-600">Countries</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-orange-600 mb-2">24/7</div>
              <div className="text-gray-600">Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Powerful features designed to help you create and manage professional company profiles
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: '🏢',
                title: 'Company Profile',
                description: 'Create comprehensive company profiles with mission, vision, and values'
              },
              {
                icon: '⚙️',
                title: 'Services Management',
                description: 'Showcase your services with detailed features and pricing'
              },
              {
                icon: '📰',
                title: 'News & Updates',
                description: 'Keep your audience informed with latest news and announcements'
              },
              {
                icon: '🖼️',
                title: 'Media Gallery',
                description: 'Beautiful photo galleries with categories and descriptions'
              },
              {
                icon: '👨‍💼',
                title: 'Team Management',
                description: 'Introduce your team with bios, roles, and social links'
              },
              {
                icon: '📁',
                title: 'Portfolio Showcase',
                description: 'Display your best projects with images and technologies'
              },
              {
                icon: '🤝',
                title: 'Partners & Clients',
                description: 'Showcase partnerships and build credibility'
              },
              {
                icon: '💼',
                title: 'Career Opportunities',
                description: 'Post job openings and manage applications'
              },
              {
                icon: '🏆',
                title: 'Awards & Recognition',
                description: 'Highlight achievements and industry recognition'
              }
            ].map((feature, index) => (
              <div key={index} className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Themes Section */}
      <section id="themes" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Beautiful Themes for Every Business
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Choose from our collection of professionally designed themes or customize your own
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {dummyWebsiteThemes.filter(t => t.isActive).map((theme) => (
              <div key={theme.id} className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all hover:-translate-y-2">
                <div 
                  className="h-48 flex items-center justify-center p-6"
                  style={{ backgroundColor: theme.backgroundColor }}
                >
                  <div className="text-center space-y-4">
                    <div className="flex justify-center gap-2">
                      <div 
                        className="w-16 h-16 rounded-lg"
                        style={{ backgroundColor: theme.primaryColor }}
                      ></div>
                      <div 
                        className="w-16 h-16 rounded-lg"
                        style={{ backgroundColor: theme.secondaryColor }}
                      ></div>
                    </div>
                    <h3 
                      className="font-bold text-lg"
                      style={{ color: theme.textColor, fontFamily: theme.fontFamily }}
                    >
                      {theme.name}
                    </h3>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-600 capitalize">{theme.layout} Layout</span>
                    {theme.isDefault && (
                      <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2 mb-4">
                    <div 
                      className="w-6 h-6 rounded border-2 border-white shadow-sm"
                      style={{ backgroundColor: theme.primaryColor }}
                      title="Primary"
                    ></div>
                    <div 
                      className="w-6 h-6 rounded border-2 border-white shadow-sm"
                      style={{ backgroundColor: theme.secondaryColor }}
                      title="Secondary"
                    ></div>
                    <div 
                      className="w-6 h-6 rounded border-2 border-white shadow-sm"
                      style={{ backgroundColor: theme.accentColor }}
                      title="Accent"
                    ></div>
                  </div>
                  <p className="text-sm text-gray-600 truncate">{theme.fontFamily}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <p className="text-gray-600 mb-4">Plus many more themes and full customization options!</p>
            <Link to="/register">
              <Button className="px-8 py-3">
                Explore All Themes
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
              Choose the perfect plan for your business. All plans include 30-day free trial.
            </p>
            
            {/* Pricing Toggle */}
            <div className="inline-flex items-center bg-gray-100 rounded-full p-1">
              <button
                onClick={() => setSelectedPlan('monthly')}
                className={`px-6 py-2 rounded-full transition ${
                  selectedPlan === 'monthly'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setSelectedPlan('yearly')}
                className={`px-6 py-2 rounded-full transition ${
                  selectedPlan === 'yearly'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600'
                }`}
              >
                Yearly
                <span className="ml-2 bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
                  Save 20%
                </span>
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {dummySubscriptionPlans.filter(p => p.isActive).map((plan) => (
              <div
                key={plan.id}
                className={`bg-white rounded-2xl shadow-lg p-8 relative ${
                  plan.isPopular
                    ? 'ring-2 ring-blue-600 transform scale-105'
                    : 'hover:shadow-xl transition-shadow'
                }`}
              >
                {plan.isPopular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <div className="flex items-baseline justify-center mb-2">
                    <span className="text-4xl font-bold">
                      {new Intl.NumberFormat('id-ID', {
                        style: 'currency',
                        currency: plan.currency,
                        minimumFractionDigits: 0,
                      }).format(selectedPlan === 'yearly' ? plan.price : plan.price / 12)}
                    </span>
                    <span className="text-gray-600 ml-2">
                      /{selectedPlan === 'yearly' ? 'year' : 'month'}
                    </span>
                  </div>
                  {selectedPlan === 'yearly' && (
                    <p className="text-sm text-gray-500">
                      {new Intl.NumberFormat('id-ID', {
                        style: 'currency',
                        currency: plan.currency,
                        minimumFractionDigits: 0,
                      }).format(plan.price / 12)}/month billed annually
                    </p>
                  )}
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-green-500 mr-2 flex-shrink-0">✓</span>
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link to="/register">
                  <Button
                    className="w-full"
                    variant={plan.isPopular ? 'primary' : 'secondary'}
                  >
                    Start Free Trial
                  </Button>
                </Link>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <p className="text-gray-600 mb-4">
              Need a custom plan? <a href="#" className="text-blue-600 font-semibold hover:underline">Contact Sales</a>
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Build Your Professional Website?
          </h2>
          <p className="text-xl text-blue-100 mb-10">
            Join thousands of companies who trust CompanyPro for their online presence.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register">
              <Button className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-4 text-lg">
                Start Your Free Trial
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary" className="border-2 border-white text-white hover:bg-white/10 px-8 py-4 text-lg">
                Sign In
              </Button>
            </Link>
          </div>
          <p className="text-blue-100 mt-6">
            ✓ No credit card required • ✓ 30 days free • ✓ Cancel anytime
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">C</span>
                </div>
                <span className="text-white font-bold text-lg">CompanyPro</span>
              </div>
              <p className="text-sm">
                Professional company profile management system for modern businesses.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="hover:text-white transition">Features</a></li>
                <li><a href="#pricing" className="hover:text-white transition">Pricing</a></li>
                <li><a href="#themes" className="hover:text-white transition">Themes</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">About Us</a></li>
                <li><a href="#" className="hover:text-white transition">Contact</a></li>
                <li><a href="#" className="hover:text-white transition">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition">Cookie Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; 2026 CompanyPro. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
