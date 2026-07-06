import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Play, Pause, Trash2, Mic } from 'lucide-react';
import { useVoiceNotes, useCreateVoiceNote, useDeleteVoiceNote } from '../hooks/useVoiceNotes.js';
import PageHeader from '../components/common/PageHeader.jsx';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Modal from '../components/common/Modal.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import FileUploader from '../components/common/FileUploader.jsx';
import Button from '../components/common/Button.jsx';

const emptyForm = { title: '', description: '', audioUrl: '', duration: 0, date: '' };

const VoiceNoteCard = ({ note, onDelete }) => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying((v) => !v);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current?.duration) {
      setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
    }
  };

  const handleSeek = (e) => {
    if (!audioRef.current) return;
    const pct = e.target.value;
    audioRef.current.currentTime = (pct / 100) * audioRef.current.duration;
    setProgress(pct);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="card-soft p-5">
      <audio ref={audioRef} src={note.audioUrl} onTimeUpdate={handleTimeUpdate} onEnded={() => setIsPlaying(false)} />
      <div className="flex items-center gap-3">
        <button onClick={togglePlay} className="w-11 h-11 rounded-full bg-gradient-dreamy flex items-center justify-center shrink-0 text-white">
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
        </button>
        <div className="flex-1 min-w-0">
          <p className="font-medium truncate">{note.title}</p>
          <input type="range" min="0" max="100" value={progress} onChange={handleSeek} className="w-full accent-pink-400 h-1 mt-1" />
        </div>
        <button onClick={() => onDelete(note._id)} className="p-2 rounded-full hover:bg-red-400/10 text-red-400 shrink-0"><Trash2 className="w-4 h-4" /></button>
      </div>
      {note.description && <p className="text-xs text-ink/50 dark:text-white/40 mt-2">{note.description}</p>}
      <p className="text-[10px] text-ink/40 mt-1">{note.date?.slice(0, 10)}</p>
    </motion.div>
  );
};

const VoiceNotes = () => {
  const { data: notes, isLoading } = useVoiceNotes();
  const createNote = useCreateVoiceNote();
  const deleteNote = useDeleteVoiceNote();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    createNote.mutate(form, { onSuccess: () => { setModalOpen(false); setForm(emptyForm); } });
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Voice Notes"
        subtitle="Little sounds of us"
        action={<Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4" /> Add voice note</Button>}
      />

      {isLoading ? (
        <Loader />
      ) : notes?.length === 0 ? (
        <EmptyState icon={Mic} title="No voice notes yet" subtitle="Record your first message." />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {notes?.map((note) => <VoiceNoteCard key={note._id} note={note} onDelete={setDeleteId} />)}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New voice note">
        <form onSubmit={handleSubmit} className="space-y-3">
          <FileUploader
            label="Upload audio file"
            accept="audio/*"
            onUploaded={(res) => setForm((f) => ({ ...f, audioUrl: res.url, audioPublicId: res.publicId, duration: res.duration || 0 }))}
          />
          <input required placeholder="Title" className="input-field" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          <textarea placeholder="Description" rows={2} className="input-field" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          <input required type="date" className="input-field" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
          <Button type="submit" disabled={!form.audioUrl} className="w-full !py-3">Save voice note</Button>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => deleteNote.mutate(deleteId)} description="This voice note will be deleted forever." />
    </div>
  );
};

export default VoiceNotes;
