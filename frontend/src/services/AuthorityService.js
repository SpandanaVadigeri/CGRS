import api from './api';

export const authorityService = {
    getAssigned: (email) =>
        api.get(`/authority/assigned?email=${email}`),

    updateStatus: (id, payload) =>
        api.put(`/authority/${id}/status`, payload),

    analytics: (email) =>
        api.get(`/authority/analytics?email=${email}`)
};
