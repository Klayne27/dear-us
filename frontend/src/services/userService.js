import api from './api.js';

export const fetchUsers = () => api.get('/users').then((r) => r.data.data.items);
export const updateMe = (payload) => api.patch('/users/me', payload).then((r) => r.data.data.user);
