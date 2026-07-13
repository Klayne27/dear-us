import api from './api.js';

// Paged: { items, total, page, hasMore }
export const fetchVoiceNotes = (params) => api.get('/voice-notes', { params }).then((r) => r.data.data);
export const createVoiceNote = (payload) => api.post('/voice-notes', payload).then((r) => r.data.data.note);
export const updateVoiceNote = ({ id, ...payload }) => api.patch(`/voice-notes/${id}`, payload).then((r) => r.data.data.note);
export const deleteVoiceNote = (id) => api.delete(`/voice-notes/${id}`).then((r) => r.data);
