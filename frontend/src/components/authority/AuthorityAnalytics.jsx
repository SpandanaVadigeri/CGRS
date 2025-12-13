import React, { useEffect, useState } from 'react';
import { authorityService } from '../../services/authorityService';

export default function AuthorityAnalytics() {
  const email = JSON.parse(localStorage.getItem('user')).email;

  const [stats, setStats] = useState(null);

  useEffect(() => {
    authorityService.analytics(email)
      .then(res => setStats(res.data))
      .catch(console.error);
  }, []);

  if (!stats) return <div className="bg-white rounded p-4">Loading...</div>;

  return (
    <div className="bg-white rounded shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Analytics</h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-green-100 rounded text-center">
          <h3 className="font-semibold">Total Assigned</h3>
          <p className="text-2xl">{stats.totalAssigned}</p>
        </div>

        <div className="p-4 bg-yellow-100 rounded text-center">
          <h3 className="font-semibold">In Progress</h3>
          <p className="text-2xl">{stats.inProgress}</p>
        </div>

        <div className="p-4 bg-blue-100 rounded text-center">
          <h3 className="font-semibold">Pending</h3>
          <p className="text-2xl">{stats.pending}</p>
        </div>

        <div className="p-4 bg-red-100 rounded text-center">
          <h3 className="font-semibold">Resolved</h3>
          <p className="text-2xl">{stats.resolved}</p>
        </div>
      </div>
    </div>
  );
}