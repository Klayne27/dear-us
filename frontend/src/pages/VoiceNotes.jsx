import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Play, Pause, Trash2, Mic, UploadCloud, CheckCircle2 } from 'lucide-react';
import { useVoiceNotes, useCreateVoiceNote, useDeleteVoiceNote } from '../hooks/useVoiceNotes.js';
import PageHeader from '../components/common/PageHeader.jsx';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Modal from '../components/common/Modal.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import FileUploader from '../components/common/FileUploader.jsx';
import Button from '../components/common/Button.jsx';
import FormField from '../components/common/FormField.jsx';
import VoiceRecorder from '../components/common/VoiceRecorder.jsx';
import { useFormValidation, required } from '../hooks/useFormValidation.js';
import { formatDuration } from '../utils/strings.js';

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

  const duration = note.duration > 0 ? formatDuration(note.duration) : null;

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="card-cosmic p-5">
      <audio ref={audioRef} src={note.audioUrl} onTimeUpdate={handleTimeUpdate} onEnded={() => setIsPlaying(false)} />
      <div className="flex items-center gap-3">
        <button
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          className="w-11 h-11 rounded-full bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center shrink-0 text-white shadow-glow-accent"
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-medium truncate">{note.title}</p>
            {duration && <span className="text-[10px] text-content-faint tabular-nums shrink-0">{duration}</span>}
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={progress}
            onChange={handleSeek}
            aria-label="Seek"
            className="w-full accent-[rgb(var(--accent))] h-1 mt-1"
          />
        </div>
        <button onClick={() => onDelete(note._id)} aria-label="Delete voice note" className="p-2 rounded-full hover:bg-red-400/10 text-red-400 shrink-0">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      {note.description && <p className="text-xs text-content-faint mt-2">{note.description}</p>}
      <p className="text-[10px] text-content-faint mt-1">{note.date?.slice(0, 10)}</p>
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
  const [tab, setTab] = useState('record');
  const { errors, validate, clearError, clearAll } = useFormValidation({
    title: [required('Give this note a title')],
    date: [required('When was this recorded?')],
    audioUrl: [required('Record or upload some audio first')],
  });

  const openModal = () => {
    setForm(emptyForm);
    setTab('record');
    clearAll();
    setModalOpen(true);
  };

  const setAudio = (res, duration) => {
    setForm((f) => ({
      ...f,
      audioUrl: res.url,
      audioPublicId: res.publicId,
      duration: res.duration || duration || 0,
    }));
    clearError('audioUrl');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate(form)) return;
    createNote.mutate(form, { onSuccess: () => { setModalOpen(false); setForm(emptyForm); } });
  };

  return (
    <div className="page-container">
      {/* <PageHeader
        title="Voice Notes"
        subtitle="Little sounds of us"
        action={<Button onClick={openModal}><Plus className="w-4 h-4" /> Add voice note</Button>}
      /> */}
      <Button className='mb-6' onClick={openModal}>
        <Plus className="w-4 h-4 " /> Add voice note
      </Button>

      {isLoading ? (
        <Loader />
      ) : notes?.length === 0 ? (
        <EmptyState
          icon={Mic}
          title="No voice notes yet"
          subtitle="Record your first message."
        />
      ) : (
        <div className="grid gap-4">
          {notes?.map((note) => (
            <VoiceNoteCard key={note._id} note={note} onDelete={setDeleteId} />
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New voice note"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          {/* Record / Upload segmented tabs */}
          <div className="relative flex rounded-full bg-surface/70 dark:bg-white/5 border border-line/40 dark:border-white/10 p-1">
            {[
              { key: "record", label: "Record", icon: Mic },
              { key: "upload", label: "Upload file", icon: UploadCloud },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`relative flex-1 flex items-center justify-center px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  tab === key ? "text-white" : "text-content-muted"
                }`}
              >
                {tab === key && (
                  <motion.span
                    layoutId="voice-tab-thumb"
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-accent to-accent-2"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Icon className="w-4 h-4" /> {label}
                </span>
              </button>
            ))}
          </div>

          <FormField error={errors.audioUrl}>
            <div>
              {form.audioUrl ? (
                <div className="rounded-2xl border-2 border-dashed border-green-400/50 p-4 flex flex-col items-center gap-2">
                  <span className="flex items-center gap-2 text-sm text-green-500 font-medium">
                    <CheckCircle2 className="w-4 h-4" /> Audio ready
                    {form.duration ? (
                      <span className="text-content-faint">
                        ({formatDuration(form.duration)})
                      </span>
                    ) : null}
                  </span>
                  <audio controls src={form.audioUrl} className="w-full" />
                  <button
                    type="button"
                    className="text-xs text-content-muted underline underline-offset-2"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        audioUrl: "",
                        audioPublicId: "",
                        duration: 0,
                      }))
                    }
                  >
                    Start over
                  </button>
                </div>
              ) : tab === "record" ? (
                <VoiceRecorder onUploaded={setAudio} />
              ) : (
                <FileUploader
                  label="Upload audio file"
                  accept="audio/*"
                  onUploaded={(res) => setAudio(res, res.duration)}
                />
              )}
            </div>
          </FormField>

          <FormField error={errors.title}>
            <input
              placeholder="Title"
              className="input-field"
              value={form.title}
              onChange={(e) => {
                setForm((f) => ({ ...f, title: e.target.value }));
                clearError("title");
              }}
            />
          </FormField>
          <textarea
            placeholder="Description"
            rows={2}
            className="input-field"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <FormField error={errors.date}>
            <input
              type="date"
              className="input-field"
              value={form.date}
              onChange={(e) => {
                setForm((f) => ({ ...f, date: e.target.value }));
                clearError("date");
              }}
            />
          </FormField>
          <Button type="submit" disabled={createNote.isPending} className="w-full !py-3">
            {createNote.isPending ? "Saving..." : "Save voice note"}
          </Button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteNote.mutate(deleteId)}
        description="This voice note will be deleted forever."
      />
    </div>
  );
};

export default VoiceNotes;
