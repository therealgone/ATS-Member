import 'server-only';
import { createHash } from 'node:crypto';
import { cookies } from 'next/headers';

// Admin login. Deliberately simple: one hard-coded account.
// You can override both on Vercel with ADMIN_USER / ADMIN_PASS if you ever want to.
export const ADMIN = {
  user: process.env.ADMIN_USER || 'atsadmin',
  pass: process.env.ADMIN_PASS || 'ats2026',
};

export const COOKIE = 'ats_admin';

// Cookie value is a hash of the login, so changing the password logs everyone out.
export const adminToken = () =>
  createHash('sha256').update(`ats-admin:${ADMIN.user}:${ADMIN.pass}`).digest('hex');

export async function isAdmin() {
  const jar = await cookies();
  return jar.get(COOKIE)?.value === adminToken();
}
