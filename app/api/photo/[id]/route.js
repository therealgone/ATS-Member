import { findById, driveId } from '../../../../lib/sheet';
import { isAdmin } from '../../../../lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// The passport photo for a card. Fetched here (not straight from Drive) so the card
// can be saved as an image, and so only registered people's photos are served.
export async function GET(req, { params }) {
  const { id } = await params;
  const p = await findById(decodeURIComponent(id)).catch(() => null);
  if (!p || !p.photo) return new Response('Not found', { status: 404 });
  // Volunteers not yet selected: only the admin sees their photo.
  if (!p.selected && !(await isAdmin())) return new Response('Not found', { status: 404 });

  if (p.photo.startsWith('/')) return Response.redirect(new URL(p.photo, req.url), 302); // sample data

  const fid = driveId(p.photo);
  const urls = fid
    ? [`https://drive.google.com/thumbnail?id=${fid}&sz=w800`, `https://lh3.googleusercontent.com/d/${fid}=w800`]
    : [p.photo];
  for (const u of urls) {
    try {
      const r = await fetch(u, { redirect: 'follow' });
      const type = r.headers.get('content-type') || '';
      if (r.ok && type.startsWith('image/')) {
        return new Response(await r.arrayBuffer(), {
          headers: { 'Content-Type': type, 'Cache-Control': 'private, max-age=3600' },
        });
      }
    } catch {}
  }
  return new Response('Photo not shared', { status: 404 });
}
