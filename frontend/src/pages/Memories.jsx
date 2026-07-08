import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Heart,
  Search,
  Trash2,
  Image as ImageIcon,
  Video,
  Mic,
  Play,
} from "lucide-react";
import {
  useMemories,
  useCreateMemory,
  useDeleteMemory,
  useToggleFavoriteMemory,
} from "../hooks/useMemories.js";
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
import { useDebouncedValue } from "../hooks/useDebounce.js";
import { videoPoster } from "../utils/cloudinary.js";

const emptyForm = {
  title: "",
  description: "",
  type: "photo",
  mediaUrl: "",
  tags: "",
  date: "",
};

const TYPE_FILTER_OPTIONS = [
  { value: "", label: "All types" },
  { value: "photo", label: "Photos", icon: ImageIcon },
  { value: "video", label: "Videos", icon: Video },
  { value: "voice", label: "Voice", icon: Mic },
];

const TYPE_FORM_OPTIONS = [
  { value: "photo", label: "Photo", icon: ImageIcon },
  { value: "video", label: "Video", icon: Video },
  { value: "voice", label: "Voice recording", icon: Mic },
];

const Memories = () => {
  const [filters, setFilters] = useState({ type: "", favorite: false, search: "" });
  const debouncedSearch = useDebouncedValue(filters.search, 300);
  const queryFilters = useMemo(
    () => ({ ...filters, search: debouncedSearch }),
    [filters.type, filters.favorite, debouncedSearch], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const memoriesQuery = useMemories(queryFilters);
  const createMemory = useCreateMemory();
  const deleteMemory = useDeleteMemory();
  const toggleFavorite = useToggleFavoriteMemory();

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const { errors, validate, clearError, clearAll } = useFormValidation({
    title: [required("Give this memory a title")],
    date: [required("When did this happen?")],
    mediaUrl: [required("Please upload a file first")],
  });

  const items = useMemo(
    () => memoriesQuery.data?.pages.flatMap((p) => p.items) || [],
    [memoriesQuery.data],
  );

  // Lightbox covers the visual media only; voice notes play inline on their card.
  const visualItems = useMemo(() => items.filter((m) => m.type !== "voice"), [items]);
  const lightboxItems = useMemo(
    () =>
      visualItems.map((m) => ({
        type: m.type === "video" ? "video" : "image",
        src: m.mediaUrl,
        poster: m.type === "video" ? videoPoster(m.mediaUrl) : undefined,
        caption: m.title,
      })),
    [visualItems],
  );
  const lightboxIndexById = useMemo(
    () => new Map(visualItems.map((m, i) => [m._id, i])),
    [visualItems],
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate(form)) return;
    const payload = {
      ...form,
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };
    createMemory.mutate(payload, {
      onSuccess: () => {
        setModalOpen(false);
        setForm(emptyForm);
        clearAll();
      },
    });
  };

  return (
    <div className="page-container">
      {/* <PageHeader
        title="Memories"
        subtitle="Every photo, video, and voice we've collected"
        action={<Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4" /> Add memory</Button>}
      /> */}

      <Button className="mb-6" onClick={() => setModalOpen(true)}>
        <Plus className="w-4 h-4" /> Add memory
      </Button>

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-faint" />
          <input
            placeholder="Search memories..."
            className="input-field pl-9"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          />
        </div>
        <Select
          className="w-40"
          ariaLabel="Filter by type"
          value={filters.type}
          onChange={(type) => setFilters((f) => ({ ...f, type }))}
          options={TYPE_FILTER_OPTIONS}
        />
        <button
          onClick={() => setFilters((f) => ({ ...f, favorite: !f.favorite }))}
          className={`btn-secondary ${filters.favorite ? "!bg-accent !text-white !border-transparent" : ""}`}
        >
          <Heart className="w-4 h-4" /> Favorites
        </button>
      </div>

      {memoriesQuery.isLoading ? (
        <Loader />
      ) : items.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="No memories yet"
          subtitle="Start collecting the little moments."
        />
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {items.map((memory, i) => {
            const clickable = memory.type !== "voice";
            return (
              <motion.div
                key={memory._id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: (i % 12) * 0.03 }}
                whileHover={{ y: -4 }}
                className="card-soft overflow-hidden group relative"
              >
                <div
                  role={clickable ? "button" : undefined}
                  tabIndex={clickable ? 0 : undefined}
                  onClick={
                    clickable
                      ? () => setLightboxIndex(lightboxIndexById.get(memory._id))
                      : undefined
                  }
                  onKeyDown={
                    clickable
                      ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setLightboxIndex(lightboxIndexById.get(memory._id));
                          }
                        }
                      : undefined
                  }
                  className={`aspect-square bg-accent/5 flex items-center justify-center overflow-hidden ${
                    clickable
                      ? "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      : ""
                  }`}
                  aria-label={clickable ? `View ${memory.title}` : undefined}
                >
                  {memory.type === "photo" && (
                    <img
                      src={memory.mediaUrl}
                      alt={memory.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  )}
                  {memory.type === "video" && (
                    <div className="relative w-full h-full">
                      <img
                        src={videoPoster(memory.mediaUrl)}
                        alt={memory.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                      <span className="absolute inset-0 grid place-items-center bg-black/20">
                        <span className="p-3 rounded-full bg-white/25 backdrop-blur-sm">
                          <Play className="w-6 h-6 text-white fill-white" />
                        </span>
                      </span>
                    </div>
                  )}
                  {memory.type === "voice" && (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-4 bg-gradient-to-br from-accent/15 to-accent-2/15">
                      <Mic className="w-8 h-8 text-accent" />
                      <audio
                        controls
                        preload="none"
                        src={memory.mediaUrl}
                        className="w-full max-w-full"
                      />
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <p className="font-medium text-sm truncate">{memory.title}</p>
                  <p className="text-xs text-content-faint">
                    {memory.date?.slice(0, 10)}
                  </p>
                </div>
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite.mutate(memory._id);
                    }}
                    aria-label="Toggle favorite"
                    className="p-1.5 rounded-full bg-surface-2/80 backdrop-blur"
                  >
                    <Heart
                      className={`w-4 h-4 ${memory.isFavorite ? "fill-accent text-accent" : ""}`}
                    />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteId(memory._id);
                    }}
                    aria-label="Delete memory"
                    className="p-1.5 rounded-full bg-surface-2/80 backdrop-blur text-red-400"
                  >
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
          <Button
            variant="secondary"
            onClick={() => memoriesQuery.fetchNextPage()}
            disabled={memoriesQuery.isFetchingNextPage}
          >
            {memoriesQuery.isFetchingNextPage ? "Loading..." : "Load more"}
          </Button>
        </div>
      )}

      <MediaLightbox
        items={lightboxItems}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onIndexChange={setLightboxIndex}
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New memory">
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <FormField label="Type">
            <Select
              value={form.type}
              onChange={(type) =>
                setForm((f) => ({ ...f, type, mediaUrl: "", mediaPublicId: "" }))
              }
              options={TYPE_FORM_OPTIONS}
            />
          </FormField>
          <FormField error={errors.mediaUrl}>
            <div>
              <FileUploader
                key={form.type}
                label="Upload media"
                accept={
                  form.type === "photo"
                    ? "image/*"
                    : form.type === "video"
                      ? "video/*"
                      : "audio/*"
                }
                onUploaded={(res) => {
                  setForm((f) => ({
                    ...f,
                    mediaUrl: res.url,
                    mediaPublicId: res.publicId,
                  }));
                  clearError("mediaUrl");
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
            placeholder="Description"
            rows={2}
            className="input-field"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <input
            placeholder="Tags (comma separated)"
            className="input-field"
            value={form.tags}
            onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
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
          <Button
            type="submit"
            disabled={createMemory.isPending}
            className="w-full !py-3"
          >
            {createMemory.isPending ? "Saving..." : "Save memory"}
          </Button>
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
