import React, { useState } from 'react';
import AssignedGrievances from '../components/authority/AssignedGrievances';
import AuthorityAnalytics from '../components/authority/AuthorityAnalytics';

export default function AuthorityDashboard() {
  const [tab, setTab] = useState("assigned");

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-green-700 text-white px-6 py-4">
        <h1 className="text-2xl font-bold">Authority Dashboard</h1>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        <div className="flex gap-4 mb-6">
          <button
            className={`px-4 py-2 rounded ${
              tab === 'assigned'
                ? 'bg-green-700 text-white'
                : 'bg-white'
            }`}
            onClick={() => setTab("assigned")}
          >
            Assigned Grievances
          </button>

          <button
            className={`px-4 py-2 rounded ${
              tab === 'analytics'
                ? 'bg-green-700 text-white'
                : 'bg-white'
            }`}
            onClick={() => setTab("analytics")}
          >
            Analytics
          </button>
        </div>

        {tab === 'assigned' && <AssignedGrievances />}
        {tab === 'analytics' && <AuthorityAnalytics />}
      </div>
    </div>
  );
}
