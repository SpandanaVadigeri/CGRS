import api from '../api/api';

export const adminService = {
  analytics: () => api.get('/admin/analytics'),
};
