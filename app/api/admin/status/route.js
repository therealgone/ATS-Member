import { isAdmin } from '../../../../lib/auth';
import { setVolunteer, STATUSES } from '../../../../lib/sheetWrite';
import { clearCache } from '../../../../lib/sheet';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Admin sets a volunteer's Status and Role; saved straight into the volunteer sheet.
export async function POST(req) {
  const headers = { 'Cache-Control': 'no-store' };
  if (!(await isAdmin())) return Response.json({ error: 'login' }, { status: 401, headers });
  let b;
  try { b = await req.json(); } catch { return Response.json({ error: 'Bad request' }, { status: 400, headers }); }
  const status = String(b.status || '');
  const role = String(b.role || '').trim().slice(0, 40);
  if (!STATUSES.includes(status)) return Response.json({ error: 'Unknown status' }, { status: 400, headers });
  if (!b.key && !b.name) return Response.json({ error: 'Missing person' }, { status: 400, headers });
  try {
    await setVolunteer({ key: String(b.key || ''), name: String(b.name || ''), status, role });
    clearCache('volunteer');
    return Response.json({ ok: true }, { headers });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 502, headers });
  }
}
