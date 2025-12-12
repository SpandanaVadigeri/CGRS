import api from './api';

export const grievanceService = {
  submitGrievance: (grievanceData) => 
    api.post('/grievances/submit', grievanceData),
  
  getGrievanceByTrackingId: (trackingId) => 
    api.get(`/grievances/tracking/${trackingId}`),
  
  getGrievancesByStatus: (status) => 
    api.get(`/grievances/status/${status}`),
  
  updateGrievanceStatus: (grievanceId, statusData) => 
    api.put(`/grievances/${grievanceId}/status`, statusData),
  
  getAnalytics: () => 
    api.get('/admin/analytics'),
};