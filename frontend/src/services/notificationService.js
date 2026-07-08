import api from './api.js';

export const fetchNotifications = () => api.get('/notifications').then((r) => r.data.data.items);
export const markAllRead = () => api.patch('/notifications/read-all').then((r) => r.data);
