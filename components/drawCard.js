'use client';
import QRCode from 'qrcode';
import { ORG, PRESIDENT } from '../lib/config';

// Portrait ID card, 54 × 86 mm ratio, drawn at high resolution so it stays sharp when saved.
export const W = 1080;
export const H = 1712;

const C = {
  plum900: '#22041c', plum800: '#2a0622', plum700: '#3d0a32', plum600: '#561047', plum500: '#74195f',
  gold: '#f6c453', goldDeep: '#d99a1e', goldSoft: '#fbe3a1', cream: '#fdf3dc', muted: '#c9a9bf',
};
const SANS = '"Noto Sans Tamil", system-ui, sans-serif';
const SERIF = 'Cinzel, Georgia, serif';

const imgCache = new Map();
function loadImg(src) {
  if (!src) return Promise.resolve(null);
  if (!imgCache.has(src)) {
    imgCache.set(src, new Promise((res) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => { imgCache.delete(src); res(null); };
      im.src = src;
    }));
  }
  return imgCache.get(src);
}

export async function prepare(person) {
  await Promise.all([
    document.fonts.load(`700 60px Cinzel`), document.fonts.load(`600 60px Cinzel`),
    document.fonts.load(`400 40px "Noto Sans Tamil"`, 'அ'), document.fonts.load(`700 40px "Noto Sans Tamil"`, 'அ'),
    document.fonts.load(`800 40px "Noto Sans Tamil"`, 'அ'),
  ]).catch(() => {});
  const [logo, sheelu, mandala, laurel, ribbon, photo] = await Promise.all([
    loadImg('/img/ats-logo.webp'), loadImg('/img/sheelu.webp'), loadImg('/img/mandala.webp'),
    loadImg('/img/laurel.webp'), loadImg('/img/ribbon.webp'), loadImg(person.photo),
  ]);
  const verifyUrl = `${window.location.origin}/v/${encodeURIComponent(person.id)}`;
  const qr = document.createElement('canvas');
  await QRCode.toCanvas(qr, verifyUrl, { margin: 0, width: 600, errorCorrectionLevel: 'M', color: { dark: C.plum900, light: '#ffffff' } });
  return { logo, sheelu, mandala, laurel, ribbon, photo, qr, verifyUrl };
}

/* ---------- helpers ---------- */
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function fit(ctx, text, maxW, size, weight, family) {
  let s = size;
  do { ctx.font = `${weight} ${s}px ${family}`; s -= 2; } while (ctx.measureText(text).width > maxW && s > 20);
  return s + 2;
}
function spaced(ctx, text, x, y, spacing) {
  // centred text with letter spacing
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let cx = x - total / 2;
  const align = ctx.textAlign; ctx.textAlign = 'left';
  chars.forEach((c, i) => { ctx.fillText(c, cx, y); cx += widths[i] + spacing; });
  ctx.textAlign = align;
}
function foil(ctx, y0, y1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#fff3c4'); g.addColorStop(0.45, C.gold); g.addColorStop(0.55, '#e7a92c'); g.addColorStop(1, '#fbe3a1');
  return g;
}
function cover(ctx, im, x, y, w, h) {
  const s = Math.max(w / im.width, h / im.height);
  const sw = w / s, sh = h / s;
  ctx.drawImage(im, (im.width - sw) / 2, Math.max(0, (im.height - sh) * 0.3), sw, sh, x, y, w, h);
}
function noPhoto(ctx, x, y, w, h) {
  // simple person silhouette where the passport photo will go
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, C.plum600); g.addColorStop(1, C.plum800);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const cx = x + w / 2, u = Math.min(w, h);
  ctx.fillStyle = 'rgba(251,227,161,0.55)';
  ctx.beginPath(); ctx.arc(cx, y + h * 0.4, u * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx, y + h * 0.4 + u * 0.62, u * 0.38, u * 0.34, 0, Math.PI, 0); ctx.fill();
}
function fmtDate(s) {
  const iso = String(s || '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) s = `${iso[2]}/${iso[3]}/${iso[1]}`;
  const m = String(s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (!m) return s ? String(s).split(' ')[0] : '';
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m[1] - 1];
  return `${+m[2]} ${mon} ${m[3]}`;
}
function header(ctx, a, { y = 56, logo = 190, ring = false }) {
  const sx = W - 60 - 176;
  if (ring) {
    // gold rings behind logo and president for the volunteer card
    [[60 + logo / 2, y + logo / 2, logo / 2 + 10], [sx + 88, y + 92, 104]].forEach(([cx, cy, r]) => {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(246,196,83,0.08)'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = foil(ctx, cy - r, cy + r); ctx.stroke();
    });
  }
  if (a.logo) ctx.drawImage(a.logo, 60, y, logo, logo);
  if (a.sheelu) ctx.drawImage(a.sheelu, sx, y - 8, 176, 193);
  ctx.textAlign = 'center';
  ctx.fillStyle = ring ? foil(ctx, y + 30, y + 120) : C.gold;
  ctx.font = `700 46px ${SERIF}`;
  spaced(ctx, 'AMEERAGA', W / 2, y + 66, 4);
  spaced(ctx, 'TAMIL SANGAM', W / 2, y + 120, 4);
  ctx.fillStyle = C.goldSoft;
  ctx.font = `600 30px ${SANS}`;
  ctx.fillText(ORG.ta, W / 2, y + 172);
}

// Mandala pattern faded out towards its edges, so no square edge shows.
function mandala(ctx, im, cx, cy, size, alpha) {
  if (!im) return;
  const off = document.createElement('canvas');
  off.width = off.height = Math.round(size);
  const o = off.getContext('2d');
  const h = size * (im.height / im.width);
  o.drawImage(im, 0, (size - h) / 2, size, h);
  o.globalCompositeOperation = 'destination-in';
  const g = o.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.6, 'rgba(0,0,0,0.8)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  o.fillStyle = g; o.fillRect(0, 0, size, size);
  ctx.save(); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = 'lighter';
  ctx.drawImage(off, cx - size / 2, cy - size / 2);
  ctx.restore();
}

// Middle line of the cream band in /img/ribbon.webp (900 × 198), measured from the image:
// y/198 as a smooth curve of x/900. The role text follows this line, so it bends with the ribbon.
const RIBBON_CURVE = [-35.3092, 73.1158, -50.2072, 12.826, -0.4294];
const RIBBON_FROM = 232, RIBBON_TO = 712; // usable part of the band, in image pixels
const ribbonY = (x) => RIBBON_CURVE.reduce((acc, c) => acc * (x / 900) + c, 0) * 198;

function ribbonText(ctx, text, rx, ry, k) {
  // sample the curve (in card pixels) and measure its length
  const pts = [];
  for (let x = RIBBON_FROM; x <= RIBBON_TO; x += 2) pts.push([rx + x * k, ry + ribbonY(x) * k]);
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = len[len.length - 1];
  const at = (d) => {
    let i = 1;
    while (i < len.length - 1 && len[i] < d) i++;
    const t = (d - len[i - 1]) / (len[i] - len[i - 1] || 1);
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, a: Math.atan2(y1 - y0, x1 - x0) };
  };

  // largest size that fits the band, with a little letter spacing
  const chars = [...text];
  let size = 50, gap, widths, width;
  do {
    ctx.font = `700 ${size}px ${SERIF}`;
    gap = size * 0.08;
    widths = chars.map((c) => ctx.measureText(c).width);
    width = widths.reduce((a2, b) => a2 + b, 0) + gap * (chars.length - 1);
    size -= 1;
  } while (width > total * 0.96 && size > 20);

  ctx.save();
  ctx.fillStyle = C.plum700;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let d = (total - width) / 2;
  chars.forEach((c, i) => {
    const { x, y, a: ang } = at(d + widths[i] / 2);
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillText(c, 0, 2); ctx.restore();
    d += widths[i] + gap;
  });
  ctx.restore();
}

/* ---------- MEMBER ---------- */
function memberBg(ctx, a) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, C.plum600); g.addColorStop(0.5, C.plum700); g.addColorStop(1, C.plum900);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  mandala(ctx, a.mandala, W / 2, 1000, 1300, 0.22);
  // single thin gold frame
  ctx.lineWidth = 6; ctx.strokeStyle = C.gold; rr(ctx, 26, 26, W - 52, H - 52, 44); ctx.stroke();
}

function memberFront(ctx, p, a) {
  memberBg(ctx, a);
  header(ctx, a, {});
  ctx.fillStyle = C.gold; ctx.fillRect(120, 300, W - 240, 3);

  ctx.fillStyle = C.goldSoft; ctx.font = `600 34px ${SERIF}`;
  spaced(ctx, 'MEMBERSHIP CARD', W / 2, 362, 6);
  ctx.font = `500 30px ${SANS}`; ctx.fillStyle = C.muted;
  ctx.fillText('உறுப்பினர் அட்டை', W / 2, 408);

  const pw = 500, ph = 625, px = (W - pw) / 2, py = 450;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
  rr(ctx, px - 12, py - 12, pw + 24, ph + 24, 34); ctx.fillStyle = C.gold; ctx.fill();
  ctx.restore();
  ctx.save(); rr(ctx, px, py, pw, ph, 24); ctx.clip();
  if (a.photo) cover(ctx, a.photo, px, py, pw, ph); else noPhoto(ctx, px, py, pw, ph);
  ctx.restore();

  ctx.fillStyle = C.cream; ctx.textAlign = 'center';
  fit(ctx, p.name, W - 160, 76, 800, SANS);
  ctx.fillText(p.name, W / 2, 1186);

  // designation pill
  ctx.font = `700 36px ${SANS}`;
  const label = 'உறுப்பினர் · MEMBER';
  const lw = ctx.measureText(label).width + 90;
  rr(ctx, (W - lw) / 2, 1226, lw, 78, 39);
  ctx.fillStyle = 'rgba(246,196,83,0.14)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = C.gold; ctx.stroke();
  ctx.fillStyle = C.gold; ctx.fillText(label, W / 2, 1278);

  if (p.emirate) {
    ctx.fillStyle = C.muted; ctx.font = `500 38px ${SANS}`;
    ctx.fillText(p.emirate, W / 2, 1380);
  }

  // bottom band with card ID
  ctx.save(); rr(ctx, 26, 1540, W - 52, H - 1540 - 26, [0, 0, 44, 44]); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(0, 1540, W, H);
  ctx.restore();
  ctx.fillStyle = C.gold; ctx.fillRect(26, 1540, W - 52, 3);
  ctx.fillStyle = C.gold; ctx.font = `700 50px ${SERIF}`;
  spaced(ctx, p.id, W / 2, 1625, 5);
}

/* ---------- VOLUNTEER (the grand one) ---------- */
function volunteerBg(ctx, a, glow = 0.5) {
  const g = ctx.createRadialGradient(W / 2, H * 0.42, 60, W / 2, H * 0.45, H * 0.75);
  g.addColorStop(0, '#5a1049'); g.addColorStop(0.55, '#2a0622'); g.addColorStop(1, '#0d010a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  mandala(ctx, a.mandala, W / 2, 790, 1500, glow);
  // double gold foil frame with corner jewels
  ctx.lineWidth = 10; ctx.strokeStyle = foil(ctx, 0, H); rr(ctx, 22, 22, W - 44, H - 44, 46); ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = C.goldDeep; rr(ctx, 46, 46, W - 92, H - 92, 32); ctx.stroke();
  [[46, 46], [W - 46, 46], [46, H - 46], [W - 46, H - 46]].forEach(([x, y]) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = foil(ctx, -18, 18); ctx.fillRect(-16, -16, 32, 32);
    ctx.fillStyle = C.plum500; ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  });
}

function volunteerFront(ctx, p, a) {
  volunteerBg(ctx, a);
  header(ctx, a, { y: 74, logo: 176, ring: true });

  // VOLUNTEER title with glow
  ctx.save();
  ctx.shadowColor = 'rgba(246,196,83,0.55)'; ctx.shadowBlur = 30;
  ctx.fillStyle = foil(ctx, 300, 400); ctx.font = `700 100px ${SERIF}`;
  spaced(ctx, 'VOLUNTEER', W / 2, 390, 10);
  ctx.restore();
  ctx.fillStyle = C.goldSoft; ctx.font = `700 40px ${SANS}`;
  ctx.fillText('தன்னார்வலர்', W / 2, 446);

  // photo in the gold laurel
  const lw = 660, s = lw / 360, lx = (W - lw) / 2, ly = 476;
  const cx = lx + 179.5 * s, cy = ly + 162.5 * s, r = 113 * s;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
  if (a.laurel) ctx.drawImage(a.laurel, lx, ly, lw, 372 * s);
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  if (a.photo) cover(ctx, a.photo, cx - r, cy - r * 1.12, r * 2, r * 2.5);
  else noPhoto(ctx, cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = foil(ctx, cy - r, cy + r);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();

  // name
  ctx.textAlign = 'center';
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  ctx.fillStyle = C.cream; fit(ctx, p.name, W - 200, 80, 800, SANS);
  ctx.fillText(p.name, W / 2, 1250);
  ctx.restore();

  // role on the ribbon, bent along the ribbon's own curve
  const rw = 900, rh = rw * (198 / 900), rx = (W - rw) / 2, ry = 1284;
  if (a.ribbon) ctx.drawImage(a.ribbon, rx, ry, rw, rh);
  ribbonText(ctx, p.role.toUpperCase(), rx, ry, rw / 900);

  if (p.emirate) {
    ctx.fillStyle = C.goldSoft; ctx.font = `500 38px ${SANS}`;
    ctx.fillText(p.emirate, W / 2, 1546);
  }
  // ID plate
  ctx.font = `700 46px ${SERIF}`;
  const tw = ctx.measureText(p.id).width + 120;
  rr(ctx, (W - tw) / 2, 1576, tw, 74, 37);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = foil(ctx, 1576, 1650); ctx.stroke();
  ctx.fillStyle = foil(ctx, 1590, 1640); spaced(ctx, p.id, W / 2, 1630, 5);
}

/* ---------- BACK (both, styled per kind) ---------- */
// No name (it is on the front) and no phone number or address: the card is shown and shared.
function back(ctx, p, a) {
  const grand = p.kind === 'volunteer';
  grand ? volunteerBg(ctx, a, 0.22) : memberBg(ctx, a);

  // small header
  if (a.logo) ctx.drawImage(a.logo, 90, 90, 130, 130);
  ctx.textAlign = 'left';
  ctx.fillStyle = grand ? foil(ctx, 100, 200) : C.gold;
  ctx.font = `700 44px ${SERIF}`;
  ctx.fillText(grand ? 'ATS VOLUNTEER' : 'ATS MEMBER', 250, 150);
  ctx.fillStyle = C.muted; ctx.font = `500 28px ${SANS}`;
  ctx.fillText(`${ORG.name} · ${grand ? 'தன்னார்வலர்' : 'உறுப்பினர்'}`, 250, 196);
  ctx.fillStyle = grand ? foil(ctx, 258, 264) : C.gold; ctx.fillRect(90, 260, W - 180, 3);

  // details as tiles: wide ones take a full row, the rest pair up
  const items = [
    { k: 'பணி · Role', v: grand ? p.role : '', wide: true },
    { k: 'அமீரகம் · Emirate', v: p.emirate },
    { k: 'இரத்த வகை · Blood group', v: p.blood, big: true },
    { k: 'பிறந்த தேதி · Date of birth', v: fmtDate(p.dob) },
    { k: grand ? 'சேர்ந்த நாள் · Joined' : 'சேர்ந்த நாள் · Member since', v: fmtDate(p.joined) },
  ].filter((it) => it.v);
  const rows = [];
  items.forEach((it) => {
    const last = rows[rows.length - 1];
    if (!it.wide && last && last.length === 1 && !last[0].wide) last.push(it); else rows.push([it]);
  });
  // a lone half tile at the end stretches to full width
  const x0 = 90, full = W - 180, gutter = 24, th = 132;
  let y = 300;
  rows.forEach((row) => {
    const w = row.length === 2 ? (full - gutter) / 2 : full;
    row.forEach((it, n) => {
      const x = x0 + n * (w + gutter);
      rr(ctx, x, y, w, th, 22);
      ctx.fillStyle = grand ? 'rgba(246,196,83,0.07)' : 'rgba(0,0,0,0.22)'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(246,196,83,0.35)'; ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = C.muted; ctx.font = `500 25px ${SANS}`;
      ctx.fillText(it.k, x + 26, y + 44);
      ctx.fillStyle = it.big ? C.gold : C.cream;
      fit(ctx, it.v, w - 52, it.big ? 50 : 42, 700, SANS);
      ctx.fillText(it.v, x + 26, y + 104);
    });
    y += th + 20;
  });

  // card ID plate
  ctx.textAlign = 'center';
  ctx.font = `700 46px ${SERIF}`;
  const idw = ctx.measureText(p.id).width + 130, idy = y + 30;
  rr(ctx, (W - idw) / 2, idy, idw, 76, 38);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = grand ? foil(ctx, idy, idy + 76) : C.gold; ctx.stroke();
  ctx.fillStyle = grand ? foil(ctx, idy + 14, idy + 62) : C.gold;
  spaced(ctx, p.id, W / 2, idy + 54, 5);

  // QR code on a white tile
  const q = 400, qx = (W - q) / 2, top = idy + 76, qy = Math.round(top + (1572 - top - (q + 56)) / 2 + 28);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
  rr(ctx, qx - 28, qy - 28, q + 56, q + 56, 30); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
  if (grand) { ctx.lineWidth = 6; ctx.strokeStyle = foil(ctx, qy, qy + q); rr(ctx, qx - 28, qy - 28, q + 56, q + 56, 30); ctx.stroke(); }
  ctx.drawImage(a.qr, qx, qy, q, q);

  ctx.fillStyle = C.goldSoft; ctx.font = `600 30px ${SANS}`;
  ctx.fillText('சரிபார்க்க ஸ்கேன் செய்யவும் · Scan to verify', W / 2, 1612);
  ctx.fillStyle = C.muted; ctx.font = `400 24px ${SANS}`;
  ctx.fillText(`${PRESIDENT.name}, ${PRESIDENT.title} · ${ORG.name}`, W / 2, 1656);
}

export function drawCard(canvas, person, assets, side) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';
  if (side === 'back') back(ctx, person, assets);
  else if (person.kind === 'volunteer') volunteerFront(ctx, person, assets);
  else memberFront(ctx, person, assets);
}
