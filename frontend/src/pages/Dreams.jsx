import { useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Trash2,
  Sparkles,
  CheckCircle2,
  Circle,
  MapPin,
  Compass,
} from "lucide-react";
import {
  useDreams,
  useCreateDream,
  useUpdateDream,
  useDeleteDream,
  useToggleCompleteDream,
} from "../hooks/useDreams.js";
import PageHeader from "../components/common/PageHeader.jsx";
import Loader from "../components/common/Loader.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import Modal from "../components/common/Modal.jsx";
import ConfirmDialog from "../components/common/ConfirmDialog.jsx";
import FileUploader from "../components/common/FileUploader.jsx";
import Button from "../components/common/Button.jsx";
import Select from "../components/common/Select.jsx";
import FormField from "../components/common/FormField.jsx";
import MediaLightbox from "../components/common/MediaLightbox.jsx";
import { useFormValidation, required } from "../hooks/useFormValidation.js";

const emptyForm = {
  title: "",
  type: "destination",
  description: "",
  progress: 0,
  images: [],
};

const TYPE_OPTIONS = [
  { value: "destination", label: "Dream destination", icon: MapPin },
  { value: "activity", label: "Dream activity", icon: Compass },
];

const Dreams = () => {
  const { data: dreams, isLoading } = useDreams();
  const createDream = useCreateDream();
  const updateDream = useUpdateDream();
  const deleteDream = useDeleteDream();
  const toggleComplete = useToggleCompleteDream();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);
  const [zoomed, setZoomed] = useState(null);
  const { errors, validate, clearError, clearAll } = useFormValidation({
    title: [required("Give this dream a name")],
  });

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    clearAll();
    setModalOpen(true);
  };
  const openEdit = (dream) => {
    setForm(dream);
    setEditingId(dream._id);
    clearAll();
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate(form)) return;
    if (editingId) {
      updateDream.mutate(
        { id: editingId, ...form },
        { onSuccess: () => setModalOpen(false) },
      );
    } else {
      createDream.mutate(form, { onSuccess: () => setModalOpen(false) });
    }
  };

  return (
    <div className="page-container">
      {/* <PageHeader
        title="Dreams"
        subtitle="Our bucket list of places and adventures"
        action={<Button onClick={openCreate}><Plus className="w-4 h-4" /> Add dream</Button>}
      /> */}

      <Button className="mb-6" onClick={openCreate}>
        <Plus className="w-4 h-4" /> Add dream
      </Button>

      {isLoading ? (
        <Loader />
      ) : dreams?.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No dreams yet"
          subtitle="What do you want to experience together?"
        />
      ) : (
        <div className="grid gap-4">
          {dreams?.map((dream, i) => (
            <motion.div
              key={dream._id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4 }}
              className={`card-cosmic p-5 relative overflow-hidden ${dream.isCompleted ? "ring-2 ring-accent/40" : ""}`}
            >
              {dream.images?.[0]?.url && (
                <button
                  type="button"
                  onClick={() => setZoomed(dream)}
                  aria-label={`View ${dream.title} photo`}
                  className="block w-full rounded-xl overflow-hidden mb-3 outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <img
                    src={dream.images[0].url}
                    alt={dream.title}
                    loading="lazy"
                    className="w-full h-32 object-cover hover:scale-105 transition-transform duration-300"
                  />
                </button>
              )}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] uppercase tracking-wide text-accent font-semibold">
                    {dream.type}
                  </span>
                  <p
                    className="font-display text-lg cursor-pointer"
                    onClick={() => openEdit(dream)}
                  >
                    {dream.title}
                  </p>
                </div>
                <button
                  onClick={() => setDeleteId(dream._id)}
                  aria-label="Delete dream"
                  className="p-1.5 rounded-full hover:bg-red-400/10 text-red-400 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {dream.description && (
                <p className="text-sm text-content-muted mt-2 line-clamp-2">
                  {dream.description}
                </p>
              )}

              <div className="mt-3">
                <div className="h-2 rounded-full bg-accent/15 overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-accent to-accent-2"
                    initial={{ width: 0 }}
                    animate={{ width: `${dream.isCompleted ? 100 : dream.progress}%` }}
                  />
                </div>
                <p className="text-[10px] text-content-faint mt-1">
                  {dream.isCompleted ? 100 : dream.progress}% there
                </p>
              </div>

              <button
                onClick={() => toggleComplete.mutate(dream._id)}
                className="mt-3 flex items-center gap-2 text-sm font-medium"
              >
                {dream.isCompleted ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                ) : (
                  <Circle className="w-5 h-5 text-content-faint" />
                )}
                {dream.isCompleted ? "Completed together" : "Mark as completed"}
              </button>
            </motion.div>
          ))}
        </div>
      )}

      <MediaLightbox
        items={
          zoomed?.images?.[0]?.url
            ? [{ type: "image", src: zoomed.images[0].url, caption: zoomed.title }]
            : []
        }
        index={zoomed ? 0 : null}
        onClose={() => setZoomed(null)}
        onIndexChange={() => {}}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit dream" : "New dream"}
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <FormField label="Type">
            <Select
              value={form.type}
              onChange={(type) => setForm((f) => ({ ...f, type }))}
              options={TYPE_OPTIONS}
            />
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
          <div>
            <label className="text-xs text-content-muted">
              Progress: {form.progress}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              className="w-full accent-[rgb(var(--accent))]"
              value={form.progress}
              onChange={(e) =>
                setForm((f) => ({ ...f, progress: Number(e.target.value) }))
              }
            />
          </div>
          <FileUploader
            label="Add inspiration photo"
            accept="image/*"
            onUploaded={(res) =>
              setForm((f) => ({
                ...f,
                images: [{ url: res.url, publicId: res.publicId }],
              }))
            }
          />
          <Button
            type="submit"
            disabled={createDream.isPending || updateDream.isPending}
            className="w-full !py-3"
          >
            {editingId ? "Save changes" : "Add dream"}
          </Button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteDream.mutate(deleteId)}
        description="This dream will be removed from the bucket list."
      />
    </div>
  );
};

export default Dreams;
