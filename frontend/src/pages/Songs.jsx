import { useEffect, useRef, useState } from "react";
import { motion, Reorder, useDragControls } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import ReactPlayer from "react-player/youtube";
import {
  Plus,
  Trash2,
  Music,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  GripVertical,
  ExternalLink,
  Youtube,
} from "lucide-react";
import {
  useSongs,
  useCreateSong,
  useDeleteSong,
  useReorderSongs,
} from "../hooks/useSongs.js";
import PageHeader from "../components/common/PageHeader.jsx";
import Loader from "../components/common/Loader.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import BottomSheet from "../components/common/BottomSheet.jsx";
import ConfirmDialog from "../components/common/ConfirmDialog.jsx";
import Button from "../components/common/Button.jsx";
import FormField from "../components/common/FormField.jsx";
import { useFormValidation, required } from "../hooks/useFormValidation.js";
import { useDebouncedValue } from "../hooks/useDebounce.js";
import { getYouTubeId, youTubeThumb, fetchYouTubeMeta } from "../utils/youtube.js";
import { formatDate } from "../utils/dateUtils.js";

const SongRow = ({ song, isActive, isPlaying, onPlay, onDelete, onDragEnd }) => {
  const videoId = getYouTubeId(song.youtubeLink);
  const dragControls = useDragControls();

  return (
    <Reorder.Item
      value={song}
      as="div"
      drag="y"
      dragListener={false}
      dragControls={dragControls}
      onDragEnd={onDragEnd}
      whileDrag={{ scale: 1.03, zIndex: 10, boxShadow: "0 12px 30px rgba(0,0,0,0.18)" }}
      className={`card-cosmic p-2.5 pr-3 flex items-center gap-3 select-none ${
        isActive ? "!border-accent" : ""
      }`}
    >
      <span
        onPointerDown={(e) => dragControls.start(e)}
        className="cursor-grab active:cursor-grabbing text-content-faint shrink-0 touch-none"
        aria-label="Drag to reorder"
      >
        <GripVertical className="w-4 h-4" />
      </span>

      {videoId ? (
        <button
          type="button"
          onClick={() => onPlay(song)}
          aria-label={`Play ${song.title}`}
          className="relative shrink-0 w-16 h-11 rounded-lg overflow-hidden group outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <img
            src={youTubeThumb(videoId)}
            alt=""
            draggable={false}
            className="w-full h-full object-cover"
          />
          <span
            className={`absolute inset-0 grid place-items-center transition ${
              isActive ? "bg-black/40" : "bg-black/25 opacity-0 group-hover:opacity-100"
            }`}
          >
            {isActive && isPlaying ? (
              <span className="flex items-end gap-[3px] h-4" aria-hidden>
                {[0.9, 0.5, 0.7].map((d, i) => (
                  <motion.span
                    key={i}
                    className="w-[3px] rounded-full bg-white"
                    animate={{ height: ["30%", "100%", "45%"] }}
                    transition={{ repeat: Infinity, duration: d, repeatType: "mirror" }}
                  />
                ))}
              </span>
            ) : (
              <Play className="w-5 h-5 text-white fill-white" />
            )}
          </span>
        </button>
      ) : (
        <span className="shrink-0 w-16 h-11 rounded-lg bg-accent/10 grid place-items-center text-accent">
          <Music className="w-5 h-5" />
        </span>
      )}

      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium truncate ${isActive ? "text-accent" : ""}`}>
          {song.title}
        </p>
        <p className="text-xs flex gap-2 text-content-faint truncate">
          {song.addedBy?.name ? `added by ${song.addedBy.name}` : song.artist}
          <span>•</span>

          <span>{formatDate(song?.createdAt)}</span>
        </p>
      </div>

      {!videoId && song.spotifyLink && (
        <a
          href={song.spotifyLink}
          target="_blank"
          rel="noreferrer"
          aria-label="Open on Spotify"
          className="icon-btn p-1.5 text-content-faint shrink-0"
        >
          <ExternalLink className="w-4 h-4" />
        </a>
      )}

      <button
        onClick={() => onDelete(song._id)}
        aria-label={`Remove ${song.title}`}
        className="icon-btn-danger p-1.5 shrink-0"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </Reorder.Item>
  );
};

// `embedded` drops the page padding so the Us page can host this under its tabs.
const Songs = ({ embedded = false }) => {
  const { data: songs, isLoading } = useSongs();
  const createSong = useCreateSong();
  const deleteSong = useDeleteSong();
  const reorder = useReorderSongs();
  const qc = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [currentId, setCurrentId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shuffle, setShuffle] = useState(false);

  // add-song form
  const [link, setLink] = useState("");
  const debouncedLink = useDebouncedValue(link, 400);
  const previewId = getYouTubeId(debouncedLink);
  const [meta, setMeta] = useState(null);
  const { errors, validate, clearError, clearAll } = useFormValidation({
    link: [
      required("Paste a YouTube link"),
      (v) => (getYouTubeId(v) ? null : "That doesn't look like a YouTube link"),
    ],
  });

  useEffect(() => {
    setMeta(null);
    if (!previewId) return undefined;
    let cancelled = false;
    fetchYouTubeMeta(debouncedLink)
      .then((m) => {
        if (!cancelled) setMeta(m);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [previewId, debouncedLink]);

  const list = songs || [];
  const playable = list.filter((s) => getYouTubeId(s.youtubeLink));
  const current = playable.find((s) => s._id === currentId) || playable[0] || null;
  const currentIndex = current ? playable.findIndex((s) => s._id === current._id) : -1;

  // Shuffle plays every song exactly once: ids land in this set as they play,
  // and once the whole playlist has been heard the player pauses. Toggling
  // shuffle starts a fresh round.
  const playedRef = useRef(new Set());

  const toggleShuffle = () => {
    setShuffle((v) => {
      const next = !v;
      playedRef.current = next && current ? new Set([current._id]) : new Set();
      return next;
    });
  };

  const jump = (delta) => {
    if (playable.length === 0) return;
    let next;
    if (shuffle) {
      const unplayed = playable.filter(
        (s) => !playedRef.current.has(s._id) && s._id !== current?._id
      );
      if (unplayed.length === 0) {
        // every song has had its turn — end of the shuffle round
        setIsPlaying(false);
        return;
      }
      next = unplayed[Math.floor(Math.random() * unplayed.length)];
      playedRef.current.add(next._id);
    } else {
      next = playable[(currentIndex + delta + playable.length) % playable.length];
    }
    setCurrentId(next._id);
    setIsPlaying(true);
  };

  const handleEnded = () => {
    if (playable.length > 1) jump(1);
    else setIsPlaying(false);
  };

  const playSong = (song) => {
    if (song._id === current?._id) {
      setIsPlaying((v) => !v);
    } else {
      if (shuffle) playedRef.current.add(song._id);
      setCurrentId(song._id);
      setIsPlaying(true);
    }
  };

  const commitOrder = () => {
    const ordered = qc.getQueryData(["songs"]) || [];
    reorder.mutate(ordered.map((s, idx) => ({ id: s._id, order: idx })));
  };

  const openModal = () => {
    setLink("");
    setMeta(null);
    clearAll();
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate({ link })) return;
    createSong.mutate(
      {
        title: meta?.title || "Untitled song",
        artist: meta?.author_name || "YouTube",
        youtubeLink: link.trim(),
        order: list.length,
      },
      {
        onSuccess: () => {
          setModalOpen(false);
          setLink("");
          setMeta(null);
        },
      },
    );
  };

  return (
    <div className={embedded ? "" : "page-container"}>
      {isLoading ? (
        <Loader label="Tuning our playlist..." />
      ) : list.length === 0 ? (
        <EmptyState
          icon={Music}
          title="No songs yet"
          subtitle="Paste a YouTube link to start our playlist."
        />
      ) : (
        <div className="space-y-6">
          {current && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="card-cosmic overflow-hidden"
            >
              <div className="aspect-video bg-black">
                <ReactPlayer
                  url={current.youtubeLink}
                  playing={isPlaying}
                  controls
                  width="100%"
                  height="100%"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={handleEnded}
                />
              </div>
              <div className="p-4 flex items-center gap-2">
                <p className="flex-1 min-w-0 font-medium truncate">{current.title}</p>
                <button
                  onClick={toggleShuffle}
                  disabled={playable.length < 2}
                  aria-label={shuffle ? "Turn shuffle off" : "Turn shuffle on"}
                  aria-pressed={shuffle}
                  title={shuffle ? "Shuffle on" : "Shuffle off"}
                  className={`p-2 rounded-full transition-all duration-150 ease-out-soft active:scale-90 disabled:opacity-40 disabled:pointer-events-none ${
                    shuffle
                      ? "bg-accent-2 text-ink border-2 border-line"
                      : "text-content-muted hover:bg-content/10 hover:text-content"
                  }`}
                >
                  <Shuffle className="w-4 h-4" />
                </button>
                <button
                  onClick={() => jump(-1)}
                  disabled={playable.length < 2}
                  aria-label="Previous song"
                  className="icon-btn"
                >
                  <SkipBack className="w-5 h-5" />
                </button>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setIsPlaying((v) => !v)}
                  aria-label={isPlaying ? "Pause" : "Play"}
                  className="w-12 h-12 rounded-full bg-accent text-ink border-2 border-line grid place-items-center shadow-soft shrink-0 transition-shadow duration-200 hover:shadow-lift"
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5 fill-ink ml-0.5" />
                  )}
                </motion.button>
                <button
                  onClick={() => jump(1)}
                  disabled={playable.length < 2}
                  aria-label="Next song"
                  className="icon-btn"
                >
                  <SkipForward className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}

          <Reorder.Group
            axis="y"
            as="div"
            values={list}
            onReorder={(next) => qc.setQueryData(["songs"], next)}
            className="space-y-3"
          >
            {list.map((song) => (
              <SongRow
                key={song._id}
                song={song}
                isActive={song._id === current?._id}
                isPlaying={isPlaying}
                onPlay={playSong}
                onDelete={setDeleteId}
                onDragEnd={commitOrder}
              />
            ))}
          </Reorder.Group>
        </div>
      )}

      <Button className="w-full !py-3.5 mt-6" onClick={openModal}>
        <Plus className="w-4 h-4" /> Add a song
      </Button>

      <BottomSheet
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add a song"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField label="YouTube link" error={errors.link}>
            <div className="relative">
              <Youtube className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-faint" />
              <input
                placeholder="https://www.youtube.com/watch?v=..."
                className="input-field pl-9"
                value={link}
                onChange={(e) => {
                  setLink(e.target.value);
                  clearError("link");
                }}
              />
            </div>
          </FormField>

          {previewId && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="card-soft p-3 flex items-center gap-3"
            >
              <img
                src={youTubeThumb(previewId, "hqdefault")}
                alt=""
                className="w-24 h-16 rounded-lg object-cover shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-medium line-clamp-2">
                  {meta?.title || "Loading title..."}
                </p>
                {meta?.author_name && (
                  <p className="text-xs text-content-faint mt-0.5 truncate">
                    {meta.author_name}
                  </p>
                )}
              </div>
            </motion.div>
          )}

          <Button type="submit" disabled={createSong.isPending} className="w-full !py-3">
            {createSong.isPending ? "Adding..." : "Add to playlist"}
          </Button>
        </form>
      </BottomSheet>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteSong.mutate(deleteId)}
        confirmLabel="Remove"
        description="This song will be removed from the playlist."
      />
    </div>
  );
};

export default Songs;