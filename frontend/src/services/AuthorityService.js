import api from './api';

export const authorityService = {
    getAssigned: (email) =>
        api.get(`/authority/assigned?email=${email}`),

    updateStatus: (id, payload, email) =>
        api.put(`/authority/${id}/status?email=${email}`, payload),

    analytics: (email) =>
        api.get(`/authority/analytics?email=${email}`)
};
