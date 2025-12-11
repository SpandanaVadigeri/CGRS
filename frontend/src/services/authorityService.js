import api from '../api/api';

export const authorityService = {
  getAssigned: () => api.get('/authority/grievances'),
  updateStatus: (id, data) =>
    api.put(`/grievances/${id}/status`, data),
};
