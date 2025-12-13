import React from 'react';

export default function GrievanceTracker({ grievance }) {
  const getStatusColor = (status) => {
    const colors = {
      OPEN: 'bg-yellow-100 text-yellow-800',
      ASSIGNED: 'bg-blue-100 text-blue-800',
      IN_PROGRESS: 'bg-purple-100 text-purple-800',
      RESOLVED: 'bg-green-100 text-green-800',
      CLOSED: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      LOW: 'text-green-600',
      MEDIUM: 'text-yellow-600',
      HIGH: 'text-orange-600',
      CRITICAL: 'text-red-600',
    };
    return colors[priority] || 'text-gray-600';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mt-6">
      <div className="grid grid-cols-2 gap-6">
        <div>
          <h3 className="text-sm font-medium text-gray-500 uppercase">Tracking ID</h3>
          <p className="text-xl font-bold text-gray-900">{grievance.trackingId}</p>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-500 uppercase">Category</h3>
          <p className="text-xl font-bold text-gray-900">{grievance.category}</p>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-500 uppercase">Status</h3>
          <span className={`inline-block px-3 py-1 rounded-full font-semibold ${getStatusColor(grievance.status)}`}>
            {grievance.status}
          </span>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-500 uppercase">Priority</h3>
          <p className={`text-lg font-bold ${getPriorityColor(grievance.priority)}`}>
            {grievance.priority}
          </p>
        </div>

        <div className="col-span-2">
          <h3 className="text-sm font-medium text-gray-500 uppercase mb-2">Description</h3>
          <p className="text-gray-700">{grievance.description}</p>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-500 uppercase">Submitted</h3>
          <p className="text-gray-700">{new Date(grievance.createdAt).toLocaleString()}</p>
        </div>

        {grievance.resolvedAt && (
          <div>
            <h3 className="text-sm font-medium text-gray-500 uppercase">Resolved</h3>
            <p className="text-gray-700">{new Date(grievance.resolvedAt).toLocaleString()}</p>
          </div>
        )}

        <div>
          <h3 className="text-sm font-medium text-gray-500 uppercase">Assigned To</h3>
          <p className="text-gray-700">{grievance.assignedTo || 'Not assigned'}</p>
        </div>
      </div>
    </div>
  );
}
