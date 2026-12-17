import { ADMIN, COOKIE, adminToken } from '../../../../lib/auth';

export async function POST(req) {
  const form = await req.formData();
  const ok = String(form.get('user') || '').trim() === ADMIN.user && String(form.get('pass') || '') === ADMIN.pass;
  const res = new Response(null, { status: 303, headers: { Location: ok ? '/admin' : '/admin?error=1' } });
  if (ok) {
    res.headers.append('Set-Cookie',
      `${COOKIE}=${adminToken()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 14}${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`);
  }
  return res;
}
