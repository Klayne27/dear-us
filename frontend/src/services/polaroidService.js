import api from './api.js';

export const fetchPolaroids = () => api.get('/polaroids').then((r) => r.data.data.items);
export const createPolaroid = (payload) => api.post('/polaroids', payload).then((r) => r.data.data.polaroid);
export const updatePolaroid = ({ id, ...payload }) => api.patch(`/polaroids/${id}`, payload).then((r) => r.data.data.polaroid);
export const deletePolaroid = (id) => api.delete(`/polaroids/${id}`).then((r) => r.data);
export const togglePinPolaroid = (id) => api.patch(`/polaroids/${id}/pin`).then((r) => r.data.data.polaroid);
export const reorderPolaroids = (order) => api.patch('/polaroids/reorder', { order }).then((r) => r.data);
