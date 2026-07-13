import api from './api.js';

// Paged: { items, total, page, hasMore }
export const fetchStrips = (params) => api.get('/strips', { params }).then((r) => r.data.data);
export const createStrip = (payload) => api.post('/strips', payload).then((r) => r.data.data.strip);
export const deleteStrip = (id) => api.delete(`/strips/${id}`).then((r) => r.data);
export const toggleFavoriteStrip = (id) => api.patch(`/strips/${id}/favorite`).then((r) => r.data.data.strip);
