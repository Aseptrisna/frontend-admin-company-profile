import React, { useState } from 'react';
import { seedDemoCompanies, clearDemoData } from '../utils/seedData';
import { StorageService } from '../utils/storage';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';

export const SeedDataPage: React.FC = () => {
  const [seeded, setSeeded] = useState(false);
  const [companies, setCompanies] = useState<string[]>([]);

  React.useEffect(() => {
    refreshCompanies();
  }, []);

  const refreshCompanies = () => {
    const allCompanies = StorageService.getAllCompanies();
    setCompanies(allCompanies);
  };

  const handleSeed = () => {
    seedDemoCompanies();
    setSeeded(true);
    refreshCompanies();
  };

  const handleClear = () => {
    clearDemoData();
    setSeeded(false);
    refreshCompanies();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">🌱 Multi-Tenant Demo Setup</h1>
          <p className="text-gray-600">Seed demo data for 3 different companies</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <div className="p-6">
              <div className="text-4xl mb-4">🔵</div>
              <h3 className="text-xl font-bold mb-2">Acme Technologies</h3>
              <p className="text-gray-600 mb-4">Modern tech company with blue theme</p>
              <a 
                href="/site/acme" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline text-sm"
              >
                → Visit /site/acme
              </a>
            </div>
          </Card>

          <Card>
            <div className="p-6">
              <div className="text-4xl mb-4">🔴</div>
              <h3 className="text-xl font-bold mb-2">TechCorp Consulting</h3>
              <p className="text-gray-600 mb-4">Corporate consulting with red theme</p>
              <a 
                href="/site/techcorp" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-red-600 hover:underline text-sm"
              >
                → Visit /site/techcorp
              </a>
            </div>
          </Card>

          <Card>
            <div className="p-6">
              <div className="text-4xl mb-4">🟣</div>
              <h3 className="text-xl font-bold mb-2">Startup Creative</h3>
              <p className="text-gray-600 mb-4">Creative agency with purple theme</p>
              <a 
                href="/site/startup" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-purple-600 hover:underline text-sm"
              >
                → Visit /site/startup
              </a>
            </div>
          </Card>

          <Card>
            <div className="p-6">
              <div className="text-4xl mb-4">⚪</div>
              <h3 className="text-xl font-bold mb-2">Default Site</h3>
              <p className="text-gray-600 mb-4">Fallback when no slug provided</p>
              <a 
                href="/site" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-600 hover:underline text-sm"
              >
                → Visit /site
              </a>
            </div>
          </Card>
        </div>

        <Card>
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-4">Actions</h2>
            
            <div className="flex gap-4 mb-6">
              <Button onClick={handleSeed} variant="primary" size="lg">
                🌱 Seed Demo Data
              </Button>
              <Button onClick={handleClear} variant="danger" size="lg">
                🗑️ Clear All Data
              </Button>
            </div>

            {seeded && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                <p className="text-green-800 font-medium">✅ Demo companies seeded successfully!</p>
              </div>
            )}

            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold mb-2">Companies in Storage:</h3>
              {companies.length > 0 ? (
                <ul className="space-y-1">
                  {companies.map(company => (
                    <li key={company} className="text-gray-600">
                      • {company}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 italic">No companies seeded yet</p>
              )}
            </div>
          </div>
        </Card>

        <Card className="mt-6">
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-4">How It Works</h2>
            <div className="space-y-3 text-gray-600">
              <div className="flex items-start gap-3">
                <span className="text-2xl">1️⃣</span>
                <div>
                  <p className="font-semibold text-gray-900">Path-Based Multi-Tenancy</p>
                  <p>Each company has unique URL: <code className="bg-gray-100 px-2 py-1 rounded text-sm">/site/:companySlug</code></p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">2️⃣</span>
                <div>
                  <p className="font-semibold text-gray-900">Namespaced Storage</p>
                  <p>Data stored as <code className="bg-gray-100 px-2 py-1 rounded text-sm">acme_settings</code>, <code className="bg-gray-100 px-2 py-1 rounded text-sm">techcorp_services</code>, etc.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">3️⃣</span>
                <div>
                  <p className="font-semibold text-gray-900">Complete Isolation</p>
                  <p>Each company has independent settings, theme, content, and menu</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">4️⃣</span>
                <div>
                  <p className="font-semibold text-gray-900">Dynamic Theming</p>
                  <p>CSS variables applied based on company's selected theme</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <div className="mt-6 text-center">
          <a 
            href="/" 
            className="text-blue-600 hover:underline"
          >
            ← Back to Landing Page
          </a>
        </div>
      </div>
    </div>
  );
};
