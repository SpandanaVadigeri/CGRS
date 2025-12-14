import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { toast } from 'react-toastify';

export default function ManageAuthorities() {
  const [authorities, setAuthorities] = useState([]);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    department: '',
    designation: ''
  });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => fetchAuthorities(), []);

  function fetchAuthorities() {
    setLoading(true);
    adminService.listAuthorities()
      .then(res => setAuthorities(res.data))
      .catch(err => toast.error('Failed to load authorities'))
      .finally(() => setLoading(false));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    adminService.createAuthority(form)
      .then(() => {
        toast.success('Authority created successfully!');
        setForm({
          fullName: '',
          email: '',
          phone: '',
          password: '',
          department: '',
          designation: ''
        });
        fetchAuthorities();
      })
      .catch(err => toast.error('Failed to create authority. Email might already be in use.'))
      .finally(() => setLoading(false));
  }

  function handleDelete(id, name) {
    if (!window.confirm(`Are you sure you want to remove ${name} as an authority? This action cannot be undone.`)) return;

    setLoading(true);
    adminService.deleteAuthority(id)
      .then(() => {
        toast.success('Authority removed successfully!');
        fetchAuthorities();
      })
      .catch(err => toast.error('Failed to delete authority'))
      .finally(() => setLoading(false));
  }

  // Filter authorities based on search
  const filteredAuthorities = authorities.filter(a =>
    a.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.designation?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Department icons
  const departmentIcons = {
    'Municipal': '🏛️',
    'Public Works': '🔨',
    'Water Board': '💧',
    'Electrical': '⚡',
    'Sanitation': '🗑️',
    'Traffic': '🚦',
    'Default': '👤'
  };

  const getIcon = (dept) => {
    return departmentIcons[dept] || departmentIcons['Default'];
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-gradient-to-br from-orange-500 to-amber-600 p-3 rounded-xl">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Manage Authorities</h2>
            <p className="text-gray-600 text-sm">Add, view, and manage authority personnel who resolve grievances</p>
          </div>
        </div>
      </div>

      {/* Info Box */}
      <div className="mb-6 p-4 bg-orange-50 border-l-4 border-orange-500 rounded-lg">
        <div className="flex items-start gap-3">
          <svg className="w-5 h-5 text-orange-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <div className="text-sm text-orange-800">
            <strong>How It Works:</strong> Authorities are responsible personnel who receive and resolve grievances.
            Each authority must first register as a user with role "AUTHORITY", then you can assign them a department and designation here.
          </div>
        </div>
      </div>

      {/* Create Form */}
      <form onSubmit={handleSubmit} className="mb-8 p-6 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">➕ Add New Authority</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
            <input
              required
              type="text"
              value={form.fullName}
              onChange={e => setForm({ ...form, fullName: e.target.value })}
              placeholder="Full Name"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition bg-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address *</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="authority@cgrs.com"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition bg-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number *</label>
            <input
              required
              type="tel"
              value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })}
              placeholder="9876543210"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition bg-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Password *</label>
            <input
              required
              type="password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              placeholder="Set initial password"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition bg-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Department *</label>
            <select
              required
              value={form.department}
              onChange={e => setForm({ ...form, department: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition bg-white"
            >
              <option value="">Select Department</option>
              <option value="Municipal">Municipal</option>
              <option value="Public Works">Public Works</option>
              <option value="Water Board">Water Board</option>
              <option value="Electrical">Electrical</option>
              <option value="Sanitation">Sanitation</option>
              <option value="Traffic">Traffic</option>
              <option value="Health">Health</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Designation *</label>
            <input
              required
              value={form.designation}
              onChange={e => setForm({ ...form, designation: e.target.value })}
              placeholder="e.g., Engineer, Officer"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition bg-white"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-xl font-semibold hover:shadow-lg disabled:opacity-50 transition transform hover:-translate-y-0.5"
        >
          {loading ? 'Processing...' : 'Add Authority'}
        </button>
      </form>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <svg className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search authorities by name, email, department..."
            className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition"
          />
        </div>
      </div>

      {/* Authorities List */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          👥 All Authorities ({filteredAuthorities.length})
        </h3>

        {loading && authorities.length === 0 ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
            <p className="mt-4 text-gray-600">Loading authorities...</p>
          </div>
        ) : filteredAuthorities.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <div className="text-6xl mb-4">👤</div>
            <p className="text-gray-600 font-semibold">
              {searchTerm ? 'No authorities found' : 'No authorities yet'}
            </p>
            <p className="text-gray-500 text-sm">
              {searchTerm ? 'Try a different search term' : 'Add your first authority to get started'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredAuthorities.map(a => (
              <div key={a.authorityId} className="bg-white border-2 border-gray-200 rounded-xl p-5 hover:border-orange-300 hover:shadow-lg transition">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    {/* Icon */}
                    <div className="text-4xl">{getIcon(a.department)}</div>

                    {/* Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h4 className="font-bold text-gray-900 text-lg">{a.fullName}</h4>
                        <span className="px-3 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded-full">
                          {a.designation}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-1">
                        <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        {a.email}
                      </p>
                      <p className="text-gray-600 text-sm">
                        <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        {a.department}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <button
                    onClick={() => handleDelete(a.authorityId, a.fullName)}
                    className="p-3 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition"
                    title="Remove Authority"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}