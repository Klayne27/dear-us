import { useEffect, useMemo, useRef, useState } from "react";
import { motion, Reorder, useDragControls } from "framer-motion";
import {
  Plus,
  Heart,
  Search,
  Trash2,
  Image as ImageIcon,
  Video,
  Mic,
  Play,
  ArrowUpDown,
  GripVertical,
  Check,
  Music,
  Pencil,
  X,
  RefreshCw,
} from "lucide-react";
import {
  useMemories,
  useCreateMemory,
  useUpdateMemory,
  useDeleteMemory,
  useToggleFavoriteMemory,
  useReorderMemories,
} from "../hooks/useMemories.js";
import PageHeader from "../components/common/PageHeader.jsx";
import Loader from "../components/common/Loader.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import BottomSheet from "../components/common/BottomSheet.jsx";
import ConfirmDialog from "../components/common/ConfirmDialog.jsx";
import FileUploader from "../components/common/FileUploader.jsx";
import Button from "../components/common/Button.jsx";
import Select from "../components/common/Select.jsx";
import FormField from "../components/common/FormField.jsx";
import MediaLightbox from "../components/common/MediaLightbox.jsx";
import InfiniteSentinel from "../components/common/InfiniteSentinel.jsx";
import DatePicker from "../components/common/DatePicker.jsx";
import Modal from "../components/common/Modal.jsx";
import MemorySlideshow from "../components/memories/MemorySlideshow.jsx";
import { useFormValidation, required } from "../hooks/useFormValidation.js";
import { useUpload } from "../hooks/useUpload.js";
import { useDebouncedValue } from "../hooks/useDebounce.js";
import { useSongs } from "../hooks/useSongs.js";
import { getYouTubeId } from "../utils/youtube.js";
import { videoPoster, imgThumb, imgCard, imgFull } from "../utils/cloudinary.js";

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
  // { value: "voice", label: "Voice", icon: Mic },
];

const TYPE_FORM_OPTIONS = [
  { value: "photo", label: "Photo", icon: ImageIcon },
  { value: "video", label: "Video", icon: Video },
  // { value: "voice", label: "Voice recording", icon: Mic },
];

const MemoryThumb = ({ memory }) => {
  if (memory.type === "photo") {
    return <img src={imgThumb(memory.mediaUrl, 240)} alt="" className="w-full h-full object-cover" />;
  }
  if (memory.type === "video") {
    return (
      <div className="relative w-full h-full">
        <img src={videoPoster(memory.mediaUrl)} alt="" className="w-full h-full object-cover" />
        <span className="absolute inset-0 grid place-items-center bg-black/20">
          <Play className="w-4 h-4 text-white fill-white" />
        </span>
      </div>
    );
  }
  return <Mic className="w-5 h-5 text-accent" />;
};

// Drag-to-sort row shown in reorder mode. Only the grip starts a drag, so the
// page still scrolls when you swipe the row body.
const MemoryReorderRow = ({ memory, onDragEnd }) => {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={memory}
      as="div"
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDragEnd}
      whileDrag={{ scale: 1.02, zIndex: 10, boxShadow: "0 12px 30px rgba(0,0,0,0.18)" }}
      className="card-soft p-2 flex items-center gap-3 select-none"
    >
      <span
        onPointerDown={(e) => controls.start(e)}
        className="cursor-grab active:cursor-grabbing touch-none text-content-faint shrink-0 p-1"
        aria-label="Drag to reorder"
      >
        <GripVertical className="w-5 h-5" />
      </span>
      <div className="w-12 h-12 rounded-lg overflow-hidden bg-accent/5 grid place-items-center shrink-0">
        <MemoryThumb memory={memory} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium truncate">{memory.title}</p>
        <p className="text-xs text-content-faint">{memory.date?.slice(0, 10)}</p>
      </div>
    </Reorder.Item>
  );
};

// `embedded` drops the page padding so the Us page can host this under its tabs.
const Memories = ({ embedded = false }) => {
  const [filters, setFilters] = useState({ type: "", favorite: false, search: "" });
  const debouncedSearch = useDebouncedValue(filters.search, 300);
  const queryFilters = useMemo(
    () => ({ ...filters, search: debouncedSearch }),
    [filters.type, filters.favorite, debouncedSearch], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const memoriesQuery = useMemories(queryFilters);
  const createMemory = useCreateMemory();
  const updateMemory = useUpdateMemory();
  const deleteMemory = useDeleteMemory();
  const toggleFavorite = useToggleFavoriteMemory();
  const reorderMemories = useReorderMemories();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [reordering, setReordering] = useState(false);
  const [slideshow, setSlideshow] = useState(null); // null | 'prompt' | 'plain' | 'music'
  const [order, setOrder] = useState([]);
  const orderRef = useRef([]);
  orderRef.current = order;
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

  // Slideshow: photos full-size, videos as their poster frame; scored (if the
  // user opts in) by a random playable song from the couple's playlist.
  const { data: songs } = useSongs();
  const playableSongs = useMemo(
    () => (songs || []).filter((s) => getYouTubeId(s.youtubeLink)),
    [songs],
  );
  const slides = useMemo(
    () =>
      visualItems.map((m) => ({
        src: m.type === "video" ? videoPoster(m.mediaUrl) : imgFull(m.mediaUrl),
        caption: m.title,
      })),
    [visualItems],
  );
  const openSlideshow = () =>
    setSlideshow(playableSongs.length > 0 ? "prompt" : "plain");

  // In reorder mode, pull in every page so the sort covers the whole list.
  useEffect(() => {
    if (reordering && memoriesQuery.hasNextPage && !memoriesQuery.isFetchingNextPage) {
      memoriesQuery.fetchNextPage();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reordering, memoriesQuery.hasNextPage, memoriesQuery.isFetchingNextPage]);

  // Seed the sortable list once everything is loaded (keep it stable after that).
  useEffect(() => {
    if (reordering && !memoriesQuery.hasNextPage) {
      setOrder((prev) => (prev.length ? prev : items));
    }
  }, [reordering, memoriesQuery.hasNextPage, items]);

  const toggleReorder = () => {
    if (reordering) {
      setReordering(false);
      setOrder([]);
    } else {
      // reorder the full list, so drop any active filters
      setFilters({ type: "", favorite: false, search: "" });
      setOrder([]);
      setReordering(true);
    }
  };

  const commitOrder = () =>
    reorderMemories.mutate(orderRef.current.map((m, i) => ({ id: m._id, order: i })));

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    clearAll();
    setModalOpen(true);
  };

  const openEdit = (memory) => {
    setForm({
      title: memory.title || "",
      description: memory.description || "",
      type: memory.type,
      mediaUrl: memory.mediaUrl || "",
      mediaPublicId: memory.mediaPublicId || "",
      tags: (memory.tags || []).join(", "),
      date: memory.date?.slice(0, 10) || "",
    });
    setEditingId(memory._id);
    clearAll();
    setModalOpen(true);
  };

  // Media accept string per selected type — shared by the uploader and the
  // press-to-replace picker.
  const mediaAccept =
    form.type === "photo" ? "image/*" : form.type === "video" ? "video/*" : "audio/*";

  // Press-to-replace: pick a file and upload it straight away, swapping the
  // form's media. The previously-referenced Cloudinary asset is destroyed
  // server-side on "Save changes" (updateMemory compares publicIds).
  const replaceInputRef = useRef(null);
  const replaceUpload = useUpload();
  const pickReplacement = () => replaceInputRef.current?.click();
  const handleReplacePick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-picking the same file
    if (!file) return;
    try {
      const res = await replaceUpload.mutateAsync(file);
      setForm((f) => ({ ...f, mediaUrl: res.url, mediaPublicId: res.publicId }));
      clearError("mediaUrl");
    } catch {
      /* error toast handled inside useUpload */
    }
  };
  const removeMedia = () =>
    setForm((f) => ({ ...f, mediaUrl: "", mediaPublicId: "" }));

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
    const done = () => {
      setModalOpen(false);
      setForm(emptyForm);
      setEditingId(null);
      clearAll();
    };
    if (editingId) {
      updateMemory.mutate({ id: editingId, ...payload }, { onSuccess: done });
    } else {
      createMemory.mutate(payload, { onSuccess: done });
    }
  };

  return (
    <div className={embedded ? "" : "page-container"}>
      <div className="flex items-center gap-2 mb-6">
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" /> Add memory
        </Button>
        {!reordering && visualItems.length > 0 && (
          <button
            onClick={openSlideshow}
            aria-label="Play slideshow"
            title="Slideshow"
            className="btn-secondary !px-3"
          >
            <Play className="w-4 h-4" />
          </button>
        )}
        {items.length > 1 && (
          <button
            onClick={toggleReorder}
            className={`btn-secondary !px-3 ml-auto ${reordering ? "!bg-accent !text-ink" : ""}`}
          >
            {reordering ? (
              <>
                <Check className="w-4 h-4" /> Done
              </>
            ) : (
              <>
                <ArrowUpDown className="w-4 h-4" />
              </>
            )}
          </button>
        )}
      </div>

      {!reordering && (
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
          {/* <button
            onClick={() => setFilters((f) => ({ ...f, favorite: !f.favorite }))}
            className={`btn-secondary ${filters.favorite ? "!bg-accent !text-ink" : ""}`}
          >
            <Heart className="w-4 h-4" /> Favorites
          </button> */}
        </div>
      )}

      {memoriesQuery.isLoading ? (
        <Loader />
      ) : items.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="No memories yet"
          subtitle="Start collecting the little moments."
        />
      ) : reordering ? (
        memoriesQuery.hasNextPage ? (
          <Loader label="Loading all memories..." />
        ) : (
          <>
            <p className="text-xs text-content-faint mb-3">
              Drag the handle to reorder.
            </p>
            <Reorder.Group
              axis="y"
              as="div"
              values={order}
              onReorder={setOrder}
              className="space-y-2"
            >
              {order.map((memory) => (
                <MemoryReorderRow key={memory._id} memory={memory} onDragEnd={commitOrder} />
              ))}
            </Reorder.Group>
          </>
        )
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
                className="card-soft overflow-hidden group relative transition-shadow duration-200 hover:shadow-lift"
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
                      src={imgCard(memory.mediaUrl, 600)}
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
                    <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-4 bg-pastel-blue/50">
                      <Mic className="w-8 h-8 text-content" />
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
                  {memory.description && (
                    <p className="text-xs text-content-muted line-clamp-2 mt-1">
                      {memory.description}
                    </p>
                  )}
                  {memory.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {memory.tags.map((tag) => (
                        <span key={tag} className="badge">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                {/* Touch devices (no hover) always show the actions; mouse devices keep the hover reveal. */}
                <div className="absolute top-2 right-2 flex gap-1 [@media(hover:hover)]:opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition">
                  {/* <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite.mutate(memory._id);
                    }}
                    aria-label="Toggle favorite"
                    className="p-1.5 rounded-full bg-surface-2 border-2 border-line transition-all duration-200 ease-out-soft hover:scale-110 active:scale-90"
                  >
                    <Heart
                      className={`w-4 h-4 ${memory.isFavorite ? "fill-accent text-accent" : ""}`}
                    />
                  </button> */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openEdit(memory);
                    }}
                    aria-label="Edit memory"
                    className="p-1.5 rounded-full bg-surface-2 border-2 border-line transition-all duration-200 ease-out-soft hover:scale-110 active:scale-90"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteId(memory._id);
                    }}
                    aria-label="Delete memory"
                    className="p-1.5 rounded-full bg-surface-2 border-2 border-line text-danger transition-all duration-200 ease-out-soft hover:bg-danger/30 hover:scale-110 active:scale-90"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {!reordering && !memoriesQuery.isLoading && (
        <InfiniteSentinel query={memoriesQuery} className="mt-2" />
      )}

      <MediaLightbox
        items={lightboxItems}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onIndexChange={setLightboxIndex}
      />

      {/* Soundtrack prompt before the slideshow starts */}
      <Modal
        isOpen={slideshow === "prompt"}
        onClose={() => setSlideshow(null)}
        maxWidth="max-w-sm"
      >
        <div className="text-center pb-2">
          <div className="mx-auto mb-4 w-14 h-14 rounded-full bg-accent-2 border-2 border-line flex items-center justify-center">
            <Music className="w-6 h-6 text-ink" />
          </div>
          <h2 className="font-display font-bold text-xl mb-2">Add a soundtrack?</h2>
          <p className="text-sm text-content-muted mb-6">
            Play a random song from your playlist while the memories roll.
          </p>
          <div className="flex gap-3 justify-center">
            <button className="btn-secondary" onClick={() => setSlideshow("plain")}>
              Just photos
            </button>
            <button className="btn-primary" onClick={() => setSlideshow("music")}>
              <Music className="w-4 h-4" /> With music
            </button>
          </div>
        </div>
      </Modal>

      <MemorySlideshow
        isOpen={slideshow === "plain" || slideshow === "music"}
        onClose={() => setSlideshow(null)}
        items={slides}
        withMusic={slideshow === "music"}
        songs={playableSongs}
      />

      <BottomSheet
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit memory" : "New memory"}
      >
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
            {form.mediaUrl ? (
              <div className="relative">
                {/* Press the media itself to swap it for a new file. */}
                <button
                  type="button"
                  onClick={pickReplacement}
                  disabled={replaceUpload.isPending}
                  aria-label="Replace media"
                  className="group relative block w-full overflow-hidden rounded-2xl border-2 border-line/50 bg-content/5
                    outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-wait"
                >
                  {form.type === "photo" ? (
                    <img src={imgCard(form.mediaUrl, 600)} alt="" className="w-full max-h-72 object-cover" />
                  ) : form.type === "video" ? (
                    <img src={videoPoster(form.mediaUrl)} alt="" className="w-full max-h-72 object-cover" />
                  ) : (
                    <div className="flex items-center justify-center gap-2 py-10 text-content">
                      <Mic className="w-6 h-6" /> <span className="text-sm">Audio attached</span>
                    </div>
                  )}
                  <span
                    className={`absolute inset-0 grid place-items-center transition ${
                      replaceUpload.isPending ? "bg-black/50" : "bg-black/0 group-hover:bg-black/35"
                    }`}
                  >
                    <span
                      className={`flex items-center gap-1.5 text-white text-sm font-semibold transition ${
                        replaceUpload.isPending ? "" : "opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      <RefreshCw className={`w-4 h-4 ${replaceUpload.isPending ? "animate-spin" : ""}`} />
                      {replaceUpload.isPending ? `${replaceUpload.progress}%` : "Replace"}
                    </span>
                  </span>
                </button>
                {/* Delete the current media (reveals the uploader again). */}
                <button
                  type="button"
                  onClick={removeMedia}
                  disabled={replaceUpload.isPending}
                  aria-label="Remove media"
                  className="absolute -top-2.5 -right-2.5 w-8 h-8 grid place-items-center rounded-full
                    bg-danger text-white border-2 border-line shadow-soft
                    transition-all duration-150 ease-out-soft hover:scale-110 active:scale-90
                    disabled:opacity-40 disabled:pointer-events-none"
                >
                  <X className="w-4 h-4" />
                </button>
                <input
                  ref={replaceInputRef}
                  type="file"
                  accept={mediaAccept}
                  className="hidden"
                  onChange={handleReplacePick}
                />
              </div>
            ) : (
              <div>
                <FileUploader
                  key={form.type}
                  label="Upload media"
                  accept={mediaAccept}
                  onUploaded={(res) => {
                    setForm((f) => ({ ...f, mediaUrl: res.url, mediaPublicId: res.publicId }));
                    clearError("mediaUrl");
                  }}
                />
              </div>
            )}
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
            <DatePicker
              placeholder="When did this happen?"
              value={form.date}
              onChange={(date) => {
                setForm((f) => ({ ...f, date }));
                clearError("date");
              }}
            />
          </FormField>
          <Button
            type="submit"
            disabled={createMemory.isPending || updateMemory.isPending}
            className="w-full !py-3"
          >
            {createMemory.isPending || updateMemory.isPending
              ? "Saving..."
              : editingId
                ? "Save changes"
                : "Save memory"}
          </Button>
        </form>
      </BottomSheet>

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
