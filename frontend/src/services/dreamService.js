import api from './api.js';

export const fetchDreams = () => api.get('/dreams').then((r) => r.data.data.items);
export const createDream = (payload) => api.post('/dreams', payload).then((r) => r.data.data.dream);
export const updateDream = ({ id, ...payload }) => api.patch(`/dreams/${id}`, payload).then((r) => r.data.data.dream);
export const deleteDream = (id) => api.delete(`/dreams/${id}`).then((r) => r.data);
export const toggleCompleteDream = (id) => api.patch(`/dreams/${id}/complete`).then((r) => r.data.data.dream);
