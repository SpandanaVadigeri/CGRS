import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import AnalyticsPanel from '../components/admin/AnalyticsPanel';
import ManageCategories from '../components/admin/ManageCategories';
import ManageAuthorities from '../components/admin/ManageAuthorities';
import AdminGrievanceList from '../components/admin/AdminGrievanceList';

export default function AdminDashboard() {
  const { user, logout } = useContext(AuthContext);
  const [tab, setTab] = useState('analytics');

  const tabs = [
    { id: 'analytics', label: 'Dashboard', icon: '📊' },
    { id: 'grievances', label: 'Grievances', icon: '📋' },
    { id: 'authorities', label: 'Authorities', icon: '👥' },
    { id: 'categories', label: 'Categories', icon: '🏷️' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-slate-100">
      {/* Modern Admin Header */}
      <header className="bg-gradient-to-r from-slate-800 via-slate-700 to-gray-800 text-white shadow-2xl">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="bg-white bg-opacity-20 p-3 rounded-lg backdrop-blur-sm">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-3xl font-bold">Admin Control Panel</h1>
                  <p className="text-gray-300 text-sm">Citizen Grievance Redressal System</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-gray-300">Logged in as</p>
                <p className="font-semibold">{user?.fullName}</p>
              </div>
              <button
                onClick={logout}
                className="px-6 py-2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg font-semibold transition backdrop-blur-sm border border-white border-opacity-30"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1">
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-6 py-4 font-semibold transition-all relative ${tab === t.id
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
              >
                <span className="mr-2">{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {tab === 'analytics' && (
          <div className="space-y-6">
            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-8 text-white shadow-xl">
              <div className="flex items-center gap-6">
                <div className="bg-white bg-opacity-20 p-4 rounded-full">
                  <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-2">System Overview</h2>
                  <p className="text-blue-100">Monitor and manage all grievances, authorities, and categories from one central dashboard.</p>
                </div>
              </div>
            </div>

            <AnalyticsPanel />
          </div>
        )}

        {tab === 'grievances' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">All Grievances</h2>
              <p className="text-gray-600">View, assign, and manage all submitted grievances</p>
            </div>
            <AdminGrievanceList />
          </div>
        )}

        {tab === 'authorities' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Manage Authorities</h2>
              <p className="text-gray-600">Add, edit, or remove authority personnel</p>
            </div>
            <ManageAuthorities />
          </div>
        )}

        {tab === 'categories' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Manage Categories</h2>
              <p className="text-gray-600">Configure grievance categories for better organization</p>
            </div>
            <ManageCategories />
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <p>© 2024 CGRS Admin Panel | Secure & Confidential</p>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>System Online</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
