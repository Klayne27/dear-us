import api from './api.js';

export const loginRequest = (credentials) => api.post('/auth/login', credentials).then((r) => r.data.data);
export const getMeRequest = () => api.get('/auth/me').then((r) => r.data.data);
export const logoutRequest = () => api.post('/auth/logout').then((r) => r.data.data);
