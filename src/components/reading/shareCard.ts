import QRCode from 'qrcode';

/** Build a 1080x1920 IG-story share card: photo + title + excerpt + QR + URL. */
export async function buildShareCard(opts: {
  title: string;
  excerpt: string;
  photo?: string;
  url: string;
}): Promise<Blob> {
  const W = 1080;
  const H = 1920;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#070707';
  ctx.fillRect(0, 0, W, H);

  const areaH = Math.round(H * 0.58);
  if (opts.photo) {
    try {
      const img = await loadImg(opts.photo);
      const s = Math.max(W / img.width, areaH / img.height);
      const dw = img.width * s;
      const dh = img.height * s;
      ctx.drawImage(img, (W - dw) / 2, (areaH - dh) / 2, dw, dh);
    } catch {
      /* photo failed: keep the dark plate */
    }
  }
  const g = ctx.createLinearGradient(0, areaH * 0.35, 0, areaH + 40);
  g.addColorStop(0, 'rgba(7,7,7,0)');
  g.addColorStop(1, 'rgba(7,7,7,0.94)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, areaH + 40);

  // wordmark
  ctx.fillStyle = '#BDB8B0';
  ctx.font = '500 26px Helvetica, Arial, sans-serif';
  ctx.fillText('G. STUDIO · WRITTEN WORD', 64, 96);

  // title
  ctx.fillStyle = '#F2EFE9';
  ctx.font = '300 78px Helvetica, Arial, sans-serif';
  let y = Math.round(H * 0.635);
  y = wrap(ctx, opts.title, 64, y, W - 128, 88);

  // vermilion rule
  ctx.fillStyle = '#D43522';
  ctx.fillRect(64, y + 26, 96, 6);
  y += 92;

  // excerpt
  ctx.fillStyle = '#C9C4BC';
  ctx.font = 'italic 36px Georgia, "Times New Roman", serif';
  y = wrap(ctx, opts.excerpt, 64, y, W - 128, 52, 5);

  // QR + url
  const qrUrl = await QRCode.toDataURL(opts.url, {
    margin: 1,
    width: 220,
    color: { dark: '#F2EFE9', light: '#070707' },
  });
  const qr = await loadImg(qrUrl);
  const qs = 210;
  ctx.drawImage(qr, W - 64 - qs, H - 64 - qs, qs, qs);
  ctx.fillStyle = '#96918A';
  ctx.font = '28px "Courier New", monospace';
  const urlLines = wrap(ctx, opts.url.replace(/^https?:\/\//, ''), 64, H - 150, W - 64 - qs - 48, 36, 2);
  ctx.fillStyle = '#6E6A63';
  ctx.font = '26px Helvetica, Arial, sans-serif';
  ctx.fillText('TIRAHIN ANG QR O I-TYPE ANG LINK', 64, urlLines);

  return await new Promise<Blob>((res) => c.toBlob((b) => res(b!), 'image/jpeg', 0.9));
}

export function excerptOf(body: string[], max = 240): string {
  const t = body.slice(0, 2).join(' ');
  return t.length > max ? t.slice(0, max).replace(/\s+\S*$/, '') + '…' : t;
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}

function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  lineH: number,
  maxLines = 99
): number {
  const words = text.split(/\s+/);
  let line = '';
  let lines = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y);
      y += lineH;
      lines++;
      if (lines >= maxLines) {
        ctx.fillText(line.replace(/[,.;]\s*$/, '') + '…', x, y);
        return y + lineH;
      }
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineH;
  }
  return y;
}