import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { grievanceService } from '../services/grievanceService';
import { toast } from 'react-toastify';
import SubmitGrievanceForm from '../components/SubmitGrievanceForm';
import GrievanceTracker from '../components/GrievanceTracker';

export default function CitizenDashboard() {
  const { user, logout } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('overview');
  const [trackingId, setTrackingId] = useState('');
  const [grievance, setGrievance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [myGrievances, setMyGrievances] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0
  });

  const fetchMyGrievances = async () => {
    try {
      const response = await grievanceService.getMyGrievances();
      const data = response.data;
      setMyGrievances(data);

      // Calculate stats
      setStats({
        total: data.length,
        pending: data.filter(g => g.status === 'OPEN' || g.status === 'ASSIGNED').length,
        inProgress: data.filter(g => g.status === 'IN_PROGRESS').length,
        resolved: data.filter(g => g.status === 'RESOLVED').length
      });
    } catch (error) {
      console.error("Failed to fetch grievances", error);
    }
  };

  useEffect(() => {
    fetchMyGrievances(); // Initial fetch

    // Poll every 30 seconds
    const interval = setInterval(() => {
      fetchMyGrievances();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleSearchGrievance = async () => {
    if (!trackingId.trim()) {
      toast.warning('Please enter tracking ID');
      return;
    }

    setLoading(true);
    try {
      const response = await grievanceService.getGrievanceByTrackingId(trackingId);
      setGrievance(response.data);
    } catch (error) {
      toast.error('Grievance not found');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon, title, value, color, bgColor }) => (
    <div className={`${bgColor} rounded-xl p-6 shadow-lg border border-gray-100 transform transition hover:scale-105`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium mb-1">{title}</p>
          <p className={`text-3xl font-bold ${color}`}>{value}</p>
        </div>
        <div className={`${color} bg-white bg-opacity-20 p-4 rounded-full`}>
          {icon}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Modern Header */}
      <header className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white shadow-xl">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <h1 className="text-3xl font-bold">Citizen Dashboard</h1>
              </div>
              <p className="text-blue-100 flex items-center gap-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                </svg>
                Welcome, {user?.fullName}
              </p>
            </div>
            <button
              onClick={logout}
              className="px-6 py-2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg font-semibold transition backdrop-blur-sm border border-white border-opacity-30"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl shadow-md p-2 mb-8 flex gap-2">
          {[
            { id: 'overview', label: 'Overview', icon: '📊' },
            { id: 'submit', label: 'Submit Grievance', icon: '📝' },
            { id: 'track', label: 'Track Status', icon: '🔍' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all ${activeTab === tab.id
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                : 'text-gray-700 hover:bg-gray-50'
                }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                icon={<svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" /><path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" /></svg>}
                title="Total Grievances"
                value={stats.total}
                color="text-blue-600"
                bgColor="bg-blue-50"
              />
              <StatCard
                icon={<svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" /></svg>}
                title="Pending"
                value={stats.pending}
                color="text-yellow-600"
                bgColor="bg-yellow-50"
              />
              <StatCard
                icon={<svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" /></svg>}
                title="In Progress"
                value={stats.inProgress}
                color="text-purple-600"
                bgColor="bg-purple-50"
              />
              <StatCard
                icon={<svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>}
                title="Resolved"
                value={stats.resolved}
                color="text-green-600"
                bgColor="bg-green-50"
              />
            </div>

            {/* Informational Banner */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-8 text-white shadow-xl">
              <div className="flex items-start gap-6">
                <div className="bg-white bg-opacity-20 p-4 rounded-full">
                  <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold mb-2">Your Grievance Matters</h3>
                  <p className="text-blue-100 leading-relaxed">
                    We are committed to transparency and accountability. Every grievance is tracked,
                    assigned to the appropriate authority, and resolved with utmost priority.
                    Your voice helps build a better community.
                  </p>
                </div>
              </div>
            </div>

            {/* Grievance Lifecycle Timeline */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h3 className="text-2xl font-bold mb-6 text-gray-800">Grievance Lifecycle</h3>
              <div className="relative">
                <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                {[
                  { step: 1, title: 'Submit', desc: 'File your grievance with details', color: 'blue', icon: '📝' },
                  { step: 2, title: 'Assigned', desc: 'Authority receives your complaint', color: 'indigo', icon: '👤' },
                  { step: 3, title: 'In Progress', desc: 'Work begins on resolution', color: 'purple', icon: '⚙️' },
                  { step: 4, title: 'Resolved', desc: 'Issue fixed and verified', color: 'green', icon: '✅' }
                ].map((item, idx) => (
                  <div key={idx} className="relative flex items-start gap-6 mb-8 last:mb-0">
                    <div className={`relative z-10 w-16 h-16 bg-${item.color}-100 rounded-full flex items-center justify-center text-2xl shadow-lg border-4 border-white`}>
                      {item.icon}
                    </div>
                    <div className="flex-1 pt-2">
                      <h4 className={`text-lg font-bold text-${item.color}-600 mb-1`}>{item.step}. {item.title}</h4>
                      <p className="text-gray-600">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* My Grievances List */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h3 className="text-2xl font-bold mb-6 text-gray-800">My Grievances</h3>
              {myGrievances.length === 0 ? (
                <div className="text-center py-12">
                  <div className="inline-block p-6 bg-gray-100 rounded-full mb-4">
                    <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h4 className="text-xl font-semibold text-gray-700 mb-2">No Grievances Yet</h4>
                  <p className="text-gray-500 mb-6">Start by submitting your first grievance</p>
                  <button
                    onClick={() => setActiveTab('submit')}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold hover:shadow-lg transition"
                  >
                    Submit Grievance
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {myGrievances.map((g, idx) => (
                    <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono font-bold text-gray-800 bg-gray-100 px-2 py-0.5 rounded text-sm">
                              {g.trackingId}
                            </span>
                            <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${g.status === 'RESOLVED' ? 'bg-green-100 text-green-700' :
                                g.status === 'IN_PROGRESS' ? 'bg-purple-100 text-purple-700' :
                                  'bg-yellow-100 text-yellow-800'
                              }`}>
                              {g.status}
                            </span>
                          </div>
                          <h4 className="font-semibold text-gray-900">{g.category}</h4>
                          <p className="text-gray-600 text-sm mt-1 line-clamp-2">{g.description}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500">Submitted on</p>
                          <p className="text-sm font-medium text-gray-700">
                            {new Date(g.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Submit Tab */}
        {activeTab === 'submit' && <SubmitGrievanceForm onSuccess={fetchMyGrievances} />}

        {/* Track Tab */}
        {activeTab === 'track' && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Track Your Grievance</h2>

            <div className="flex gap-3 mb-8">
              <input
                type="text"
                placeholder="Enter Tracking ID (e.g., CGRS-123456789)"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
              <button
                onClick={handleSearchGrievance}
                disabled={loading}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:shadow-lg disabled:opacity-50 font-semibold transition"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Searching...
                  </span>
                ) : 'Search'}
              </button>
            </div>

            {grievance && <GrievanceTracker grievance={grievance} />}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6 text-center text-gray-600">
          <p>© 2024 Citizen Grievance Redressal System | Transparency & Accountability</p>
        </div>
      </footer>
    </div>
  );
}