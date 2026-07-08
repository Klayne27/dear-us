import api from './api.js';

export const fetchSongs = () => api.get('/songs').then((r) => r.data.data.items);
export const createSong = (payload) => api.post('/songs', payload).then((r) => r.data.data.song);
export const updateSong = ({ id, ...payload }) => api.patch(`/songs/${id}`, payload).then((r) => r.data.data.song);
export const deleteSong = (id) => api.delete(`/songs/${id}`).then((r) => r.data);
export const reorderSongs = (order) => api.patch('/songs/reorder', { order }).then((r) => r.data);
