import api from '../api/api';

export const authService = {
  register: (data) => api.post('/auth/regsiter', data), // backend typo kept
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/user'),
  logout: () => localStorage.clear(),
};
