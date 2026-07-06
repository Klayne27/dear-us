import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

const emptyForm = { title: '', content: '', isDraft: false };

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
  const [openLetter, setOpenLetter] = useState(null);

  const filtered = (letters || []).filter((l) => l.title.toLowerCase().includes(search.toLowerCase()));

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setModalOpen(true); };
  const openEdit = (letter) => { setForm(letter); setEditingId(letter._id); setModalOpen(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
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
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/40" />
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
              onClick={() => setOpenLetter(letter)}
              className="card-soft p-5 cursor-pointer relative"
            >
              {letter.isDraft && <span className="absolute top-3 right-3 text-[10px] px-2 py-0.5 rounded-full bg-lavender text-ink/70">Draft</span>}
              <Mail className="w-6 h-6 text-pastel-pink-dark mb-3" />
              <p className="font-display text-lg truncate">{letter.title}</p>
              <p className="text-sm text-ink/60 dark:text-white/50 line-clamp-2 mt-1">{letter.content.replace(/<[^>]*>/g, '')}</p>
              <div className="flex items-center justify-between mt-4">
                <p className="text-xs text-ink/40">{letter.sentAt?.slice(0, 10)}</p>
                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => toggleFavorite.mutate(letter._id)} className="p-1.5 rounded-full hover:bg-pastel-pink/15">
                    <Heart className={`w-4 h-4 ${letter.isFavorite ? 'fill-pastel-pink-dark text-pastel-pink-dark' : ''}`} />
                  </button>
                  <button onClick={() => togglePin.mutate(letter._id)} className="p-1.5 rounded-full hover:bg-pastel-pink/15">
                    <Pin className={`w-4 h-4 ${letter.isPinned ? 'fill-pastel-pink-dark text-pastel-pink-dark' : ''}`} />
                  </button>
                  <button onClick={() => setDeleteId(letter._id)} className="p-1.5 rounded-full hover:bg-red-400/10 text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Envelope opening modal */}
      <AnimatePresence>
        {openLetter && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setOpenLetter(null)}
          >
            <motion.div
              initial={{ scale: 0.7, opacity: 0, rotateX: -30 }}
              animate={{ scale: 1, opacity: 1, rotateX: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="card-soft bg-warm-white dark:bg-[#241f2b] max-w-lg w-full p-8 max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="text-xs text-ink/40 mb-2">{openLetter.sentAt?.slice(0, 10)}</p>
              <h2 className="font-display text-2xl mb-4">{openLetter.title}</h2>
              <div className="prose text-sm leading-relaxed whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: openLetter.content }} />
              <div className="mt-6 text-right">
                <button onClick={() => { openEdit(openLetter); setOpenLetter(null); }} className="btn-secondary">Edit letter</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit letter' : 'Write a letter'}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input required placeholder="Title" className="input-field" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          <textarea required placeholder="Dear love..." rows={8} className="input-field" value={form.content} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isDraft} onChange={(e) => setForm((f) => ({ ...f, isDraft: e.target.checked }))} />
            Save as draft
          </label>
          <Button type="submit" className="w-full !py-3">{editingId ? 'Save changes' : 'Seal letter'}</Button>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => deleteLetter.mutate(deleteId)} description="This letter will be deleted forever." />
    </div>
  );
};

export default Letters;
