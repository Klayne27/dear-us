import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Heart, Pin, Trash2, Mail, Search } from 'lucide-react';
import {
  useLetters, useCreateLetter, useUpdateLetter, useDeleteLetter, useToggleFavoriteLetter, useTogglePinLetter,
} from '../hooks/useLetters.js';
import PageHeader from '../components/common/PageHeader.jsx';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Modal from '../components/common/Modal.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import Button from '../components/common/Button.jsx';
import FormField from '../components/common/FormField.jsx';
import { useFormValidation, required } from '../hooks/useFormValidation.js';
import { stripHtml } from '../utils/strings.js';

const emptyForm = { title: '', content: '', isDraft: false };

// keeps the envelope-opening flourish on the shared modal
const envelopeVariants = {
  initial: { scale: 0.7, opacity: 0, rotateX: -30 },
  animate: { scale: 1, opacity: 1, rotateX: 0 },
  exit: { scale: 0.8, opacity: 0 },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
};

const Letters = () => {
  const [search, setSearch] = useState('');
  const { data: letters, isLoading } = useLetters();
  const createLetter = useCreateLetter();
  const updateLetter = useUpdateLetter();
  const deleteLetter = useDeleteLetter();
  const toggleFavorite = useToggleFavoriteLetter();
  const togglePin = useTogglePinLetter();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);
  const [activeLetter, setActiveLetter] = useState(null); // persists through the close animation
  const [isLetterOpen, setLetterOpen] = useState(false);
  const { errors, validate, clearError, clearAll } = useFormValidation({
    title: [required('Give your letter a title')],
    content: [required('The letter needs some words')],
  });

  // Search matches the title AND the letter body (tags stripped so markup never matches)
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return (letters || []).filter((l) => `${l.title} ${stripHtml(l.content)}`.toLowerCase().includes(q));
  }, [letters, search]);

  const openCreate = () => { setForm(emptyForm); setEditingId(null); clearAll(); setModalOpen(true); };
  const openEdit = (letter) => { setForm(letter); setEditingId(letter._id); clearAll(); setModalOpen(true); };
  const readLetter = (letter) => { setActiveLetter(letter); setLetterOpen(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate(form)) return;
    if (editingId) {
      updateLetter.mutate({ id: editingId, ...form }, { onSuccess: () => setModalOpen(false) });
    } else {
      createLetter.mutate(form, { onSuccess: () => setModalOpen(false) });
    }
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Letters"
        subtitle="Words we've written to each other"
        action={<Button onClick={openCreate}><Plus className="w-4 h-4" /> Write a letter</Button>}
      />

      <div className="relative mb-6 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-faint" />
        <input placeholder="Search letters..." className="input-field pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {isLoading ? (
        <Loader />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Mail} title="No letters yet" subtitle="Write the first one." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((letter, i) => (
            <motion.div
              key={letter._id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4 }}
              onClick={() => readLetter(letter)}
              className="card-cosmic p-5 cursor-pointer relative"
            >
              {letter.isDraft && <span className="absolute top-3 right-3 text-[10px] px-2 py-0.5 rounded-full bg-lavender text-ink/70">Draft</span>}
              <Mail className="w-6 h-6 text-accent mb-3" />
              <p className="font-display text-lg truncate">{letter.title}</p>
              <p className="text-sm text-content-muted line-clamp-2 mt-1">{stripHtml(letter.content)}</p>
              <div className="flex items-center justify-between mt-4">
                <p className="text-xs text-content-faint">{letter.sentAt?.slice(0, 10)}</p>
                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => toggleFavorite.mutate(letter._id)} aria-label="Toggle favorite" className="p-1.5 rounded-full hover:bg-accent/15">
                    <Heart className={`w-4 h-4 ${letter.isFavorite ? 'fill-accent text-accent' : ''}`} />
                  </button>
                  <button onClick={() => togglePin.mutate(letter._id)} aria-label="Toggle pin" className="p-1.5 rounded-full hover:bg-accent/15">
                    <Pin className={`w-4 h-4 ${letter.isPinned ? 'fill-accent text-accent' : ''}`} />
                  </button>
                  <button onClick={() => setDeleteId(letter._id)} aria-label="Delete letter" className="p-1.5 rounded-full hover:bg-red-400/10 text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Envelope opening — shared Modal keeps the rotateX flourish via variants */}
      <Modal isOpen={isLetterOpen} onClose={() => setLetterOpen(false)} variants={envelopeVariants} maxWidth="max-w-lg">
        {activeLetter && (
          <div className="px-2 pb-2">
            <p className="text-xs text-content-faint mb-2">{activeLetter.sentAt?.slice(0, 10)}</p>
            <h2 className="font-display text-2xl mb-4">{activeLetter.title}</h2>
            <div className="prose text-sm leading-relaxed whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: activeLetter.content }} />
            <div className="mt-6 text-right">
              <button onClick={() => { openEdit(activeLetter); setLetterOpen(false); }} className="btn-secondary">Edit letter</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit letter' : 'Write a letter'}>
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <FormField error={errors.title}>
            <input
              placeholder="Title"
              className="input-field"
              value={form.title}
              onChange={(e) => { setForm((f) => ({ ...f, title: e.target.value })); clearError('title'); }}
            />
          </FormField>
          <FormField error={errors.content}>
            <textarea
              placeholder="Dear love..."
              rows={8}
              className="input-field"
              value={form.content}
              onChange={(e) => { setForm((f) => ({ ...f, content: e.target.value })); clearError('content'); }}
            />
          </FormField>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 accent-[rgb(var(--accent))]"
              checked={form.isDraft}
              onChange={(e) => setForm((f) => ({ ...f, isDraft: e.target.checked }))}
            />
            Save as draft
          </label>
          <Button type="submit" disabled={createLetter.isPending || updateLetter.isPending} className="w-full !py-3">
            {editingId ? 'Save changes' : 'Seal letter'}
          </Button>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => deleteLetter.mutate(deleteId)} description="This letter will be deleted forever." />
    </div>
  );
};

export default Letters;
