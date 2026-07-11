import { Trash2, Sparkles } from 'lucide-react';
import Modal from './Modal.jsx';

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description,
  confirmLabel = 'Delete',
  variant = 'danger',
  isLoading = false,
}) => {  
  const danger = variant === 'danger';
  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-sm">
      <div className="text-center pb-2">
        <div
          className={`mx-auto mb-4 w-14 h-14 rounded-full flex items-center justify-center ${
            danger ? 'bg-red-400/15 text-red-400' : 'bg-accent/15 text-accent'
          }`}
        >
          {danger ? <Trash2 className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
        </div>
        <h2 className="font-display text-xl mb-2">{title}</h2>
        {description && <p className="text-sm text-content-muted mb-6">{description}</p>}
        <div className="flex gap-3 justify-center">
          <button className="btn-secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </button>
          <button
            className={danger ? 'btn-primary !from-red-400 !to-red-500' : 'btn-primary'}
            disabled={isLoading}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
