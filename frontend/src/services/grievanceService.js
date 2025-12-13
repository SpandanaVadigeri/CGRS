import api from './api';

export const grievanceService = {
  // Submit grievance with text + files (images / video / audio)
  submitGrievance: (formData) =>
    api.post('/grievances/submit', formData),

  // Track grievance by tracking ID
  getGrievanceByTrackingId: (trackingId) =>
    api.get(`/grievances/tracking/${trackingId}`),

  // Get grievances by status
  getGrievancesByStatus: (status) =>
    api.get(`/grievances/status/${status}`),

  // Update grievance status (Authority / Admin)
  updateGrievanceStatus: (grievanceId, statusData) =>
    api.put(`/grievances/${grievanceId}/status`, statusData),

  // Admin analytics
  getAnalytics: () =>
    api.get('/admin/analytics'),
};
