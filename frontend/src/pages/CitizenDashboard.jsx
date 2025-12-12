import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { grievanceService } from '../services/grievanceService';
import { toast } from 'react-toastify';
import SubmitGrievanceForm from '../components/SubmitGrievanceForm';
import GrievanceTracker from '../components/GrievanceTracker';

export default function CitizenDashboard() {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('submit');
  const [trackingId, setTrackingId] = useState('');
  const [grievance, setGrievance] = useState(null);
  const [loading, setLoading] = useState(false);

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

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-blue-600 text-white p-6 shadow-lg">
        <h1 className="text-3xl font-bold">Citizen Dashboard</h1>
        <p className="text-blue-100">Welcome, {user?.fullName}</p>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        {/* Tabs */}
        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setActiveTab('submit')}
            className={`px-6 py-2 rounded-lg font-semibold transition ${
              activeTab === 'submit'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Submit Grievance
          </button>
          <button
            onClick={() => setActiveTab('track')}
            className={`px-6 py-2 rounded-lg font-semibold transition ${
              activeTab === 'track'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Track Grievance
          </button>
        </div>

        {/* Content */}
        {activeTab === 'submit' && <SubmitGrievanceForm />}
        
        {activeTab === 'track' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4">Track Your Grievance</h2>
            
            <div className="flex gap-2 mb-6">
              <input
                type="text"
                placeholder="Enter Tracking ID (e.g., CGRS-123456789)"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button
                onClick={handleSearchGrievance}
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>

            {grievance && <GrievanceTracker grievance={grievance} />}
          </div>
        )}
      </div>
    </div>
  );
}