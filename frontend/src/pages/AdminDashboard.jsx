import api from "../services/api";

export const adminService = {

    // Categories
    getCategories: () =>
        api.get('/admin/categories'),

    addCategory: (payload) =>
        api.post('/admin/categories', payload),

    updateCategory: (id, payload) =>
        api.put(`/admin/categories/${id}`, payload),

    deleteCategory: (id) =>
        api.delete(`/admin/categories/${id}`),

    // Authorities
    getAuthorities: (userId, department, designation) =>
        api.get(
            `/admin/authorities?userId=${userId}&department=${encodeURIComponent(department)}&designation=${encodeURIComponent(designation)}`
        ),

    updateAuthority: (id, department, designation) =>
        api.put(
            `/admin/authorities/${id}?department=${encodeURIComponent(department)}&designation=${encodeURIComponent(designation)}`
        ),

    deleteAuthority: (id) =>
        api.delete(`/admin/authorities/${id}`),

    // Grievances
    getGrievances: () =>
        api.get('/admin/grievances'),

    // Analytics
    getAnalytics: () =>
        api.get('/admin/analytics')
};
