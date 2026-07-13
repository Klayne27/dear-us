import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Heart, Pin, Trash2, Mail, Search, Paperclip, CalendarClock, ChevronLeft, Camera, X,
} from 'lucide-react';
import { format } from 'date-fns';
import {
  useLetterItems, useCreateLetter, useUpdateLetter, useDeleteLetter, useToggleFavoriteLetter,
  useTogglePinLetter, useMarkLetterRead, isLetterUnread,
} from '../hooks/useLetters.js';
import InfiniteSentinel from '../components/common/InfiniteSentinel.jsx';
import WaxSeal from '../components/letters/WaxSeal.jsx';
import { useAuthStore } from '../stores/authStore.js';
import { useUsers } from '../hooks/useUsers.js';
import { uploadFile } from '../services/uploadService.js';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Modal from '../components/common/Modal.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import Button from '../components/common/Button.jsx';
import MediaLightbox from '../components/common/MediaLightbox.jsx';
import { useFormValidation, required } from '../hooks/useFormValidation.js';
import { stripHtml } from '../utils/strings.js';
import { imgCard } from '../utils/cloudinary.js';

const emptyForm = { title: '', content: '', isDraft: false, image: null };

// keeps the envelope-opening flourish on the shared modal
const envelopeVariants = {
  initial: { scale: 0.7, opacity: 0, rotateX: -30 },
  animate: { scale: 1, opacity: 1, rotateX: 0 },
  exit: { scale: 0.8, opacity: 0 },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
};

const Letters = () => {
  const [search, setSearch] = useState('');
  const [box, setBox] = useState('all'); // all | received | sent
  const user = useAuthStore((s) => s.user);
  const lettersQuery = useLetterItems();
  const { items: letters, isLoading } = lettersQuery;
  const createLetter = useCreateLetter();
  const updateLetter = useUpdateLetter();
  const deleteLetter = useDeleteLetter();
  const toggleFavorite = useToggleFavoriteLetter();
  const togglePin = useTogglePinLetter();
  const markRead = useMarkLetterRead();

  const { data: users } = useUsers();
  const partner = users?.find((u) => u._id !== user?._id);

  const [composing, setComposing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingWasDraft, setEditingWasDraft] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [photoFile, setPhotoFile] = useState(null); // picked, uploads on Send
  const [photoPreview, setPhotoPreview] = useState(null);
  const [sending, setSending] = useState(false);
  const photoInputRef = useRef(null);
  const [deleteId, setDeleteId] = useState(null);

  // revoke stale local previews (and the last one on unmount)
  useEffect(() => () => { if (photoPreview) URL.revokeObjectURL(photoPreview); }, [photoPreview]);
  const [activeLetter, setActiveLetter] = useState(null); // persists through the close animation
  const [isLetterOpen, setLetterOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const { errors, validate, clearError, clearAll } = useFormValidation({
    title: [required('Give your letter a title')],
    content: [required('The letter needs some words')],
  });

  // Search matches the title AND the letter body (tags stripped so markup
  // never matches); the box tabs then narrow to received/sent.
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return (letters || []).filter((l) => {
      if (!`${l.title} ${stripHtml(l.content)}`.toLowerCase().includes(q)) return false;
      const isMine = (l.author?._id || l.author) === user?._id;
      if (box === 'sent') return isMine;
      if (box === 'received') return !isMine;
      return true;
    });
  }, [letters, search, box, user?._id]);

  // Mirrors the server's one-letter-a-day rule so we can warn before submit.
  const sentToday = useMemo(() => {
    if (!user) return false;
    const today = new Date().toDateString();
    return (letters || []).some(
      (l) =>
        !l.isDraft &&
        (l.author?._id || l.author) === user._id &&
        l.sentAt &&
        new Date(l.sentAt).toDateString() === today
    );
  }, [letters, user]);

  // Submitting would "send" when creating fresh, or when un-drafting.
  const wouldSend = !form.isDraft && (!editingId || editingWasDraft);
  const blockSend = wouldSend && sentToday;

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setEditingWasDraft(false);
    setPhotoFile(null);
    setPhotoPreview(null);
    clearAll();
    setComposing(true);
  };

  const openEdit = (letter) => {
    setForm({
      title: letter.title,
      content: letter.content,
      isDraft: letter.isDraft,
      image: letter.image?.url ? letter.image : null,
    });
    setEditingId(letter._id);
    setEditingWasDraft(letter.isDraft);
    setPhotoFile(null);
    setPhotoPreview(null);
    clearAll();
    setComposing(true);
  };

  const closeComposer = () => {
    setComposing(false);
    setPhotoPreview(null);
    setPhotoFile(null);
  };

  const readLetter = (letter) => {
    setActiveLetter(letter);
    setLetterOpen(true);
    // Opening breaks the seal — only for letters actually sealed for me.
    if (isLetterUnread(letter, user?._id)) markRead.mutate(letter._id);
  };

  const pickPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file)); // local preview — nothing uploads yet
    e.target.value = '';
  };

  const removePhoto = () => {
    setPhotoPreview(null);
    setPhotoFile(null);
    setForm((f) => ({ ...f, image: null }));
  };

  const handleSubmit = async () => {
    if (!validate(form) || blockSend || sending) return;
    try {
      setSending(true);
      // the taped photo only uploads to Cloudinary now, on Send
      let image = form.image || { url: '', publicId: '' };
      if (photoFile) {
        const res = await uploadFile(photoFile, () => {});
        image = { url: res.url, publicId: res.publicId };
      }
      const payload = { ...form, image };
      if (editingId) {
        await updateLetter.mutateAsync({ id: editingId, ...payload });
      } else {
        await createLetter.mutateAsync(payload);
      }
      closeComposer();
    } catch {
      /* error toasts come from the mutation hooks / upload hook */
    } finally {
      setSending(false);
    }
  };

  // ---- composer: write on real stationery -------------------------------
  if (composing) {
    const attachedUrl = photoPreview || form.image?.url;
    return (
      <div className="page-container">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={closeComposer}
            className="flex items-center gap-0.5 text-sm font-medium text-content-muted hover:text-content transition"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
          <Button onClick={handleSubmit} disabled={sending || blockSend} className="!px-6">
            {sending ? 'Sending...' : editingId ? 'Save' : form.isDraft ? 'Save draft' : 'Send'}
          </Button>
        </div>

        <p className="section-label mb-2 px-1">
          To {partner?.name || 'my love'}
        </p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="paper-letter relative overflow-hidden px-5 pt-7 pb-8 min-h-[55vh]"
        >
          {/* accent seal strip along the top edge of the paper */}
          <span aria-hidden className="absolute top-0 inset-x-0 h-2.5 bg-accent border-b-2 border-line/60" />

          <input
            value={form.title}
            onChange={(e) => {
              setForm((f) => ({ ...f, title: e.target.value }));
              clearError('title');
            }}
            placeholder="A little title..."
            className="w-full bg-transparent outline-none border-none font-display text-2xl leading-8 placeholder:text-ink/30"
          />
          {errors.title && <p className="font-hand text-base text-danger leading-8">{errors.title}</p>}

          {attachedUrl && (
            <div className="relative mx-auto mt-5 mb-1 w-fit -rotate-2">
              <span
                aria-hidden
                className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-5 bg-white/60 border border-black/5 rotate-1 shadow-sm z-10"
              />
              <img src={imgCard(attachedUrl, 800)} alt="" className="max-h-48 rounded-sm border-4 border-white shadow-soft" />
              <button
                type="button"
                onClick={removePhoto}
                aria-label="Remove photo"
                className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-danger text-ink border-2 border-line grid place-items-center z-10 transition-transform duration-200 hover:scale-110 active:scale-90"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <textarea
            value={form.content}
            onChange={(e) => {
              setForm((f) => ({ ...f, content: e.target.value }));
              clearError('content');
            }}
            placeholder={'My love,\n\nWrite from the heart...'}
            rows={12}
            className="w-full bg-transparent outline-none border-none resize-none font-hand text-2xl leading-8 mt-2 placeholder:text-ink/30"
          />
          {errors.content && <p className="font-hand text-base text-danger leading-8">{errors.content}</p>}
        </motion.div>

        <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={pickPhoto} />
        <button
          type="button"
          onClick={() => photoInputRef.current?.click()}
          className="btn-secondary w-full !py-3 !rounded-2xl mt-4"
        >
          <Camera className="w-4 h-4" /> {attachedUrl ? 'Change photo' : 'Attach photos'}
        </button>

        {/* <label className="flex items-center gap-2 text-sm cursor-pointer mt-4 px-1">
          <input
            type="checkbox"
            className="w-4 h-4 accent-[rgb(var(--accent))]"
            checked={form.isDraft}
            onChange={(e) => setForm((f) => ({ ...f, isDraft: e.target.checked }))}
          />
          Save as draft
        </label> */}

        {blockSend && (
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-2 text-xs text-content-muted bg-accent/10 border border-accent/20 rounded-xl px-3 py-2.5 mt-4"
          >
            {/* <CalendarClock className="w-4 h-4 text-accent shrink-0 mt-0.5" /> */}
            You've already sent a letter today. One a day keeps them precious.💌
          </motion.p>
        )}
      </div>
    );
  }

  return (
    <div className="page-container">
      <Button className="mb-6" onClick={openCreate}>
        <Plus className="w-4 h-4" /> Write a letter
      </Button>

      <div className="seg mb-4">
        {[
          { key: 'all', label: 'All' },
          { key: 'received', label: 'Received' },
          { key: 'sent', label: 'Sent' },
        ].map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setBox(key)}
            className={`seg-btn ${box === key ? 'seg-btn-active' : ''}`}
          >
            {box === key && (
              <motion.span
                layoutId="letters-box-thumb"
                className="seg-thumb"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative z-10">{label}</span>
          </button>
        ))}
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-faint" />
        <input
          placeholder="Search letters..."
          className="input-field pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <Loader />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Mail}
          title={
            box === 'sent'
              ? 'No letters sent yet'
              : box === 'received'
                ? 'No letters received yet'
                : 'No letters yet'
          }
          subtitle={box === 'received' ? 'Maybe drop a hint 💌' : 'Write the first one.'}
        />
      ) : (
        <div className="grid gap-4">
          {filtered.map((letter, i) => {
            const authorId = letter.author?._id || letter.author;
            const isMine = authorId === user?._id;
            const senderName = isMine
              ? "You"
              : letter.author?.name || partner?.name || "them";
            const unread = isLetterUnread(letter, user?._id);

            return (
              <motion.div
                key={letter._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -4 }}
                onClick={() => readLetter(letter)}
                className={` envelope-card p-5 pt-16 cursor-pointer relative transition-shadow ${
                  unread ? "ring-2 ring-accent/40" : ""
                }`}
              >
                {/* Envelope flap — pastel fill, rounded tip, theme-aware via CSS vars */}
                <svg
                  aria-hidden
                  viewBox="0 0 100 46"
                  preserveAspectRatio="none"
                  className="absolute top-0 left-0 w-full h-[92px] pointer-events-none"
                >
                  <path
                    d="M0,0 L100,0 L58,30 Q50,34 42,30 Z"
                    fill="rgb(var(--accent) / 0.40)"
                    stroke="rgb(var(--line) )"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                </svg>
                {!letter.isDraft && (
                  <div
                    aria-hidden
                    className="absolute top-4 right-4 w-9 h-11 bg-white/50 dark:bg-white/5 border-[1.5px] border-dashed border-black/20 dark:border-white/20 flex flex-col items-center justify-center rotate-3 group-hover:rotate-6 transition-transform z-0"
                  >
                    <Heart className="w-3.5 h-3.5 text-accent/40" />
                  </div>
                )}

                {letter.isDraft && (
                  <span className="badge absolute top-3 left-3 bg-lavender text-ink border border-line">
                    Draft
                  </span>
                )}

                {/* Sender — sits like a return-address line above the title */}
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent/70 mb-1">
                  From {senderName}
                </p>

                <p className="font-display text-lg truncate">{letter.title}</p>
                {unread ? (
                  // Sealed: hide the body and stamp a wax seal in the middle.
                  <>
                    <div className="absolute left-1/2 top-16 -translate-x-1/2 -translate-y-1/2 z-10">
                      <WaxSeal />
                    </div>
                    <p className="items-center justify-center flex text-[11px] font-bold uppercase tracking-[0.14em] text-accent/70 mt-2">
                      Sealed · tap to open
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-content-muted line-clamp-1 mt-1">
                    {stripHtml(letter.content)}
                  </p>
                )}

                <div className="flex items-center justify-between mt-4">
                  <p className="text-xs text-content-faint flex items-center gap-1.5">
                    {letter.sentAt?.slice(0, 10)}
                    {letter.image?.url && (
                      <Paperclip className="w-3 h-3" aria-label="Has photo" />
                    )}
                  </p>
                  <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                    {/* <button
                      onClick={() => toggleFavorite.mutate(letter._id)}
                      aria-label="Toggle favorite"
                      className="p-1.5 rounded-full hover:bg-accent/15"
                    >
                      <Heart
                        className={`w-4 h-4 ${letter.isFavorite ? "fill-accent text-accent" : ""}`}
                      />
                    </button> */}
                    <button
                      onClick={() => togglePin.mutate(letter._id)}
                      aria-label="Toggle pin"
                      className="icon-btn p-1.5"
                    >
                      <Pin
                        className={`w-4 h-4 ${letter.isPinned ? "fill-accent text-accent" : ""}`}
                      />
                    </button>
                    <button
                      onClick={() => setDeleteId(letter._id)}
                      aria-label="Delete letter"
                      className="icon-btn-danger p-1.5"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Outside the empty-state branch so a filtered-out view can still pull
          older pages (search/tabs only see what's loaded). */}
      {!isLoading && <InfiniteSentinel query={lettersQuery} />}

      {/* Opened letter — real stationery */}
      <Modal
        isOpen={isLetterOpen}
        onClose={() => setLetterOpen(false)}
        variants={envelopeVariants}
        maxWidth="max-w-md"
        panelClassName="paper-letter"
      >
        {activeLetter && (
          <div className="px-2 pb-4">
            <p className="font-hand text-xl opacity-60 text-right">
              {activeLetter.sentAt
                ? format(new Date(activeLetter.sentAt), "MMMM d, yyyy")
                : ""}
            </p>
            <h2 className="font-display text-3xl mt-2 leading-8 whitespace-pre-wrap break-words">
              {activeLetter.title}
            </h2>
            {activeLetter.image?.url && (
              <button
                type="button"
                onClick={() => setPhotoOpen(true)}
                aria-label="View attached photo"
                className="relative block mx-auto mt-6 mb-2 -rotate-2 outline-none focus-visible:ring-2 focus-visible:ring-accent group"
              >
                <span
                  aria-hidden
                  className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-5 bg-white/60 border border-black/5 rotate-1 shadow-sm z-10"
                />
                <img
                  src={imgCard(activeLetter.image.url, 800)}
                  alt=""
                  className="max-h-56 rounded-sm border-4 border-white shadow-soft group-hover:scale-[1.02] transition-transform"
                />
              </button>
            )}

            <div
              className="font-hand text-2xl leading-8 mt-6 whitespace-pre-wrap"
              dangerouslySetInnerHTML={{ __html: activeLetter.content }}
            />

            <p className="font-hand text-2xl leading-8 mt-8 text-right">
              — {activeLetter.author?.name || "with love"} ♡
            </p>

            {activeLetter?.isDraft && (
              <div className="mt-6 text-right">
                <button
                  onClick={() => {
                    openEdit(activeLetter);
                    setLetterOpen(false);
                  }}
                  className="font-hand text-xl opacity-60 hover:opacity-100 underline underline-offset-4 transition"
                >
                  edit this letter
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      <MediaLightbox
        items={
          activeLetter?.image?.url
            ? [
                {
                  type: "image",
                  src: activeLetter.image.url,
                  caption: activeLetter.title,
                },
              ]
            : []
        }
        index={photoOpen ? 0 : null}
        onClose={() => setPhotoOpen(false)}
        onIndexChange={() => {}}
      />

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteLetter.mutate(deleteId)}
        description="This letter will be deleted forever."
      />
    </div>
  );
};

export default Letters;
