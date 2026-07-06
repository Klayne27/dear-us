import api from './api.js';

export const fetchStats = () => api.get('/stats').then((r) => r.data.data);
