import { BRAND_LOGO_PATH } from '../data/constants';

export interface ImsakiyahPosterRow {
  hari: number;
  tanggal: string;
  imsak: string;
  subuh: string;
  dzuhur: string;
  ashar: string;
  buka: string;
  isya: string;
}

const POSTER_W = 1080;
const POSTER_H = 1620;
const BORDER_W = 12;
const OUTER_RADIUS = 28;

const COLS = {
  hari: 85,
  tanggal: 225,
  imsak: 385,
  subuh: 515,
  dzuhur: 645,
  ashar: 775,
  buka: 905,
  isya: 1015,
} as const;

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => resolve(null), 4000);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  startSize: number,
  minSize: number,
  weight: string,
  color: string
) {
  let size = startSize;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  while (size > minSize) {
    ctx.font = `${weight} ${size}px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 1;
  }
  ctx.font = `${weight} ${size}px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif`;
  ctx.fillText(text, x, y, maxWidth);
}

/**
 * Draws a crisp, fixed-resolution 1080x1620 PNG poster for Jadwal Imsakiyah 30 Hari.
 */
export async function generateImsakiyahPosterCanvas(
  cityName: string,
  rows: ImsakiyahPosterRow[],
  timezoneLabel = 'Waktu Setempat',
  methodLabel = 'Metode setempat'
): Promise<HTMLCanvasElement> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if webfont promise rejects
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = POSTER_W;
  canvas.height = POSTER_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // Outer backdrop
  ctx.fillStyle = '#F7F1E5';
  ctx.fillRect(0, 0, POSTER_W, POSTER_H);

  // Clip inner rounded poster area
  ctx.save();
  drawRoundedRectPath(ctx, BORDER_W / 2, BORDER_W / 2, POSTER_W - BORDER_W, POSTER_H - BORDER_W, OUTER_RADIUS);
  ctx.clip();

  // Base cream fill
  ctx.fillStyle = '#F7F1E5';
  ctx.fillRect(0, 0, POSTER_W, POSTER_H);

  // ---- 1. Header Poster (y: 0 -> 250) ----
  ctx.fillStyle = '#1F6352';
  ctx.fillRect(0, 0, POSTER_W, 250);

  // Subtle decorative emerald highlight band
  const headerGrad = ctx.createLinearGradient(0, 0, POSTER_W, 250);
  headerGrad.addColorStop(0, '#1D5C4C');
  headerGrad.addColorStop(0.5, '#257360');
  headerGrad.addColorStop(1, '#1A5445');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, POSTER_W, 250);

  // Ivory rounded logo box (x: 50, y: 45, 160x160)
  ctx.fillStyle = '#FCF9F2';
  drawRoundedRectPath(ctx, 50, 45, 160, 160, 26);
  ctx.fill();

  const logoImg = await loadImageSafe(BRAND_LOGO_PATH);
  if (logoImg && logoImg.naturalWidth > 0 && logoImg.naturalHeight > 0) {
    const pad = 16;
    const boxW = 160 - pad * 2;
    const boxH = 160 - pad * 2;
    const ratio = Math.min(boxW / logoImg.naturalWidth, boxH / logoImg.naturalHeight);
    const drawW = logoImg.naturalWidth * ratio;
    const drawH = logoImg.naturalHeight * ratio;
    const drawX = 50 + (160 - drawW) / 2;
    const drawY = 45 + (160 - drawH) / 2;
    ctx.drawImage(logoImg, drawX, drawY, drawW, drawH);
  } else {
    ctx.fillStyle = '#1F6352';
    ctx.font = '800 22px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LENTERA', 130, 114);
    ctx.fillText('IBRAHIM', 130, 140);
  }

  // Header typography (x: 240, maxWidth: 790)
  drawFittedText(
    ctx,
    `Jadwal Imsakiyah 30 Hari (${cityName})`,
    240,
    92,
    790,
    38,
    26,
    '800',
    '#FFFFFF'
  );
  drawFittedText(
    ctx,
    'Ramadhan 1448 H • 8 Februari – 9 Maret 2027',
    240,
    144,
    790,
    24,
    18,
    '700',
    '#FCD34D'
  );
  drawFittedText(
    ctx,
    `Metode ${methodLabel} • ${timezoneLabel}`,
    240,
    186,
    790,
    20,
    16,
    '600',
    'rgba(255, 255, 255, 0.9)'
  );

  // ---- 2. Column Header Bar (y: 265, h: 52) ----
  ctx.fillStyle = '#E6F2EC';
  ctx.fillRect(0, 265, POSTER_W, 52);
  ctx.strokeStyle = '#BDD7CA';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 265);
  ctx.lineTo(POSTER_W, 265);
  ctx.moveTo(0, 317);
  ctx.lineTo(POSTER_W, 317);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 18px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
  const headY = 291;

  ctx.fillStyle = '#1F6352';
  ctx.fillText('HARI', COLS.hari, headY);
  ctx.fillStyle = '#1C2B25';
  ctx.fillText('TANGGAL', COLS.tanggal, headY);
  ctx.fillStyle = '#1F6352';
  ctx.fillText('IMSAK', COLS.imsak, headY);
  ctx.fillStyle = '#1C2B25';
  ctx.fillText('SUBUH', COLS.subuh, headY);
  ctx.fillText('DZUHUR', COLS.dzuhur, headY);
  ctx.fillText('ASHAR', COLS.ashar, headY);
  ctx.fillStyle = '#D97706';
  ctx.fillText('BUKA', COLS.buka, headY);
  ctx.fillStyle = '#1C2B25';
  ctx.fillText('ISYA', COLS.isya, headY);

  // ---- 3. 30 Data Rows (y: 320 -> 1520, row height: 40) ----
  const rowH = 40;
  const startY = 320;
  const maxRows = Math.min(30, rows.length);

  for (let i = 0; i < maxRows; i++) {
    const row = rows[i];
    const y = startY + i * rowH;
    const centerY = y + rowH / 2;

    // Alternating row fill
    ctx.fillStyle = i % 2 === 0 ? '#FCF9F2' : '#F2EBDD';
    ctx.fillRect(0, y, POSTER_W, rowH);

    // Subtle divider line
    ctx.strokeStyle = '#E2D8C3';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, y + rowH);
    ctx.lineTo(POSTER_W - 20, y + rowH);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // HARI
    ctx.font = '800 20px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = '#1F6352';
    ctx.fillText(String(row.hari), COLS.hari, centerY);

    // TANGGAL
    ctx.font = '600 18.5px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = '#374151';
    ctx.fillText(row.tanggal, COLS.tanggal, centerY);

    // IMSAK (bold emerald)
    ctx.font = '800 20px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = '#1F6352';
    ctx.fillText(row.imsak, COLS.imsak, centerY);

    // SUBUH, DZUHUR, ASHAR
    ctx.font = '600 20px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = '#1C2B25';
    ctx.fillText(row.subuh, COLS.subuh, centerY);
    ctx.fillText(row.dzuhur, COLS.dzuhur, centerY);
    ctx.fillText(row.ashar, COLS.ashar, centerY);

    // BUKA (bold warm orange)
    ctx.font = '800 20px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = '#D97706';
    ctx.fillText(row.buka, COLS.buka, centerY);

    // ISYA
    ctx.font = '600 20px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = '#1C2B25';
    ctx.fillText(row.isya, COLS.isya, centerY);
  }

  // ---- 4. Footer Watermark (y: 1545 -> 1620) ----
  ctx.fillStyle = '#EAE0CC';
  ctx.fillRect(0, 1545, POSTER_W, 75);
  ctx.strokeStyle = '#D8CCB4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 1545);
  ctx.lineTo(POSTER_W, 1545);
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.font = '700 20px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
  ctx.fillStyle = '#1F6352';
  ctx.textAlign = 'left';
  ctx.fillText('Sumber: Aplikasi Lentera Ibrahim', 50, 1582);

  ctx.textAlign = 'right';
  ctx.fillText('Semoga Ramadhan 1448 H Penuh Berkah', 1030, 1582);

  ctx.restore();

  // Crisp outer rounded emerald border (12px)
  ctx.strokeStyle = '#1F6352';
  ctx.lineWidth = BORDER_W;
  drawRoundedRectPath(ctx, BORDER_W / 2, BORDER_W / 2, POSTER_W - BORDER_W, POSTER_H - BORDER_W, OUTER_RADIUS);
  ctx.stroke();

  return canvas;
}
