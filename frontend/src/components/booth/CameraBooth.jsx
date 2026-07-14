import { useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, VideoOff, Maximize, Minimize } from 'lucide-react';
import { FILTERS, filterCss } from './filters.js';
import { useAuthStore } from '../../stores/authStore.js';
import { imgAvatar } from '../../utils/cloudinary.js';

export const PHOTOS_PER_SESSION = 3;

export const VIDEO_CONSTRAINTS = { facingMode: 'user', width: 1280, height: 960 };

// Grab the current (unfiltered, mirrored-to-match-preview) frame.
// `zoom` crops the centered 1/zoom region so the photo matches the zoomed
// preview (digital zoom — works on every camera).
export const captureFrame = (video, maxW = 960, zoom = 1) => {
  const vw = video.videoWidth || 640;
  const vh = video.videoHeight || 480;
  const sw = vw / zoom;
  const sh = vh / zoom;
  const sx = (vw - sw) / 2;
  const sy = (vh - sh) / 2;
  const w = Math.min(vw, maxW);
  const h = Math.round((w * vh) / vw);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.translate(w, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', 0.88);
};

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const CountdownOverlay = ({ count }) => (
  <AnimatePresence>
    {count != null && (
      <motion.div
        key={count}
        initial={{ opacity: 0, scale: 2.2 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.4 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="absolute inset-0 z-20 grid place-items-center pointer-events-none"
      >
        <span className="font-display text-8xl text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
          {count}
        </span>
      </motion.div>
    )}
  </AnimatePresence>
);

export const FlashOverlay = ({ on }) => (
  <AnimatePresence>
    {on && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.12 }}
        className="absolute inset-0 z-30 bg-white pointer-events-none"
      />
    )}
  </AnimatePresence>
);

// Circular live previews per filter — previewSrc is usually the user's
// avatar (booth) or the active captured photo (editor); falls back to a
// gradient swatch, which CSS filters also tint.
export const FilterBar = ({ value, onChange, disabled, previewSrc }) => (
  <div className="flex gap-2.5 overflow-x-auto pb-1 -mx-1 px-1">
    {FILTERS.map((f) => (
      <button
        key={f.key}
        type="button"
        disabled={disabled}
        onClick={() => onChange(f.key)}
        className={`group shrink-0 flex flex-col items-center gap-1 transition ${disabled ? 'opacity-50' : ''}`}
      >
        <span
          className={`w-12 h-12 rounded-full overflow-hidden border-2 transition-all duration-200 ease-out-soft ${
            value === f.key ? 'border-line shadow-soft scale-105' : 'border-line/40 group-hover:border-line/70'
          }`}
        >
          {previewSrc ? (
            <img
              src={imgAvatar(previewSrc, 96)}
              alt=""
              draggable={false}
              className="w-full h-full object-cover"
              style={{ filter: f.css === 'none' ? undefined : f.css }}
            />
          ) : (
            <span
              className="block w-full h-full bg-gradient-dreamy"
              style={{ filter: f.css === 'none' ? undefined : f.css }}
            />
          )}
        </span>
        <span className={`text-[10px] ${value === f.key ? 'text-accent font-semibold' : 'text-content-faint font-medium'}`}>
          {f.label}
        </span>
      </button>
    ))}
  </div>
);

export const ShotProgress = ({ shots, total = PHOTOS_PER_SESSION, filter }) => (
  <div className="flex items-center gap-2">
    <span className="text-xs font-bold text-content-muted tabular-nums shrink-0">
      Photo {Math.min(shots.length + 1, total)}/{total}
    </span>
    <div className="flex gap-1.5 flex-1">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className="flex-1 aspect-[4/3] rounded-lg overflow-hidden bg-surface-2/60 border-2 border-line/60"
        >
          {shots[i] && (
            <img src={shots[i]} alt="" className="w-full h-full object-cover" style={{ filter: filterCss(filter) }} />
          )}
        </div>
      ))}
    </div>
  </div>
);

const ZOOM_LEVELS = [1, 2, 3];

// Solo booth: preview -> filter -> 4 rounds of 3-2-1-flash-capture.
const CameraBooth = ({ onComplete, onCancel }) => {
  const webcamRef = useRef(null);
  const containerRef = useRef(null);
  const user = useAuthStore((s) => s.user);
  const [ready, setReady] = useState(false);
  const [camError, setCamError] = useState(false);
  const [filter, setFilter] = useState('original');
  const [count, setCount] = useState(null);
  const [flash, setFlash] = useState(false);
  const [shots, setShots] = useState([]);
  const [running, setRunning] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const zoomRef = useRef(1);
  zoomRef.current = zoom;

  // Fullscreen is driven by React state (a CSS `fixed inset-0` overlay) so it
  // works on iOS Safari, which doesn't implement the Fullscreen API on DOM
  // elements. Where the native API exists we also call it, to hide the browser
  // chrome — and if the user leaves native fullscreen, we drop the overlay too.
  useEffect(() => {
    const onFsChange = () => { if (!document.fullscreenElement) setIsFullscreen(false); };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const enterFullscreen = () => {
    setIsFullscreen(true);
    containerRef.current?.requestFullscreen?.().catch(() => {});
  };

  const exitFullscreen = () => {
    setIsFullscreen(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };

  const toggleFullscreen = () => (isFullscreen ? exitFullscreen() : enterFullscreen());

  const handleCancel = () => {
    exitFullscreen();
    onCancel();
  };

  const startSession = async () => {
    if (!webcamRef.current?.video || running) return;
    setRunning(true);
    setShots([]);
    const collected = [];
    for (let i = 0; i < PHOTOS_PER_SESSION; i += 1) {
      for (const c of [3, 2, 1]) {
        setCount(c);
        await sleep(850);
      }
      setCount(null);
      setFlash(true);
      const raw = captureFrame(webcamRef.current.video, 960, zoomRef.current);
      collected.push(raw);
      setShots([...collected]);
      await sleep(160);
      setFlash(false);
      if (i < PHOTOS_PER_SESSION - 1) await sleep(900);
    }
    setRunning(false);
    exitFullscreen();
    onComplete(collected.map((raw) => ({ raw, filter })));
  };

  if (camError) {
    return (
      <div className="card-cosmic p-8 flex flex-col items-center gap-3 text-center">
        <VideoOff className="w-10 h-10 text-danger" />
        <p className="font-medium">Camera unavailable</p>
        <p className="text-sm text-content-muted">
          Allow camera access in your browser settings, then try again. (Camera needs HTTPS or localhost.)
        </p>
        <button className="btn-secondary mt-2" onClick={onCancel}>Back</button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div
        ref={containerRef}
        className={`overflow-hidden bg-black ${
          isFullscreen
            ? 'fixed inset-0 z-[60] rounded-none'
            : 'relative rounded-2xl aspect-[4/3] card-cosmic !p-0'
        }`}
      >
        <Webcam
          ref={webcamRef}
          audio={false}
          mirrored
          videoConstraints={VIDEO_CONSTRAINTS}
          onUserMedia={() => setReady(true)}
          onUserMediaError={() => setCamError(true)}
          className="w-full h-full object-cover"
          style={{
            filter: filterCss(filter),
            transform: `scale(${zoom})`,
            transition: 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
        {!ready && (
          <div className="absolute inset-0 grid place-items-center text-white/80 text-sm">
            Waiting for camera...
          </div>
        )}

        {/* fullscreen toggle */}
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Go fullscreen'}
          className="absolute top-2 right-2 z-10 p-2 rounded-full bg-black/45 text-white border-2 border-white/30 transition-all duration-150 hover:bg-black/65 active:scale-90"
        >
          {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
        </button>

        {/* zoom + (in fullscreen) session controls */}
        <div
          className={`absolute inset-x-0 z-10 flex flex-col items-center gap-3 ${
            isFullscreen ? 'bottom-8' : 'bottom-2.5'
          }`}
        >
          <div className="flex gap-1.5" role="group" aria-label="Camera zoom">
            {ZOOM_LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setZoom(level)}
                aria-label={`Zoom ${level}x`}
                aria-pressed={zoom === level}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border-2 transition-all duration-150 active:scale-90 ${
                  zoom === level
                    ? 'bg-accent text-ink border-line'
                    : 'bg-black/45 text-white border-white/30 hover:bg-black/65'
                }`}
              >
                {level}x
              </button>
            ))}
          </div>
          {isFullscreen && (
            <div className="flex gap-3">
              <button className="btn-secondary !py-2" onClick={handleCancel} disabled={running}>
                Cancel
              </button>
              <button
                className="btn-primary !py-2"
                onClick={startSession}
                disabled={!ready || running}
              >
                <Camera className="w-4 h-4" /> {running ? 'Smile!' : 'Start Booth'}
              </button>
            </div>
          )}
        </div>

        <CountdownOverlay count={count} />
        <FlashOverlay on={flash} />
      </div>

      <ShotProgress shots={shots} filter={filter} />
      <FilterBar value={filter} onChange={setFilter} disabled={running} previewSrc={user?.avatar || undefined} />

      <div className="flex gap-3">
        <button className="btn-secondary flex-1 !px-3" onClick={handleCancel} disabled={running}>
          Cancel
        </button>
        <button className="btn-primary flex-1 !py-3 !px-3" onClick={startSession} disabled={!ready || running}>
          <Camera className="w-4 h-4" /> {running ? 'Smile!' : 'Start Booth'}
        </button>
      </div>
    </div>
  );
};

export default CameraBooth;
