import api from './api.js';

export const fetchIdeas = () => api.get('/ideas').then((r) => r.data.data.items);
export const createIdea = (payload) => api.post('/ideas', payload).then((r) => r.data.data.idea);
export const toggleLikeIdea = (id) => api.patch(`/ideas/${id}/like`).then((r) => r.data.data.idea);
export const deleteIdea = (id) => api.delete(`/ideas/${id}`).then((r) => r.data);
