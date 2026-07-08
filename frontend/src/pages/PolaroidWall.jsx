import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Pin, Trash2, Pencil, Image as ImageIcon, Maximize2 } from "lucide-react";
import {
  usePolaroids,
  useCreatePolaroid,
  useUpdatePolaroid,
  useDeletePolaroid,
  useTogglePinPolaroid,
  useReorderPolaroids,
} from "../hooks/usePolaroids.js";
import PageHeader from "../components/common/PageHeader.jsx";
import Loader from "../components/common/Loader.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import Modal from "../components/common/Modal.jsx";
import ConfirmDialog from "../components/common/ConfirmDialog.jsx";
import FileUploader from "../components/common/FileUploader.jsx";
import Button from "../components/common/Button.jsx";
import FormField from "../components/common/FormField.jsx";
import MediaLightbox from "../components/common/MediaLightbox.jsx";
import { useFormValidation, required } from "../hooks/useFormValidation.js";

const emptyForm = {
  title: "",
  description: "",
  imageUrl: "",
  date: "",
  backStory: "",
  location: "",
  mood: "",
};

// Polaroid paper stays white in both themes — that's the point of a polaroid.
const PolaroidCard = ({
  polaroid,
  index,
  onEdit,
  onDelete,
  onPin,
  onZoom,
  onDragStart,
  onDragOver,
  onDrop,
}) => {
  const [flipped, setFlipped] = useState(false);

  return (
    <motion.div
      draggable
      onDragStart={(e) => onDragStart(e, index)}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOver(index);
      }}
      onDrop={(e) => onDrop(e, index)}
      initial={{ opacity: 0, y: 20, rotate: (index % 3) - 1 }}
      animate={{ opacity: 1, y: 0 }}
      className="[perspective:1200px] cursor-grab active:cursor-grabbing group"
    >
      <motion.div
        onClick={() => setFlipped((v) => !v)}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformStyle: "preserve-3d" }}
        className="relative w-full aspect-[4/5]"
      >
        {/* FRONT */}
        <div
          style={{ backfaceVisibility: "hidden" }}
          className="absolute inset-0 bg-white p-3 pb-8 rounded-sm shadow-soft rotate-0"
        >
          <div className="relative w-full h-[75%] bg-pastel-pink/10 overflow-hidden">
            {polaroid.imageUrl && (
              <img
                src={polaroid.imageUrl}
                alt={polaroid.title}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            )}
            {polaroid.imageUrl && !flipped && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onZoom(polaroid);
                }}
                aria-label={`View ${polaroid.title} full size`}
                className="absolute top-1.5 left-1.5 p-1.5 rounded-full bg-black/35 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-black/55 transition"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <p className="font-display text-sm mt-2 text-ink truncate">{polaroid.title}</p>
          <p className="text-[10px] text-ink/50">{polaroid.date?.slice(0, 10)}</p>
          {polaroid.isPinned && (
            <Pin className="w-4 h-4 absolute top-2 right-2 text-accent fill-accent" />
          )}
        </div>

        {/* BACK */}
        <div
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
          className="absolute inset-0 bg-lavender/60 dark:bg-surface-2 p-4 rounded-sm shadow-soft flex flex-col justify-between"
        >
          <div>
            <p className="font-display text-sm mb-1">{polaroid.title}</p>
            <p className="text-xs leading-relaxed line-clamp-5">
              {polaroid.backStory || polaroid.description}
            </p>
          </div>
          <div className="text-[10px] space-y-0.5 opacity-70">
            {polaroid.location && <p>📍 {polaroid.location}</p>}
            {polaroid.mood && <p>🌙 {polaroid.mood}</p>}
          </div>
        </div>
      </motion.div>

      <div className="flex justify-center gap-2 mt-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onZoom(polaroid);
          }}
          aria-label="View full size"
          className="p-1.5 rounded-full hover:bg-accent/15"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onEdit(polaroid);
          }}
          aria-label="Edit polaroid"
          className="p-1.5 rounded-full hover:bg-accent/15"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPin(polaroid._id);
          }}
          aria-label="Pin polaroid"
          className="p-1.5 rounded-full hover:bg-accent/15"
        >
          <Pin className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(polaroid._id);
          }}
          aria-label="Delete polaroid"
          className="p-1.5 rounded-full hover:bg-red-400/10 text-red-400"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
};

const PolaroidWall = () => {
  const { data: polaroids, isLoading } = usePolaroids();
  const createPolaroid = useCreatePolaroid();
  const updatePolaroid = useUpdatePolaroid();
  const deletePolaroid = useDeletePolaroid();
  const togglePin = useTogglePinPolaroid();
  const reorder = useReorderPolaroids();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);
  const [dragIndex, setDragIndex] = useState(null);
  const [zoomed, setZoomed] = useState(null);
  const { errors, validate, clearError, clearAll } = useFormValidation({
    title: [required("Give this polaroid a title")],
    date: [required("When was this taken?")],
    imageUrl: [(v, all) => (!all.editingId && !v ? "Upload a photo first" : null)],
  });

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    clearAll();
    setModalOpen(true);
  };
  const openEdit = (p) => {
    setForm({ ...emptyForm, ...p, date: p.date?.slice(0, 10) });
    setEditingId(p._id);
    clearAll();
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate({ ...form, editingId })) return;
    if (editingId) {
      updatePolaroid.mutate(
        { id: editingId, ...form },
        { onSuccess: () => setModalOpen(false) },
      );
    } else {
      createPolaroid.mutate(form, { onSuccess: () => setModalOpen(false) });
    }
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === dropIndex) return;
    const items = [...polaroids];
    const [moved] = items.splice(dragIndex, 1);
    items.splice(dropIndex, 0, moved);
    reorder.mutate(items.map((p, idx) => ({ id: p._id, order: idx })));
    setDragIndex(null);
  };

  return (
    <div className="page-container">
      {/* <PageHeader
        title="Polaroid Wall"
        subtitle="Flip a polaroid to read the story behind it"
        action={<Button onClick={openCreate}><Plus className="w-4 h-4" /> Add polaroid</Button>}
      /> */}
      <Button className="mb-6" onClick={openCreate}>
        <Plus className="w-4 h-4" /> Add polaroid
      </Button>

      {isLoading ? (
        <Loader />
      ) : polaroids?.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="The wall is empty"
          subtitle="Pin your first polaroid to get started."
        />
      ) : (
        <div className="grid grid-cols-2 gap-5">
          {polaroids?.map((p, index) => (
            <PolaroidCard
              key={p._id}
              polaroid={p}
              index={index}
              onEdit={openEdit}
              onDelete={setDeleteId}
              onPin={(id) => togglePin.mutate(id)}
              onZoom={setZoomed}
              onDragStart={(e, i) => setDragIndex(i)}
              onDragOver={() => {}}
              onDrop={handleDrop}
            />
          ))}
        </div>
      )}

      <MediaLightbox
        items={
          zoomed ? [{ type: "image", src: zoomed.imageUrl, caption: zoomed.title }] : []
        }
        index={zoomed ? 0 : null}
        onClose={() => setZoomed(null)}
        onIndexChange={() => {}}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit polaroid" : "New polaroid"}
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <FormField error={errors.imageUrl}>
            <div>
              <FileUploader
                label="Upload photo"
                accept="image/*"
                onUploaded={(res) => {
                  setForm((f) => ({
                    ...f,
                    imageUrl: res.url,
                    imagePublicId: res.publicId,
                  }));
                  clearError("imageUrl");
                }}
              />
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
            placeholder="Short description (front)"
            rows={2}
            className="input-field"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <textarea
            placeholder="The story behind it (back)"
            rows={3}
            className="input-field"
            value={form.backStory}
            onChange={(e) => setForm((f) => ({ ...f, backStory: e.target.value }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              placeholder="Location"
              className="input-field"
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
            />
            <input
              placeholder="Mood"
              className="input-field"
              value={form.mood}
              onChange={(e) => setForm((f) => ({ ...f, mood: e.target.value }))}
            />
          </div>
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
          <Button
            type="submit"
            disabled={createPolaroid.isPending || updatePolaroid.isPending}
            className="w-full !py-3"
          >
            {editingId ? "Save changes" : "Pin to wall"}
          </Button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deletePolaroid.mutate(deleteId)}
        description="This polaroid will be removed from the wall forever."
      />
    </div>
  );
};

export default PolaroidWall;
