import api from './api.js';

// Paged: { items, total, page, hasMore }
export const fetchLetters = (params) => api.get('/letters', { params }).then((r) => r.data.data);
export const fetchLetter = (id) => api.get(`/letters/${id}`).then((r) => r.data.data.letter);
export const createLetter = (payload) => api.post('/letters', payload).then((r) => r.data.data.letter);
export const updateLetter = ({ id, ...payload }) => api.patch(`/letters/${id}`, payload).then((r) => r.data.data.letter);
export const deleteLetter = (id) => api.delete(`/letters/${id}`).then((r) => r.data);
export const toggleFavoriteLetter = (id) => api.patch(`/letters/${id}/favorite`).then((r) => r.data.data.letter);
export const togglePinLetter = (id) => api.patch(`/letters/${id}/pin`).then((r) => r.data.data.letter);
export const markLetterRead = (id) => api.patch(`/letters/${id}/read`).then((r) => r.data.data.letter);
export const fetchUnreadLetterCount = () => api.get('/letters/unread-count').then((r) => r.data.data.count);
