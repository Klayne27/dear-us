import api from './api.js';

export const fetchMemories = (params) => api.get('/memories', { params }).then((r) => r.data.data);
export const fetchMemory = (id) => api.get(`/memories/${id}`).then((r) => r.data.data.memory);
export const createMemory = (payload) => api.post('/memories', payload).then((r) => r.data.data.memory);
export const updateMemory = ({ id, ...payload }) => api.patch(`/memories/${id}`, payload).then((r) => r.data.data.memory);
export const deleteMemory = (id) => api.delete(`/memories/${id}`).then((r) => r.data);
export const toggleFavoriteMemory = (id) => api.patch(`/memories/${id}/favorite`).then((r) => r.data.data.memory);
export const reorderMemories = (order) => api.patch('/memories/reorder', { order }).then((r) => r.data);
