import api from '../api/api';

export const grievanceService = {
  submit: (data) => api.post('/grievances/submit', data),
  track: (trackingId) => api.get(`/grievances/tracking/${trackingId}`),
};
