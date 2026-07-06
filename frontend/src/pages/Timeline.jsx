import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Pencil, MapPin, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { useTimeline, useCreateTimelineEvent, useUpdateTimelineEvent, useDeleteTimelineEvent } from '../hooks/useTimeline.js';
import PageHeader from '../components/common/PageHeader.jsx';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Modal from '../components/common/Modal.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import FileUploader from '../components/common/FileUploader.jsx';
import Button from '../components/common/Button.jsx';

const emptyForm = { title: '', description: '', date: '', images: [], videos: [], location: { name: '' } };

const Timeline = () => {
  const { data: events, isLoading } = useTimeline();
  const createEvent = useCreateTimelineEvent();
  const updateEvent = useUpdateTimelineEvent();
  const deleteEvent = useDeleteTimelineEvent();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setModalOpen(true); };
  const openEdit = (event) => {
    setForm({ ...emptyForm, ...event, date: event.date?.slice(0, 10) });
    setEditingId(event._id);
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...form };
    if (editingId) {
      updateEvent.mutate({ id: editingId, ...payload }, { onSuccess: () => setModalOpen(false) });
    } else {
      createEvent.mutate(payload, { onSuccess: () => setModalOpen(false) });
    }
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Our Timeline"
        subtitle="Every milestone, from the very first hello"
        action={<Button onClick={openCreate}><Plus className="w-4 h-4" /> Add milestone</Button>}
      />

      {isLoading ? (
        <Loader />
      ) : events?.length === 0 ? (
        <EmptyState icon={Calendar} title="No milestones yet" subtitle="Add your first memory to start the timeline." />
      ) : (
        <div className="relative pl-8 sm:pl-10 border-l-2 border-pastel-pink/40 dark:border-white/10 space-y-8">
          {events?.map((event, i) => (
            <motion.div
              key={event._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="relative"
            >
              <div className="absolute -left-[2.55rem] sm:-left-[3.05rem] top-1 w-5 h-5 rounded-full bg-gradient-dreamy shadow-soft" />
              <div className="card-soft p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-ink/50 dark:text-white/40">{format(new Date(event.date), 'MMMM d, yyyy')}</p>
                    <h3 className="font-display text-xl mt-1">{event.title}</h3>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => openEdit(event)} className="p-2 rounded-full hover:bg-pastel-pink/15"><Pencil className="w-4 h-4" /></button>
                    <button onClick={() => setDeleteId(event._id)} className="p-2 rounded-full hover:bg-red-400/10 text-red-400"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                {event.description && <p className="text-sm mt-2 text-ink/70 dark:text-white/60">{event.description}</p>}
                {event.location?.name && (
                  <p className="text-xs mt-2 flex items-center gap-1 text-ink/50 dark:text-white/40">
                    <MapPin className="w-3.5 h-3.5" /> {event.location.name}
                  </p>
                )}
                {event.images?.length > 0 && (
                  <div className="flex gap-2 mt-3 overflow-x-auto">
                    {event.images.map((img, idx) => (
                      <img key={idx} src={img.url} alt="" className="w-24 h-24 rounded-xl object-cover shrink-0" />
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit milestone' : 'New milestone'}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input required placeholder="Title" className="input-field" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          <textarea placeholder="Description" rows={3} className="input-field" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          <input required type="date" className="input-field" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
          <input placeholder="Location (optional)" className="input-field" value={form.location?.name || ''} onChange={(e) => setForm((f) => ({ ...f, location: { ...f.location, name: e.target.value } }))} />
          <FileUploader
            label="Add a photo (optional)"
            accept="image/*"
            onUploaded={(res) => setForm((f) => ({ ...f, images: [...(f.images || []), { url: res.url, publicId: res.publicId }] }))}
          />
          <Button type="submit" className="w-full !py-3">{editingId ? 'Save changes' : 'Add to timeline'}</Button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteEvent.mutate(deleteId)}
        description="This milestone will be gone forever. Are you sure?"
      />
    </div>
  );
};

export default Timeline;
