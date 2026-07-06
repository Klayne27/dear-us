import api from './api.js';

export const fetchTimelineEvents = () => api.get('/timeline').then((r) => r.data.data.items);
export const createTimelineEvent = (payload) => api.post('/timeline', payload).then((r) => r.data.data.event);
export const updateTimelineEvent = ({ id, ...payload }) => api.patch(`/timeline/${id}`, payload).then((r) => r.data.data.event);
export const deleteTimelineEvent = (id) => api.delete(`/timeline/${id}`).then((r) => r.data);
