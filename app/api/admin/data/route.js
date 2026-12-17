import { getPeople, cardData, sheetLink, phoneKey } from '../../../../lib/sheet';
import { SHEET_WRITE } from '../../../../lib/sheetWrite';

// Link to open the response sheet itself (to set Status / Role).
function editLink(raw) {
  const m = String(raw || '').match(/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  return m && !/\/d\/e\//.test(raw) ? `https://docs.google.com/spreadsheets/d/${m[1]}/edit` : '';
}
import { isAdmin } from '../../../../lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const shape = (p) => ({ ...p, key: phoneKey(p.phone), card: cardData(p) });

// Everything for the admin dashboard: all members and all volunteer applications.
export async function GET() {
  const headers = { 'Cache-Control': 'no-store' };
  if (!(await isAdmin())) return Response.json({ error: 'login' }, { status: 401, headers });
  const out = {
    members: [], volunteers: [], errors: [], canSave: !!SHEET_WRITE.url,
    sheets: { member: editLink(sheetLink('member')), volunteer: editLink(sheetLink('volunteer')) },
  };
  for (const kind of ['member', 'volunteer']) {
    try { out[kind + 's'] = (await getPeople(kind)).map(shape).reverse(); }
    catch (err) { out.errors.push(err.message); }
  }
  return Response.json(out, { headers });
}
