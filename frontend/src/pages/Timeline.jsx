import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, Pencil, MapPin, Calendar } from "lucide-react";
import { format } from "date-fns";
import {
  useTimeline,
  useCreateTimelineEvent,
  useUpdateTimelineEvent,
  useDeleteTimelineEvent,
} from "../hooks/useTimeline.js";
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
  date: "",
  images: [],
  videos: [],
  location: { name: "" },
};

const Timeline = () => {
  const { data: events, isLoading } = useTimeline();
  const createEvent = useCreateTimelineEvent();
  const updateEvent = useUpdateTimelineEvent();
  const deleteEvent = useDeleteTimelineEvent();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);
  const [lightbox, setLightbox] = useState(null); // { items, index }
  const { errors, validate, clearError, clearAll } = useFormValidation({
    title: [required("Give this milestone a title")],
    date: [required("When did this happen?")],
  });

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    clearAll();
    setModalOpen(true);
  };
  const openEdit = (event) => {
    setForm({ ...emptyForm, ...event, date: event.date?.slice(0, 10) });
    setEditingId(event._id);
    clearAll();
    setModalOpen(true);
  };

  const openLightbox = (event, index) => {
    setLightbox({
      items: event.images.map((img) => ({
        type: "image",
        src: img.url,
        caption: event.title,
      })),
      index,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate(form)) return;
    const payload = { ...form };
    if (editingId) {
      updateEvent.mutate(
        { id: editingId, ...payload },
        { onSuccess: () => setModalOpen(false) },
      );
    } else {
      createEvent.mutate(payload, { onSuccess: () => setModalOpen(false) });
    }
  };

  return (
    <div className="page-container">
      {/* <PageHeader
        title="Our Timeline"
        subtitle="Every milestone, from the very first hello"
        action={<Button onClick={openCreate}><Plus className="w-4 h-4" /> Add milestone</Button>}
      /> */}
      <Button className="" onClick={openCreate}>
        <Plus className="w-4 h-4 " /> Add milestone
      </Button>

      {isLoading ? (
        <Loader />
      ) : events?.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No milestones yet"
          subtitle="Add your first memory to start the timeline."
        />
      ) : (
        <div className="relative pl-8 space-y-8">
          {/* constellation spine */}
          <span
            aria-hidden
            className="absolute left-[9px] top-2 bottom-2 w-px bg-gradient-to-b from-accent/70 via-accent-2/40 to-transparent"
          />
          {events?.map((event, i) => (
            <motion.div
              key={event._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="relative"
            >
              {/* star node */}
              <span className="absolute -left-8 top-2 flex items-center justify-center w-5 h-5">
                <span className="absolute w-5 h-5 rounded-full bg-accent/20 animate-twinkle" />
                <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-accent to-accent-2 shadow-glow-accent" />
              </span>
              <div className="card-cosmic p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-content-faint">
                      {format(new Date(event.date), "MMMM d, yyyy")}
                    </p>
                    <h3 className="font-display text-xl mt-1">{event.title}</h3>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => openEdit(event)}
                      aria-label="Edit milestone"
                      className="p-2 rounded-full hover:bg-accent/15"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteId(event._id)}
                      aria-label="Delete milestone"
                      className="p-2 rounded-full hover:bg-red-400/10 text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {event.description && (
                  <p className="text-sm mt-2 text-content-muted">{event.description}</p>
                )}
                {event.location?.name && (
                  <p className="text-xs mt-2 flex items-center gap-1 text-content-faint">
                    <MapPin className="w-3.5 h-3.5" /> {event.location.name}
                  </p>
                )}
                {event.images?.length > 0 && (
                  <div className="flex gap-2 mt-3 overflow-x-auto">
                    {event.images.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => openLightbox(event, idx)}
                        aria-label={`View photo ${idx + 1} of ${event.title}`}
                        className="shrink-0 rounded-xl overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <img
                          src={img.url}
                          alt=""
                          loading="lazy"
                          className="w-24 h-24 object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <MediaLightbox
        items={lightbox?.items || []}
        index={lightbox ? lightbox.index : null}
        onClose={() => setLightbox(null)}
        onIndexChange={(index) => setLightbox((l) => ({ ...l, index }))}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit milestone" : "New milestone"}
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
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
            rows={3}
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
          <input
            placeholder="Location (optional)"
            className="input-field"
            value={form.location?.name || ""}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                location: { ...f.location, name: e.target.value },
              }))
            }
          />
          <FileUploader
            label="Add a photo (optional)"
            accept="image/*"
            onUploaded={(res) =>
              setForm((f) => ({
                ...f,
                images: [...(f.images || []), { url: res.url, publicId: res.publicId }],
              }))
            }
          />
          <Button
            type="submit"
            disabled={createEvent.isPending || updateEvent.isPending}
            className="w-full !py-3"
          >
            {editingId ? "Save changes" : "Add to timeline"}
          </Button>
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
