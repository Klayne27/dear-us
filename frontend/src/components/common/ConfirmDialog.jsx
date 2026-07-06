import Modal from './Modal.jsx';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title = 'Are you sure?', description, confirmLabel = 'Delete' }) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-sm">
    {description && <p className="text-sm text-ink/70 dark:text-white/60 mb-6">{description}</p>}
    <div className="flex gap-3 justify-end">
      <button className="btn-secondary" onClick={onClose}>Cancel</button>
      <button
        className="btn-primary !from-red-400 !to-red-500"
        onClick={() => { onConfirm(); onClose(); }}
      >
        {confirmLabel}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;
