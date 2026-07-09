import api from './api.js';

export const fetchStrips = () => api.get('/strips').then((r) => r.data.data.items);
export const createStrip = (payload) => api.post('/strips', payload).then((r) => r.data.data.strip);
export const deleteStrip = (id) => api.delete(`/strips/${id}`).then((r) => r.data);
export const toggleFavoriteStrip = (id) => api.patch(`/strips/${id}/favorite`).then((r) => r.data.data.strip);
