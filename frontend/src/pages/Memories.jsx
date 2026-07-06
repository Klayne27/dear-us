import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Heart, Search, Trash2, Image as ImageIcon, Video, Mic } from 'lucide-react';
import {
  useMemories, useCreateMemory, useDeleteMemory, useToggleFavoriteMemory,
} from '../hooks/useMemories.js';
import PageHeader from '../components/common/PageHeader.jsx';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Modal from '../components/common/Modal.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import FileUploader from '../components/common/FileUploader.jsx';
import Button from '../components/common/Button.jsx';

const emptyForm = { title: '', description: '', type: 'photo', mediaUrl: '', tags: '', date: '' };

const typeIcon = { photo: ImageIcon, video: Video, voice: Mic };

const Memories = () => {
  const [filters, setFilters] = useState({ type: '', favorite: false, search: '' });
  const memoriesQuery = useMemories(filters);
  const createMemory = useCreateMemory();
  const deleteMemory = useDeleteMemory();
  const toggleFavorite = useToggleFavoriteMemory();

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);

  const items = useMemo(() => memoriesQuery.data?.pages.flatMap((p) => p.items) || [], [memoriesQuery.data]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...form, tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean) };
    createMemory.mutate(payload, { onSuccess: () => { setModalOpen(false); setForm(emptyForm); } });
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Memories"
        subtitle="Every photo, video, and voice we've collected"
        action={<Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4" /> Add memory</Button>}
      />

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/40" />
          <input
            placeholder="Search memories..."
            className="input-field pl-9"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          />
        </div>
        <select className="input-field w-auto" value={filters.type} onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))}>
          <option value="">All types</option>
          <option value="photo">Photos</option>
          <option value="video">Videos</option>
          <option value="voice">Voice</option>
        </select>
        <button
          onClick={() => setFilters((f) => ({ ...f, favorite: !f.favorite }))}
          className={`btn-secondary ${filters.favorite ? '!bg-pastel-pink-dark !text-white' : ''}`}
        >
          <Heart className="w-4 h-4" /> Favorites
        </button>
      </div>

      {memoriesQuery.isLoading ? (
        <Loader />
      ) : items.length === 0 ? (
        <EmptyState icon={ImageIcon} title="No memories yet" subtitle="Start collecting the little moments." />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((memory, i) => {
            const Icon = typeIcon[memory.type];
            return (
              <motion.div
                key={memory._id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: (i % 12) * 0.03 }}
                whileHover={{ y: -4 }}
                className="card-soft overflow-hidden group relative"
              >
                <div className="aspect-square bg-pastel-pink/10 flex items-center justify-center overflow-hidden">
                  {memory.type === 'photo' ? (
                    <img src={memory.mediaUrl} alt={memory.title} className="w-full h-full object-cover" />
                  ) : (
                    <Icon className="w-10 h-10 text-pastel-pink-dark" />
                  )}
                </div>
                <div className="p-3">
                  <p className="font-medium text-sm truncate">{memory.title}</p>
                  <p className="text-xs text-ink/50 dark:text-white/40">{memory.date?.slice(0, 10)}</p>
                </div>
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                  <button onClick={() => toggleFavorite.mutate(memory._id)} className="p-1.5 rounded-full bg-white/80 backdrop-blur">
                    <Heart className={`w-4 h-4 ${memory.isFavorite ? 'fill-pastel-pink-dark text-pastel-pink-dark' : ''}`} />
                  </button>
                  <button onClick={() => setDeleteId(memory._id)} className="p-1.5 rounded-full bg-white/80 backdrop-blur text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {memoriesQuery.hasNextPage && (
        <div className="text-center mt-8">
          <Button variant="secondary" onClick={() => memoriesQuery.fetchNextPage()} disabled={memoriesQuery.isFetchingNextPage}>
            {memoriesQuery.isFetchingNextPage ? 'Loading...' : 'Load more'}
          </Button>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New memory">
        <form onSubmit={handleSubmit} className="space-y-3">
          <select className="input-field" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
            <option value="photo">Photo</option>
            <option value="video">Video</option>
            <option value="voice">Voice recording</option>
          </select>
          <FileUploader
            label="Upload media"
            accept={form.type === 'photo' ? 'image/*' : form.type === 'video' ? 'video/*' : 'audio/*'}
            onUploaded={(res) => setForm((f) => ({ ...f, mediaUrl: res.url, mediaPublicId: res.publicId }))}
          />
          <input required placeholder="Title" className="input-field" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          <textarea placeholder="Description" rows={2} className="input-field" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          <input placeholder="Tags (comma separated)" className="input-field" value={form.tags} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))} />
          <input required type="date" className="input-field" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
          <Button type="submit" disabled={!form.mediaUrl} className="w-full !py-3">Save memory</Button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMemory.mutate(deleteId)}
        description="This memory will be permanently deleted."
      />
    </div>
  );
};

export default Memories;
