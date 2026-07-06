import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { uploadFile } from '../services/uploadService.js';
import { getErrorMessage } from '../services/api.js';

export const useUpload = () => {
  const [progress, setProgress] = useState(0);
  const mutation = useMutation({
    mutationFn: (file) => uploadFile(file, setProgress),
    onError: (e) => toast.error(getErrorMessage(e)),
    onSettled: () => setProgress(0),
  });
  return { ...mutation, progress };
};
