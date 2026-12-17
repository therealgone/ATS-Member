'use client';

// Builds a small 2-page PDF (front, back) from the two card canvases.
// Each page is exactly card size, 54 × 86 mm, so it prints at ID-card size.
const PAGE_W = 153.07; // 54 mm in points
const PAGE_H = 243.78; // 86 mm in points

const jpeg = (canvas) => new Promise((res, rej) =>
  canvas.toBlob((b) => (b ? b.arrayBuffer().then((buf) => res(new Uint8Array(buf))) : rej(new Error('jpeg'))), 'image/jpeg', 0.92));

export async function cardPdf(canvases) {
  const images = await Promise.all(canvases.map(jpeg));
  const enc = new TextEncoder();
  const chunks = [];
  const offsets = [];
  let size = 0;
  const put = (part) => { const b = typeof part === 'string' ? enc.encode(part) : part; chunks.push(b); size += b.length; };
  const obj = (n, body) => { offsets[n] = size; put(`${n} 0 obj\n`); body(); put('\nendobj\n'); };

  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  // objects: 1 catalog, 2 pages, then per page: page, image, content
  const pageIds = images.map((_, i) => 3 + i * 3);
  obj(1, () => put('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => put(`<< /Type /Pages /Kids [${pageIds.map((n) => `${n} 0 R`).join(' ')}] /Count ${images.length} >>`));
  images.forEach((img, i) => {
    const [pg, im, ct] = [pageIds[i], pageIds[i] + 1, pageIds[i] + 2];
    const cv = canvases[i];
    const draw = `q ${PAGE_W} 0 0 ${PAGE_H} 0 0 cm /Im0 Do Q`;
    obj(pg, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${ct} 0 R >>`));
    obj(im, () => {
      put(`<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>\nstream\n`);
      put(img);
      put('\nendstream');
    });
    obj(ct, () => put(`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`));
  });

  const count = 3 + images.length * 3;
  const xref = size;
  put(`xref\n0 ${count}\n0000000000 65535 f \n`);
  for (let n = 1; n < count; n++) put(`${String(offsets[n]).padStart(10, '0')} 00000 n \n`);
  put(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks, { type: 'application/pdf' });
}
