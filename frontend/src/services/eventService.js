import api from './api.js';

export const fetchEvents = () => api.get('/events').then((r) => r.data.data.items);
export const createEvent = (payload) => api.post('/events', payload).then((r) => r.data.data.event);
export const deleteEvent = (id) => api.delete(`/events/${id}`).then((r) => r.data);
