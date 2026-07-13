import { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import toast from 'react-hot-toast';
import { Download, Share2 } from 'lucide-react';

// QR that opens the site. Ink-on-white keeps it scannable in both themes and
// on paper; level "H" (30% error correction) is what makes room for the heart
// logo punched into the middle (excavate clears the modules behind it).
const EXPORT_QR = 560;
const INK = '#1a151f';

const logoFor = (size) => ({
  src: '/favicon.svg',
  width: Math.round(size * 0.21),
  height: Math.round(size * 0.21),
  excavate: true,
});

const ShareQrCard = () => {
  const url = window.location.origin;
  const exportWrapRef = useRef(null);
  const [busy, setBusy] = useState(false);

  // Branded card PNG: warm-white, ink border, QR, wordmark + address.
  const composePng = async () => {
    await document.fonts.ready;
    const qr = exportWrapRef.current?.querySelector('canvas');
    const W = 720;
    const H = 780;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fffdf8';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(7, 7, W - 14, H - 14, 30);
      ctx.stroke();
    } else {
      ctx.strokeRect(7, 7, W - 14, H - 14);
    }
    ctx.drawImage(qr, (W - EXPORT_QR) / 2, 52, EXPORT_QR, EXPORT_QR);
    ctx.textAlign = 'center';
    ctx.fillStyle = INK;
    ctx.font = '700 42px "Space Grotesk", sans-serif';
    ctx.fillText('OUR UNIVERSE', W / 2, 52 + EXPORT_QR + 62);
    ctx.fillStyle = '#6b6560';
    ctx.font = '600 23px "Quicksand", sans-serif';
    ctx.fillText(window.location.host, W / 2, 52 + EXPORT_QR + 102);
    return c;
  };

  const downloadPng = async () => {
    const c = await composePng();
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = 'ourverse-qr.png';
    a.click();
  };

  const handleShare = async () => {
    try {
      setBusy(true);
      const c = await composePng();
      const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
      const file = new File([blob], 'ourverse-qr.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Ourverse', text: 'Scan to open our universe 💗' });
      } else {
        await downloadPng();
        toast('Sharing not supported here — downloaded instead');
      }
    } catch {
      /* user cancelled share */
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="bg-white border-2 border-line rounded-xl shadow-soft p-2.5">
        <QRCodeCanvas
          value={url}
          size={188}
          marginSize={2}
          level="H"
          fgColor={INK}
          bgColor="#ffffff"
          imageSettings={logoFor(188)}
        />
      </div>
      <p className="text-xs text-content-muted text-center max-w-[17rem]">
        Scanning this opens Ourverse — send it to your partner, or print it and stick it somewhere sweet.
      </p>
      <div className="flex gap-2.5">
        <button onClick={handleShare} disabled={busy} className="btn-primary !py-2 text-sm">
          <Share2 className="w-4 h-4" /> Share
        </button>
        <button onClick={downloadPng} disabled={busy} className="btn-secondary !py-2 text-sm">
          <Download className="w-4 h-4" /> Save PNG
        </button>
      </div>
      {/* hidden hi-res twin — the exported image is drawn from this canvas */}
      <div ref={exportWrapRef} aria-hidden className="absolute -left-[9999px] top-0">
        <QRCodeCanvas
          value={url}
          size={EXPORT_QR}
          marginSize={2}
          level="H"
          fgColor={INK}
          bgColor="#ffffff"
          imageSettings={logoFor(EXPORT_QR)}
        />
      </div>
    </div>
  );
};

export default ShareQrCard;
