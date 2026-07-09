import api from './api.js';

export const getVapidKey = () => api.get('/push/vapid-public-key').then((r) => r.data.data.key);
export const saveSubscription = (sub) => api.post('/push/subscribe', sub).then((r) => r.data);
export const removeSubscription = (endpoint) => api.post('/push/unsubscribe', { endpoint }).then((r) => r.data);
export const sendTestPush = () => api.post('/push/test').then((r) => r.data);
