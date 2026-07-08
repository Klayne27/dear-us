import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Music, ExternalLink } from 'lucide-react';
import { useSongs, useCreateSong, useDeleteSong } from '../hooks/useSongs.js';
import PageHeader from '../components/common/PageHeader.jsx';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Modal from '../components/common/Modal.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import Button from '../components/common/Button.jsx';
import FormField from '../components/common/FormField.jsx';
import { useFormValidation, required } from '../hooks/useFormValidation.js';

const emptyForm = { title: '', artist: '', album: '', spotifyLink: '', youtubeLink: '', memoryDescription: '' };

const Songs = () => {
  const { data: songs, isLoading } = useSongs();
  const createSong = useCreateSong();
  const deleteSong = useDeleteSong();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);
  const { errors, validate, clearError, clearAll } = useFormValidation({
    title: [required('What song is it?')],
    artist: [required('Who sings it?')],
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate(form)) return;
    createSong.mutate(form, { onSuccess: () => { setModalOpen(false); setForm(emptyForm); } });
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Our Songs"
        subtitle="The soundtrack to our love story"
        action={<Button onClick={() => { setForm(emptyForm); clearAll(); setModalOpen(true); }}><Plus className="w-4 h-4" /> Add song</Button>}
      />

      {isLoading ? (
        <Loader />
      ) : songs?.length === 0 ? (
        <EmptyState icon={Music} title="No songs yet" subtitle="Add the songs that remind you of each other." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {songs?.map((song, i) => (
            <motion.div key={song._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} whileHover={{ y: -4 }} className="card-cosmic p-5">
              <div className="flex items-start justify-between">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center shrink-0 shadow-glow-accent">
                  <Music className="w-5 h-5 text-white" />
                </div>
                <button onClick={() => setDeleteId(song._id)} aria-label="Delete song" className="p-1.5 rounded-full hover:bg-red-400/10 text-red-400"><Trash2 className="w-4 h-4" /></button>
              </div>
              <p className="font-display text-lg mt-3">{song.title}</p>
              <p className="text-sm text-content-muted">{song.artist}{song.album ? ` · ${song.album}` : ''}</p>
              {song.memoryDescription && <p className="text-xs mt-2 text-content-faint italic">"{song.memoryDescription}"</p>}
              <div className="flex gap-3 mt-3">
                {song.spotifyLink && <a href={song.spotifyLink} target="_blank" rel="noreferrer" className="text-xs flex items-center gap-1 text-green-600"><ExternalLink className="w-3 h-3" /> Spotify</a>}
                {song.youtubeLink && <a href={song.youtubeLink} target="_blank" rel="noreferrer" className="text-xs flex items-center gap-1 text-red-500"><ExternalLink className="w-3 h-3" /> YouTube</a>}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add a song">
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <FormField error={errors.title}>
            <input placeholder="Title" className="input-field" value={form.title} onChange={(e) => { setForm((f) => ({ ...f, title: e.target.value })); clearError('title'); }} />
          </FormField>
          <FormField error={errors.artist}>
            <input placeholder="Artist" className="input-field" value={form.artist} onChange={(e) => { setForm((f) => ({ ...f, artist: e.target.value })); clearError('artist'); }} />
          </FormField>
          <input placeholder="Album" className="input-field" value={form.album} onChange={(e) => setForm((f) => ({ ...f, album: e.target.value }))} />
          <input placeholder="Spotify link" className="input-field" value={form.spotifyLink} onChange={(e) => setForm((f) => ({ ...f, spotifyLink: e.target.value }))} />
          <input placeholder="YouTube link" className="input-field" value={form.youtubeLink} onChange={(e) => setForm((f) => ({ ...f, youtubeLink: e.target.value }))} />
          <textarea placeholder="Why does this song matter to you two?" rows={2} className="input-field" value={form.memoryDescription} onChange={(e) => setForm((f) => ({ ...f, memoryDescription: e.target.value }))} />
          <Button type="submit" className="w-full !py-3">Add to playlist</Button>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => deleteSong.mutate(deleteId)} description="This song will be removed from the playlist." />
    </div>
  );
};

export default Songs;
