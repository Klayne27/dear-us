import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Stage, Layer, Rect, Group, Image as KImage, Text as KText, Transformer } from 'react-konva';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Undo2, Redo2, RotateCcw, Download, Save, Share2, Trash2, Type, CalendarDays, ArrowLeft,
  LayoutGrid, Rows3,
} from 'lucide-react';
import { format } from 'date-fns';
import { TEMPLATES, TEMPLATE_KEYS, STICKER_SET, STRIP_W, stripLayout } from './templates.js';
import { FILTERS, filterCss, applyFilterToDataUrl } from './filters.js';
import { uploadFile } from '../../services/uploadService.js';
import { useCreateStrip } from '../../hooks/useStrips.js';
import Select from '../common/Select.jsx';
import { FilterBar } from './CameraBooth.jsx';

const BG_SWATCHES = ['#ffffff', '#fbdce8', '#fff0f6', '#e7f0fb', '#efe6fa', '#fff4d6', '#efe3cf', '#1a1621', '#140b26'];
const FONT_OPTIONS = [
  { value: 'Quicksand', label: 'Quicksand' },
  { value: 'Playfair Display', label: 'Playfair' },
  { value: 'Caveat', label: 'Handwritten' },
  { value: 'Great Vibes', label: 'Romantic' },
  { value: 'Cormorant Garamond', label: 'Elegant' },
  { value: 'Bebas Neue', label: 'Bold' },
];

// Every font family the strip can paint. Konva renders to <canvas>, which does
// NOT reflow when a web font finishes loading, so we preload these up front and
// force one redraw (see the effect in StripEditor) to avoid a fallback-font flash.
const STRIP_FONTS = [
  'Quicksand', 'Playfair Display', 'Caveat', 'Space Grotesk',
  'Great Vibes', 'Cormorant Garamond', 'Bebas Neue',
];

const useImg = (src) => {
  const [img, setImg] = useState(null);
  useEffect(() => {
    if (!src) return undefined;
    const image = new window.Image();
    image.onload = () => setImg(image);
    image.src = src;
    return () => setImg(null);
  }, [src]);
  return img;
};

const coverCrop = (img, w, h) => {
  const ir = img.width / img.height;
  const r = w / h;
  if (ir > r) {
    const cw = img.height * r;
    return { x: (img.width - cw) / 2, y: 0, width: cw, height: img.height };
  }
  const ch = img.width / r;
  return { x: 0, y: (img.height - ch) / 2, width: img.width, height: ch };
};

const roundedClip = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

const SlotPhoto = ({ src, slot, radius }) => {
  const img = useImg(src);
  if (!img) return <Rect x={slot.x} y={slot.y} width={slot.w} height={slot.h} fill="rgba(0,0,0,0.08)" cornerRadius={radius} />;
  return (
    <Group clipFunc={(ctx) => roundedClip(ctx, slot.x, slot.y, slot.w, slot.h, radius)}>
      <KImage image={img} x={slot.x} y={slot.y} width={slot.w} height={slot.h} crop={coverCrop(img, slot.w, slot.h)} />
    </Group>
  );
};

// Draggable/resizable/rotatable emoji or text node.
const FreeNode = ({ item, isSelected, onSelect, onChange, registerRef }) => {
  const ref = useRef(null);
  useEffect(() => registerRef(item.id, ref.current), [item.id, registerRef]);
  return (
    <KText
      ref={ref}
      text={item.text}
      x={item.x}
      y={item.y}
      fontSize={item.fontSize}
      rotation={item.rotation || 0}
      fontFamily={item.fontFamily || 'Quicksand'}
      fill={item.fill || '#3a2e39'}
      draggable
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={(e) => onChange({ ...item, x: e.target.x(), y: e.target.y() })}
      onTransformEnd={(e) => {
        const node = e.target;
        const scale = node.scaleX();
        node.scaleX(1);
        node.scaleY(1);
        onChange({
          ...item,
          x: node.x(),
          y: node.y(),
          rotation: node.rotation(),
          fontSize: Math.max(8, item.fontSize * scale),
        });
      }}
    />
  );
};

const SectionTitle = ({ children }) => (
  <p className="section-label mb-2">{children}</p>
);

const templateStickers = (templateKey, H) =>
  (TEMPLATES[templateKey].stickers || []).map((s, i) => ({
    id: `tpl-${templateKey}-${i}`,
    type: 'emoji',
    text: s.emoji,
    x: s.fx * STRIP_W,
    y: s.fy * H,
    fontSize: s.size,
    rotation: s.rotation || 0,
  }));

let nodeId = 1;

// photos: [{ raw, filter }]; columns: 1 solo / 2 shared.
const StripEditor = ({ photos: initialPhotos, columns = 1, isShared = false, onBack, onSaved }) => {
  const [template, setTemplate] = useState(isShared ? 'classicWhite' : 'pinkHearts');
  const tpl = TEMPLATES[template];
  const [cols, setCols] = useState(columns); // 1 = strip, 2 = grid
  const rows = Math.ceil(initialPhotos.length / cols);
  const layout = useMemo(() => stripLayout({ columns: cols, photosPerColumn: rows }), [cols, rows]);
  const { W, H, slots, brandTop, margin } = { W: STRIP_W, ...layout };

  const [photos, setPhotos] = useState(() => initialPhotos.map((p) => ({ ...p, filtered: null })));
  // Stickers/text are disabled for now — strips stay clean.
  // (templateStickers / addSticker / addText are kept below for future use.)
  const [items, setItems] = useState([]);
  const [settings, setSettings] = useState({
    bg: null, caption: '', showDate: true, location: '', font: null, borderW: null, radius: null, shadow: null,
  });
  const [selectedId, setSelectedId] = useState(null);
  const [activePhoto, setActivePhoto] = useState(0);
  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);
  const [busy, setBusy] = useState(false);

  const stageRef = useRef(null);
  const trRef = useRef(null);
  const nodeRefs = useRef(new Map());
  const containerRef = useRef(null);
  const [scale, setScale] = useState(0.8);
  const createStrip = useCreateStrip();

  // Preload strip fonts, then bump state once to force Konva to repaint any
  // text that first drew with a fallback face.
  const [, forceFontRedraw] = useState(0);
  useEffect(() => {
    if (!document.fonts?.load) return undefined;
    let cancelled = false;
    Promise.all(STRIP_FONTS.map((f) => document.fonts.load(`24px "${f}"`).catch(() => {})))
      .then(() => { if (!cancelled) forceFontRedraw((n) => n + 1); });
    return () => { cancelled = true; };
  }, []);

  // effective values: user override ?? template default
  const bg = settings.bg ?? tpl.bg;
  const borderW = settings.borderW ?? tpl.photoBorder;
  const radius = settings.radius ?? tpl.radius;
  const shadow = settings.shadow ?? tpl.shadow;
  const font = settings.font ?? tpl.font;
  const caption = settings.caption || tpl.brand;

  useLayoutEffect(() => {
    const measure = () => {
      const w = containerRef.current?.clientWidth || 360;
      setScale(Math.min(1, w / W));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [W]);

  // Burn CSS filters into pixels so editor preview === export.
  useEffect(() => {
    let cancelled = false;
    photos.forEach((p, i) => {
      if (p.filtered) return;
      applyFilterToDataUrl(p.raw, p.filter).then((filtered) => {
        if (!cancelled) setPhotos((prev) => prev.map((q, j) => (j === i ? { ...q, filtered } : q)));
      });
    });
    return () => { cancelled = true; };
  }, [photos]);

  const snapshot = () => ({ items, settings, filters: photos.map((p) => p.filter), template });
  const commit = (mutate) => {
    setHistory((h) => [...h.slice(-30), snapshot()]);
    setFuture([]);
    mutate();
  };
  const restore = (snap) => {
    setTemplate(snap.template);
    setItems(snap.items);
    setSettings(snap.settings);
    setPhotos((prev) => prev.map((p, i) => (p.filter === snap.filters[i] ? p : { ...p, filter: snap.filters[i], filtered: null })));
    setSelectedId(null);
  };
  const undo = () => {
    if (!history.length) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [...f, snapshot()]);
    restore(prev);
  };
  const redo = () => {
    if (!future.length) return;
    const next = future[future.length - 1];
    setFuture((f) => f.slice(0, -1));
    setHistory((h) => [...h, snapshot()]);
    restore(next);
  };
  const reset = () => commit(() => {
    setItems([]); // was: templateStickers(template, H) — stickers disabled for now
    setSettings({ bg: null, caption: '', showDate: true, location: '', font: null, borderW: null, radius: null, shadow: null });
    setPhotos((prev) => prev.map((p) => (p.filter === 'original' ? p : { ...p, filter: 'original', filtered: null })));
    setSelectedId(null);
  });

  const pickTemplate = (key) => commit(() => {
    setTemplate(key);
    setItems([]); // was: templateStickers(key, H) — stickers disabled for now
    setSelectedId(null);
  });

  const setPhotoFilter = (index, filterKey, all = false) => commit(() => {
    setPhotos((prev) =>
      prev.map((p, i) => (all || i === index ? { ...p, filter: filterKey, filtered: null } : p))
    );
  });

  const addSticker = (emoji) => commit(() => {
    const id = `n-${nodeId++}`;
    setItems((arr) => [...arr, { id, type: 'emoji', text: emoji, x: W / 2 - 14, y: H / 2, fontSize: 28, rotation: 0 }]);
    setSelectedId(id);
  });

  const addText = () => commit(() => {
    const id = `n-${nodeId++}`;
    setItems((arr) => [...arr, {
      id, type: 'text', text: 'our moment', x: W / 2 - 50, y: brandTop - 26, fontSize: 20,
      rotation: 0, fontFamily: font, fill: tpl.text,
    }]);
    setSelectedId(id);
  });

  const updateItem = (next) => commit(() => setItems((arr) => arr.map((it) => (it.id === next.id ? next : it))));
  const removeSelected = () => commit(() => {
    setItems((arr) => arr.filter((it) => it.id !== selectedId));
    setSelectedId(null);
  });
  const selectedItem = items.find((it) => it.id === selectedId);

  // attach transformer to the selected node
  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    const node = selectedId ? nodeRefs.current.get(selectedId) : null;
    tr.nodes(node ? [node] : []);
    tr.getLayer()?.batchDraw();
  }, [selectedId, items]);

  const registerRef = (id, node) => {
    if (node) nodeRefs.current.set(id, node);
  };

  const checkDeselect = (e) => {
    if (e.target === e.target.getStage() || e.target.getClassName() === 'Rect' || e.target.getClassName() === 'Image') {
      setSelectedId(null);
    }
  };

  const exportDataUrl = async () => {
    setSelectedId(null);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // logical W=400 -> ~1200px wide PNG
    return stageRef.current.toDataURL({ mimeType: 'image/png', pixelRatio: 1200 / (W * scale) });
  };

  const exportFile = async () => {
    const dataUrl = await exportDataUrl();
    const blob = await (await fetch(dataUrl)).blob();
    return new File([blob], `strip-${Date.now()}.png`, { type: 'image/png' });
  };

  const handleDownload = async () => {
    const dataUrl = await exportDataUrl();
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `ourverse-strip-${format(new Date(), 'yyyyMMdd-HHmm')}.png`;
    a.click();
  };

  const handleShare = async () => {
    try {
      const file = await exportFile();
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Our photo strip' });
      } else {
        await handleDownload();
        toast('Sharing not supported here. Downloaded instead');
      }
    } catch {
      /* user cancelled share */
    }
  };

  const handleSave = async () => {
    try {
      setBusy(true);
      const file = await exportFile();
      const res = await uploadFile(file, () => {});
      createStrip.mutate(
        {
          imageUrl: res.url,
          imagePublicId: res.publicId,
          template,
          filter: photos[0]?.filter || 'original',
          isShared,
        },
        { onSuccess: () => onSaved?.() }
      );
    } catch (e) {
      toast.error('Could not save the strip');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* top bar */}
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="icon-btn" aria-label="Back">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex gap-1">
          <button onClick={undo} disabled={!history.length} aria-label="Undo" className="icon-btn">
            <Undo2 className="w-4 h-4" />
          </button>
          <button onClick={redo} disabled={!future.length} aria-label="Redo" className="icon-btn">
            <Redo2 className="w-4 h-4" />
          </button>
          <button onClick={reset} aria-label="Reset" className="icon-btn">
            <RotateCcw className="w-4 h-4" />
          </button>
          {selectedId && (
            <button onClick={removeSelected} aria-label="Delete selected" className="icon-btn-danger">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* canvas */}
      <div ref={containerRef} className="flex justify-center w-48 mx-auto container">
        <div className="overflow-hidden" style={{ width: W * scale, height: H * scale }}>
          <Stage
            ref={stageRef}
            width={W * scale}
            height={H * scale}
            scaleX={scale}
            scaleY={scale}
            // Let touches on the canvas scroll the page: Konva cancels touch
            // events by default, which traps vertical scrolling on the strip.
            preventDefault={false}
            style={{ touchAction: 'pan-y' }}
            onMouseDown={checkDeselect}
            onTouchStart={checkDeselect}
          >
            <Layer>
              <Rect x={0} y={0} width={W} height={H} fill={bg} />
              {slots.map((slot, i) =>
                photos[i] ? (
                  <Group key={i}>
                    <Rect
                      x={slot.x - borderW}
                      y={slot.y - borderW}
                      width={slot.w + borderW * 2}
                      height={slot.h + borderW * 2}
                      fill={tpl.frame}
                      cornerRadius={radius + (borderW ? 2 : 0)}
                      shadowEnabled={shadow}
                      shadowColor="#000000"
                      shadowBlur={12}
                      shadowOpacity={0.16}
                      shadowOffsetY={4}
                    />
                    <SlotPhoto src={photos[i]?.filtered || photos[i]?.raw} slot={slot} radius={radius} />
                    <Rect
                      x={slot.x}
                      y={slot.y}
                      width={slot.w}
                      height={slot.h}
                      opacity={0}
                      onClick={() => setActivePhoto(i)}
                      onTap={() => setActivePhoto(i)}
                    />
                  </Group>
                ) : null
              )}

              {/* branding area */}
              <KText
                text={caption}
                x={margin}
                y={brandTop + 18}
                width={W - margin * 2}
                align="center"
                fontSize={26}
                fontFamily={tpl.brandFont}
                fill={tpl.text}
              />
              {settings.showDate && (
                <KText
                  text={format(new Date(), tpl.dateFormat)}
                  x={margin}
                  y={brandTop + 56}
                  width={W - margin * 2}
                  align="center"
                  fontSize={13}
                  fontFamily={font}
                  fill={tpl.text}
                  opacity={0.75}
                />
              )}
              {settings.location && (
                <KText
                  text={`📍 ${settings.location}`}
                  x={margin}
                  y={brandTop + 76}
                  width={W - margin * 2}
                  align="center"
                  fontSize={12}
                  fontFamily={font}
                  fill={tpl.text}
                  opacity={0.65}
                />
              )}

              {items.map((item) => (
                <FreeNode
                  key={item.id}
                  item={item}
                  isSelected={item.id === selectedId}
                  onSelect={() => setSelectedId(item.id)}
                  onChange={updateItem}
                  registerRef={registerRef}
                />
              ))}
              <Transformer
                ref={trRef}
                rotateEnabled
                enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
                anchorSize={8}
                anchorCornerRadius={4}
                borderStroke="#ec5a8d"
                anchorStroke="#ec5a8d"
                anchorFill="#ffffff"
              />
            </Layer>
          </Stage>
        </div>
      </div>

      {/* selected text editing */}
      {selectedItem?.type === 'text' && (
        <input
          className="input-field"
          value={selectedItem.text}
          onChange={(e) => updateItem({ ...selectedItem, text: e.target.value })}
          placeholder="Edit text"
        />
      )}

      {/* layout */}
      {/* <div>
        <SectionTitle>Layout</SectionTitle>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setCols(1)}
            className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition ${
              cols === 1
                ? 'border-accent text-accent bg-accent/10'
                : 'border-line/60 dark:border-white/10 text-content-muted hover:bg-accent/10'
            }`}
          >
            <Rows3 className="w-4 h-4" /> Strip (1×{initialPhotos.length})
          </button>
          <button
            onClick={() => setCols(2)}
            className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition ${
              cols === 2
                ? 'border-accent text-accent bg-accent/10'
                : 'border-line/60 dark:border-white/10 text-content-muted hover:bg-accent/10'
            }`}
          >
            <LayoutGrid className="w-4 h-4" /> Grid (2×{Math.ceil(initialPhotos.length / 2)})
          </button>
        </div>
      </div> */}

      {/* templates */}
      <div>
        <SectionTitle>Template</SectionTitle>
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {TEMPLATE_KEYS.map((key) => (
            <button
              key={key}
              onClick={() => pickTemplate(key)}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border-2 transition-all duration-200 ease-out-soft active:scale-95 ${
                template === key
                  ? 'border-line bg-accent-2/60 text-content shadow-soft'
                  : 'border-line/40 text-content-muted hover:border-line/70 hover:bg-accent-2/30'
              }`}
            >
              <span className="w-3 h-3 rounded-full border border-black/10" style={{ background: TEMPLATES[key].bg }} />
              {TEMPLATES[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* per-photo filters */}
      <div>
        <SectionTitle>Filter — photo {activePhoto + 1}</SectionTitle>
        <div className="flex gap-1.5 mb-2.5">
          {photos.map((p, i) => (
            <button
              key={i}
              onClick={() => setActivePhoto(i)}
              aria-label={`Select photo ${i + 1}`}
              className={`w-14 aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all duration-200 ease-out-soft ${
                i === activePhoto ? 'border-line shadow-soft' : 'border-transparent opacity-60 hover:opacity-90'
              }`}
            >
              <img src={p.filtered || p.raw} alt="" draggable={false} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
        <FilterBar
          value={photos[activePhoto]?.filter}
          onChange={(key) => setPhotoFilter(activePhoto, key)}
          previewSrc={photos[activePhoto]?.raw}
        />
        <button
          onClick={() => setPhotoFilter(activePhoto, photos[activePhoto]?.filter || 'original', true)}
          className="text-xs text-accent font-semibold mt-1.5 underline underline-offset-2"
        >
          Apply this filter to all photos
        </button>
      </div>

      {/* customization */}
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <SectionTitle>Caption</SectionTitle>
          <input
            className="input-field"
            placeholder={tpl.brand}
            value={settings.caption}
            onChange={(e) => setSettings((s) => ({ ...s, caption: e.target.value }))}
          />
        </div>
        <div>
          <SectionTitle>Font</SectionTitle>
          <Select
            value={font}
            onChange={(v) => commit(() => setSettings((s) => ({ ...s, font: v })))}
            options={FONT_OPTIONS}
            dropUp
          />
        </div>
        <div>
          <SectionTitle>Location</SectionTitle>
          <input
            className="input-field"
            placeholder="Optional"
            value={settings.location}
            onChange={(e) => setSettings((s) => ({ ...s, location: e.target.value }))}
          />
        </div>
        {/* Background / border / corners / shadow / date controls are parked
            for now — flip `false` to `true` to bring any of them back. The
            template defaults still apply. */}
        {false && (
        <div className="col-span-2">
          <SectionTitle>Background</SectionTitle>
          <div className="flex gap-2 flex-wrap items-center">
            {BG_SWATCHES.map((c) => (
              <button
                key={c}
                onClick={() => commit(() => setSettings((s) => ({ ...s, bg: c })))}
                aria-label={`Background ${c}`}
                className={`w-8 h-8 rounded-full border border-black/10 ${bg === c ? 'ring-2 ring-accent ring-offset-2 ring-offset-surface-2' : ''}`}
                style={{ background: c }}
              />
            ))}
            <button
              onClick={() => commit(() => setSettings((s) => ({ ...s, bg: null })))}
              className="text-xs text-content-muted underline underline-offset-2"
            >
              Template default
            </button>
          </div>
        </div>
        )}
        {false && (
        <div>
          <SectionTitle>Border — {borderW}px</SectionTitle>
          <input
            type="range" min="0" max="16" value={borderW}
            className="w-full accent-[rgb(var(--accent))]"
            onChange={(e) => setSettings((s) => ({ ...s, borderW: Number(e.target.value) }))}
          />
        </div>
        )}
        {false && (
        <div>
          <SectionTitle>Corners — {radius}px</SectionTitle>
          <input
            type="range" min="0" max="24" value={radius}
            className="w-full accent-[rgb(var(--accent))]"
            onChange={(e) => setSettings((s) => ({ ...s, radius: Number(e.target.value) }))}
          />
        </div>
        )}
        <div className="col-span-2 flex items-center gap-4">
          {false && (
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 accent-[rgb(var(--accent))]"
              checked={shadow}
              onChange={(e) => setSettings((s) => ({ ...s, shadow: e.target.checked }))}
            />
            Photo shadow
          </label>
          )}
          {false && (
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 accent-[rgb(var(--accent))]"
              checked={settings.showDate}
              onChange={(e) => setSettings((s) => ({ ...s, showDate: e.target.checked }))}
            />
            <CalendarDays className="w-3.5 h-3.5" /> Date
          </label>
          )}
          {/* <button onClick={addText} className="flex items-center gap-1.5 text-sm text-accent font-semibold ml-auto">
            <Type className="w-4 h-4" /> Add text
          </button> */}
        </div>
        {/* <div className="col-span-2">
          <SectionTitle>Stickers — tap to add, then drag / resize / rotate</SectionTitle>
          <div className="flex gap-1 flex-wrap">
            {STICKER_SET.map((emoji) => (
              <button
                key={emoji}
                onClick={() => addSticker(emoji)}
                className="w-9 h-9 rounded-xl text-xl hover:bg-accent/10 transition"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div> */}
      </div>

      {/* export */}
      <div className="grid grid-cols-3 gap-2 pt-2">
        <motion.button whileTap={{ scale: 0.96 }} onClick={handleDownload} className="btn-secondary !py-3" disabled={busy}>
          <Download className="w-4 h-4" /> PNG
        </motion.button>
        <motion.button whileTap={{ scale: 0.96 }} onClick={handleShare} className="btn-secondary !py-3" disabled={busy}>
          <Share2 className="w-4 h-4" /> Share
        </motion.button>
        <motion.button whileTap={{ scale: 0.96 }} onClick={handleSave} className="btn-primary !py-3" disabled={busy || createStrip.isPending}>
          <Save className="w-4 h-4" /> {busy || createStrip.isPending ? 'Saving...' : 'Save'}
        </motion.button>
      </div>
    </div>
  );
};

export default StripEditor;
