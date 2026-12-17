import { getPeople, phoneKey, cardData } from '../../../lib/sheet';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// POST { phone } → that member's card. Members get their own card by WhatsApp number.
export async function POST(req) {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    const { phone } = await req.json().catch(() => ({}));
    const key = phoneKey(phone);
    if (key.length < 7) return Response.json({ error: 'phone' }, { status: 400, headers });

    const member = (await getPeople('member')).find((p) => phoneKey(p.phone) === key);
    if (member) return Response.json({ card: cardData(member) }, { headers });

    // Volunteers get their card from the admin after the interview.
    const vol = (await getPeople('volunteer')).find((p) => phoneKey(p.phone) === key);
    return Response.json({ error: vol ? 'volunteer' : 'notfound' }, { status: 404, headers });
  } catch (err) {
    return Response.json({ error: 'sheet', detail: err.message }, { status: 502, headers });
  }
}
