import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Pause, Play, RotateCcw, Square, Check } from 'lucide-react';
import { useUpload } from '../../hooks/useUpload.js';
import { formatDuration } from '../../utils/strings.js';

const MIME_CANDIDATES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
const BAR_COUNT = 16;

// Records from the microphone and pushes the result through the existing
// upload pipeline. onUploaded(uploadResult, durationSeconds).
const VoiceRecorder = ({ onUploaded }) => {
  const [status, setStatus] = useState('idle'); // idle | recording | paused | preview | error
  const [elapsed, setElapsed] = useState(0);
  const [levels, setLevels] = useState(() => Array(BAR_COUNT).fill(4));
  const [previewUrl, setPreviewUrl] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const { mutateAsync, isPending, progress } = useUpload();

  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const rafRef = useRef(null);
  const chunksRef = useRef([]);
  const blobRef = useRef(null);
  const timerRef = useRef(null);
  const elapsedRef = useRef(0);
  const canPause = typeof MediaRecorder !== 'undefined' && 'pause' in MediaRecorder.prototype;

  const stopMeter = () => {
    cancelAnimationFrame(rafRef.current);
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
  };

  const stopTimer = () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const releaseStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const cleanupAll = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try { recorderRef.current.stop(); } catch { /* already stopped */ }
    }
    recorderRef.current = null;
    stopMeter();
    stopTimer();
    releaseStream();
  };

  const previewUrlRef = useRef(null);
  previewUrlRef.current = previewUrl;

  useEffect(() => () => {
    cleanupAll();
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startTimer = () => {
    stopTimer();
    const startedAt = Date.now();
    const base = elapsedRef.current;
    timerRef.current = setInterval(() => {
      elapsedRef.current = base + (Date.now() - startedAt) / 1000;
      setElapsed(elapsedRef.current);
    }, 250);
  };

  const startMeter = (stream) => {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    audioCtxRef.current = ctx;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    let frame = 0;
    const tick = () => {
      rafRef.current = requestAnimationFrame(tick);
      frame += 1;
      if (frame % 4 !== 0) return; // ~15fps is plenty
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i += 1) {
        const v = (data[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / data.length);
      setLevels((prev) => [...prev.slice(1), Math.max(4, Math.min(36, rms * 160))]);
    };
    tick();
  };

  const startRecording = async () => {
    setErrorMsg('');
    if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg("This browser doesn't support voice recording, upload a file instead.");
      setStatus('error');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = MIME_CANDIDATES.find((t) => MediaRecorder.isTypeSupported?.(t)) || '';
      const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const type = recorder.mimeType || mime || 'audio/webm';
        blobRef.current = new Blob(chunksRef.current, { type });
        setPreviewUrl(URL.createObjectURL(blobRef.current));
        setStatus('preview');
        stopMeter();
        stopTimer();
        releaseStream();
      };
      elapsedRef.current = 0;
      setElapsed(0);
      recorder.start(250);
      startTimer();
      startMeter(stream);
      setStatus('recording');
    } catch {
      setErrorMsg('Microphone access was denied. Allow it in your browser, or upload a file instead.');
      setStatus('error');
    }
  };

  const pauseRecording = () => {
    recorderRef.current?.pause();
    stopTimer();
    setStatus('paused');
  };

  const resumeRecording = () => {
    recorderRef.current?.resume();
    startTimer();
    setStatus('recording');
  };

  const stopRecording = () => {
    stopTimer();
    recorderRef.current?.stop();
  };

  const reset = () => {
    cleanupAll();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    blobRef.current = null;
    elapsedRef.current = 0;
    setElapsed(0);
    setLevels(Array(BAR_COUNT).fill(4));
    setStatus('idle');
  };

  const upload = async () => {
    if (!blobRef.current) return;
    const ext = blobRef.current.type.includes('mp4') ? 'm4a' : 'webm';
    const file = new File([blobRef.current], `recording-${Date.now()}.${ext}`, { type: blobRef.current.type });
    try {
      const result = await mutateAsync(file);
      onUploaded?.(result, Math.round(elapsedRef.current));
    } catch {
      /* useUpload already toasts */
    }
  };

  const isLive = status === 'recording' || status === 'paused';

  return (
    <div className="rounded-2xl border-2 border-dashed border-line/60 bg-surface-2/60 p-5 flex flex-col items-center gap-4">
      {status === 'error' && (
        <div className="flex flex-col items-center gap-2 text-center">
          <MicOff className="w-8 h-8 text-danger" />
          <p className="text-sm text-content-muted">{errorMsg}</p>
          <button type="button" className="btn-secondary !px-4 !py-1.5 text-sm" onClick={() => setStatus('idle')}>
            Try again
          </button>
        </div>
      )}

      {status === 'idle' && (
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={startRecording}
          className="flex flex-col items-center gap-2 group"
        >
          <span className="w-16 h-16 rounded-full bg-accent border-2 border-line flex items-center justify-center shadow-soft animate-pulse-glow group-hover:scale-105 transition-transform duration-200 ease-out-soft">
            <Mic className="w-7 h-7 text-ink" />
          </span>
          <span className="text-sm text-content-muted">Tap to record</span>
        </motion.button>
      )}

      {isLive && (
        <>
          <div className="flex items-end gap-1 h-10" aria-hidden>
            {levels.map((h, i) => (
              <span
                key={i}
                className="w-1.5 rounded-full bg-accent transition-[height] duration-150"
                style={{ height: `${status === 'paused' ? 4 : h}px` }}
              />
            ))}
          </div>
          <p className="font-display text-2xl tabular-nums">
            {formatDuration(elapsed) || '0:00'}
            {status === 'paused' && <span className="text-sm text-content-faint ml-2">paused</span>}
          </p>
          <div className="flex items-center gap-3">
            {canPause && (
              <button
                type="button"
                onClick={status === 'paused' ? resumeRecording : pauseRecording}
                aria-label={status === 'paused' ? 'Resume recording' : 'Pause recording'}
                className="p-3 rounded-full bg-accent/15 text-accent hover:bg-accent/25 active:scale-90 transition-all duration-200 ease-out-soft"
              >
                {status === 'paused' ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
              </button>
            )}
            <button
              type="button"
              onClick={stopRecording}
              aria-label="Stop recording"
              className="p-4 rounded-full bg-danger text-ink border-2 border-line shadow-soft hover:shadow-lift active:scale-90 transition-all duration-200 ease-out-soft"
            >
              <Square className="w-5 h-5" />
            </button>
          </div>
        </>
      )}

      {status === 'preview' && (
        <>
          <audio controls src={previewUrl} className="w-full" />
          <p className="text-xs text-content-faint">{formatDuration(elapsed)} recorded</p>
          <div className="flex items-center gap-3">
            <button type="button" className="btn-secondary !px-4 !py-1.5 text-sm" onClick={reset} disabled={isPending}>
              <RotateCcw className="w-4 h-4" /> Re-record
            </button>
            <button type="button" className="btn-primary !px-4 !py-1.5 text-sm" onClick={upload} disabled={isPending}>
              {isPending ? `${progress}% uploading...` : (<><Check className="w-4 h-4" /> Use this recording</>)}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default VoiceRecorder;
