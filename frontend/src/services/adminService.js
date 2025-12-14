import api from './api';

export const adminService = {

  // Categories
  listCategories: () =>
    api.get('/admin/categories'),

  createCategory: (payload) =>
    api.post('/admin/categories', payload),

  updateCategory: (id, payload) =>
    api.put(`/admin/categories/${id}`, payload),

  deleteCategory: (id) =>
    api.delete(`/admin/categories/${id}`),

  // Authorities
  listAuthorities: () =>
    api.get('/admin/authorities'),

  createAuthority: (payload) =>
    api.post('/admin/authorities', payload),

  deleteAuthority: (id) =>
    api.delete(`/admin/authorities/${id}`),

  // Grievances
  // Grievances
  listGrievances: () =>
    api.get('/admin/grievances'),

  assignGrievance: (grievanceId, authorityId) =>
    api.put(`/grievances/${grievanceId}/assign`, null, { params: { authorityId } }),

  // Analytics
  getAnalytics: () =>
    api.get('/admin/analytics')
};
