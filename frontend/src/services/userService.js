import api from './api.js';
import { uploadFile } from './uploadService.js';

export const fetchUsers = () => api.get('/users').then((r) => r.data.data.items);
export const updateMe = (payload) => api.patch('/users/me', payload).then((r) => r.data.data.user);
// Avatar goes through the shared Cloudinary upload endpoint; returns { url, publicId }.
export const uploadAvatar = (file) => uploadFile(file, () => {});
