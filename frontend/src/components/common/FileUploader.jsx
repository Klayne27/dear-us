import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, CheckCircle2 } from 'lucide-react';
import { useUpload } from '../../hooks/useUpload.js';

const FileUploader = ({ accept = 'image/*,video/*,audio/*', onUploaded, label = 'Upload media' }) => {
  const inputRef = useRef();
  const { mutateAsync, isPending, progress } = useUpload();
  const [fileName, setFileName] = useState('');

  const handleChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    try {
      const result = await mutateAsync(file);
      onUploaded?.(result);
    } catch {
      setFileName('');
    }
  };

  return (
    <div>
      <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={handleChange} />
      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={() => inputRef.current?.click()}
        disabled={isPending}
        className="w-full flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-pastel-pink-dark/50 py-8 hover:bg-pastel-pink/10 transition disabled:opacity-70"
      >
        {isPending ? (
          <>
            <div className="w-10 h-10 rounded-full border-4 border-pastel-pink/30 border-t-pastel-pink-dark animate-spin" />
            <span className="text-sm">{progress}% uploading...</span>
          </>
        ) : fileName ? (
          <>
            <CheckCircle2 className="w-8 h-8 text-green-500" />
            <span className="text-sm">{fileName}</span>
          </>
        ) : (
          <>
            <UploadCloud className="w-8 h-8 text-pastel-pink-dark" />
            <span className="text-sm">{label}</span>
          </>
        )}
      </motion.button>
    </div>
  );
};

export default FileUploader;
