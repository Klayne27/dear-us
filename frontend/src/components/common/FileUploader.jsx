import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, CheckCircle2, RefreshCw } from 'lucide-react';
import { useUpload } from '../../hooks/useUpload.js';

// Pick a file → preview it locally → only upload to Cloudinary once the user
// confirms ("Use this"), so changing your mind never wastes an upload.
// `onUploaded(result)` still fires with the Cloudinary result, same as before.
const FileUploader = ({ accept = 'image/*,video/*,audio/*', onUploaded, label = 'Upload media' }) => {
  const inputRef = useRef();
  const { mutateAsync, isPending, progress } = useUpload();
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploaded, setUploaded] = useState(false);

  const isImage = file?.type?.startsWith('image/');

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  const pick = () => inputRef.current?.click();

  const handleChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(f);
    setUploaded(false);
    setPreviewUrl(f.type.startsWith('image/') ? URL.createObjectURL(f) : '');
    e.target.value = ''; // allow re-picking the same file
  };

  const confirm = async () => {
    if (!file) return;
    try {
      const result = await mutateAsync(file);
      setUploaded(true);
      onUploaded?.(result);
    } catch {
      /* error toast handled inside useUpload */
    }
  };

  if (!file) {
    return (
      <div>
        <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={handleChange} />
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={pick}
          className="w-full flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line/60 bg-surface-2/60 py-8
            transition-all duration-200 ease-out-soft hover:border-line hover:bg-accent-2/30
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <UploadCloud className="w-8 h-8 text-content" />
          <span className="text-sm">{label}</span>
        </motion.button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border-2 border-dashed border-line/60 bg-surface-2/60 p-3">
      <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={handleChange} />
      <div className="flex items-center gap-3">
        <div className="w-16 h-16 rounded-xl overflow-hidden bg-accent/10 grid place-items-center shrink-0">
          {isImage && previewUrl ? (
            <img src={previewUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <CheckCircle2 className={`w-7 h-7 ${uploaded ? 'text-success' : 'text-accent'}`} />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium truncate">{file.name}</p>
          <p className="text-xs text-content-faint">
            {isPending ? `${progress}% uploading…` : uploaded ? 'Uploaded ✓' : 'Preview — not uploaded yet'}
          </p>
        </div>
      </div>

      {uploaded ? (
        <button
          type="button"
          onClick={pick}
          className="text-xs text-content-muted underline underline-offset-2 mt-2 hover:text-content transition-colors"
        >
          Change
        </button>
      ) : (
        <div className="flex gap-2 mt-3">
          <button type="button" onClick={pick} disabled={isPending} className="btn-secondary flex-1 !py-2 text-sm">
            <RefreshCw className="w-4 h-4" /> Change
          </button>
          <button type="button" onClick={confirm} disabled={isPending} className="btn-primary flex-1 !py-2 text-sm">
            {isPending ? 'Uploading…' : 'Use this'}
          </button>
        </div>
      )}
    </div>
  );
};

export default FileUploader;
