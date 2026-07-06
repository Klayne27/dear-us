import api from './api.js';

export const fetchVoiceNotes = () => api.get('/voice-notes').then((r) => r.data.data.items);
export const createVoiceNote = (payload) => api.post('/voice-notes', payload).then((r) => r.data.data.note);
export const updateVoiceNote = ({ id, ...payload }) => api.patch(`/voice-notes/${id}`, payload).then((r) => r.data.data.note);
export const deleteVoiceNote = (id) => api.delete(`/voice-notes/${id}`).then((r) => r.data);
