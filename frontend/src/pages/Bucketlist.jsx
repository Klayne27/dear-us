import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Heart, Trash2, Lightbulb, ListChecks, Sparkles, Hand } from "lucide-react";
import { format } from "date-fns";
import { useIdeas, useCreateIdea, useToggleLikeIdea, useDeleteIdea, useNudgeIdea } from "../hooks/useIdeas.js";
import { useAuthStore } from "../stores/authStore.js";
import { useUsers } from "../hooks/useUsers.js";
import Loader from "../components/common/Loader.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import BottomSheet from "../components/common/BottomSheet.jsx";
import ConfirmDialog from "../components/common/ConfirmDialog.jsx";
import Button from "../components/common/Button.jsx";
import FormField from "../components/common/FormField.jsx";
import { useFormValidation, required } from "../hooks/useFormValidation.js";

const likedBy = (idea, userId) => idea.likes?.some((id) => String(id) === String(userId));

const IdeaCard = ({ idea, sealed, currentUserId, users, onToggleLike, onNudge, onDelete }) => {
  const mine = (idea.createdBy?._id || idea.createdBy) === currentUserId;
  const iLiked = likedBy(idea, currentUserId);
  const heartCount = idea.likes?.length || 0;
  const [nudged, setNudged] = useState(false);
  // The partner (the other half of the couple) and whether they've hearted yet —
  // nudging only makes sense while their heart is still missing and it's unsealed.
  const partner = users?.find((u) => String(u._id) !== String(currentUserId));
  const canNudge = !sealed && !!partner && !likedBy(idea, partner._id);
  const doNudge = () => {
    onNudge(idea._id);
    setNudged(true);
    setTimeout(() => setNudged(false), 5000);
  };
  const likedNames = (idea.likes || [])
    .map((id) => {
      const u = users?.find((usr) => String(usr._id) === String(id));
      if (!u) return null;
      return u._id === currentUserId ? "You" : u.name;
    })
    .filter(Boolean);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="card-cosmic p-4 flex items-start gap-3"
    >
      <span
        className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 border-2 border-line/70 ${
          sealed ? "bg-accent-2 text-ink" : "bg-pastel-blue text-ink"
        }`}
      >
        {sealed ? <Sparkles className="w-5 h-5" /> : <Lightbulb className="w-5 h-5" />}
      </span>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="font-bold leading-snug">{idea.title}</p>
          {sealed && <span className="badge shrink-0">Sealed ✓</span>}
        </div>
        {idea.note && <p className="text-sm text-content-muted mt-0.5">{idea.note}</p>}
        <p className="text-[11px] text-content-faint mt-1.5">
          pitched by {mine ? "you" : idea.createdBy?.name || "your partner"}
          {idea.createdAt ? ` · ${format(new Date(idea.createdAt), "MMM d, yyyy")}` : ""}
        </p>
        {likedNames.length > 0 && (
          <p className="text-[11px] text-content-faint mt-0.5">
            ♥ {likedNames.join(" & ")}
          </p>
        )}
        {canNudge && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={doNudge}
            disabled={nudged}
            className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border-2 border-line bg-butter text-ink text-[11px] font-bold transition-all duration-150 ease-out-soft hover:-translate-y-0.5 hover:shadow-soft disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none"
          >
            <Hand className="w-3.5 h-3.5" />
            {nudged ? "Nudged ✓" : `Nudge ${partner?.name || "them"}`}
          </motion.button>
        )}
      </div>

      <div className="flex flex-col items-end gap-1.5 shrink-0">
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => onToggleLike(idea._id)}
          aria-label={iLiked ? "Remove your heart" : "Heart this idea"}
          aria-pressed={iLiked}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border-2 border-line text-xs font-bold transition-all duration-150 ease-out-soft hover:-translate-y-0.5 hover:shadow-soft ${
            iLiked ? "bg-accent text-ink" : "bg-surface-2 text-content"
          }`}
        >
          <Heart className={`w-4 h-4 ${iLiked ? "fill-ink" : ""}`} />
          {heartCount}/2
        </motion.button>
        {mine && (
          <button
            onClick={() => onDelete(idea._id)}
            aria-label={`Delete ${idea.title}`}
            className="icon-btn-danger p-1.5"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
};

const emptyForm = { title: "", note: "" };

const Bucketlist = () => {
  const { data: ideas, isLoading } = useIdeas();
  const { data: users } = useUsers();
  const currentUserId = useAuthStore((s) => s.user?._id);
  const createIdea = useCreateIdea();
  const toggleLike = useToggleLikeIdea(currentUserId);
  const deleteIdea = useDeleteIdea();
  const nudgeIdea = useNudgeIdea();

  const [tab, setTab] = useState("ideas");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);
  const { errors, validate, clearError, clearAll } = useFormValidation({
    title: [required("What's the idea?")],
  });

  const { pending, sealed } = useMemo(() => {
    const list = ideas || [];
    return {
      pending: list.filter((i) => (i.likes?.length || 0) < 2),
      sealed: list.filter((i) => (i.likes?.length || 0) >= 2),
    };
  }, [ideas]);

  const openCreate = () => {
    setForm(emptyForm);
    clearAll();
    setFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate(form)) return;
    createIdea.mutate(form, {
      onSuccess: () => {
        setFormOpen(false);
        setForm(emptyForm);
      },
    });
  };

  const shown = tab === "ideas" ? pending : sealed;

  return (
    <div className="page-container">
      <div className="seg mb-6">
        {[
          { key: "ideas", label: "Ideas", icon: Lightbulb },
          { key: "bucketlist", label: "Bucketlist", icon: ListChecks },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`seg-btn ${tab === key ? "seg-btn-active" : ""}`}
          >
            {tab === key && (
              <motion.span
                layoutId="bucketlist-tab-thumb"
                className="seg-thumb"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              <Icon className="w-4 h-4" /> {label}
            </span>
          </button>
        ))}
      </div>

      {/* {tab === "ideas" && (
        <p className="text-xs text-content-muted mb-4 px-1">
          Pitch something you'd love to do together. When you both heart an idea, it's
          sealed into the bucketlist.
        </p>
      )} */}

      {isLoading ? (
        <Loader label="Gathering your ideas..." />
      ) : shown.length === 0 ? (
        tab === "ideas" ? (
          <EmptyState
            icon={Lightbulb}
            title="No ideas yet"
            subtitle="Pitch the first adventure!"
          />
        ) : (
          <EmptyState
            icon={ListChecks}
            title="Nothing sealed yet"
            subtitle="Heart each other's ideas, when you both do, they land here."
          />
        )
      ) : (
        // Keyed wrapper + mode="wait": the two tabs' lists never share an
        // AnimatePresence, so switching tabs cross-fades the whole block instead
        // of layout-animating one item set into the other (the old "slide up
        // from the middle" jump). The inner presence still animates add/remove
        // within a tab.
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="space-y-3"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((idea) => (
                <IdeaCard
                  key={idea._id}
                  idea={idea}
                  sealed={tab === "bucketlist"}
                  currentUserId={currentUserId}
                  users={users}
                  onToggleLike={(id) => toggleLike.mutate(id)}
                  onNudge={(id) => nudgeIdea.mutate(id)}
                  onDelete={setDeleteId}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </AnimatePresence>
      )}

      <Button onClick={openCreate} className="w-full !py-3.5 mt-6">
        <Plus className="w-4 h-4" /> Pitch an idea
      </Button>

      <BottomSheet isOpen={formOpen} onClose={() => setFormOpen(false)} title="New idea">
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <FormField error={errors.title}>
            <input
              placeholder="e.g. Stargazing picnic"
              className="input-field"
              value={form.title}
              onChange={(e) => {
                setForm((f) => ({ ...f, title: e.target.value }));
                clearError("title");
              }}
            />
          </FormField>
          <textarea
            placeholder="Details (optional)"
            rows={2}
            className="input-field"
            value={form.note}
            onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
          />
          {/* <p className="text-[11px] text-content-faint px-1">
            Your heart is added automatically — it only takes your partner's to seal it.
          </p> */}
          <Button type="submit" disabled={createIdea.isPending} className="w-full !py-3">
            {createIdea.isPending ? "Pitching..." : "Pitch it"}
          </Button>
        </form>
      </BottomSheet>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteIdea.mutate(deleteId)}
        description="This idea will be removed for both of you."
      />
    </div>
  );
};

export default Bucketlist;
