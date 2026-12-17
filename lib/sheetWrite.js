import 'server-only';

// Writes Status / Role back to the volunteer sheet through the Apps Script
// in google-form/volunteer-sheet-script.gs (deployed as a web app).
// Paste the web app URL below (or set SHEET_WRITE_URL on Vercel).
export const SHEET_WRITE = {
  url: process.env.SHEET_WRITE_URL || 'https://script.google.com/macros/s/AKfycbyWvw6Mmk-G9JxfVaMcQKGJFLdtFEDjwxLpb0ZaQjAb9owYbvyhE6Pph3IbBVQlKpUY/exec',
  token: process.env.SHEET_WRITE_TOKEN || 'K8uAj476hwhMKrmQcdPyUntu', // must match TOKEN in the script
};

export const STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];

export async function setVolunteer({ key, name, status, role }) {
  if (!SHEET_WRITE.url) throw new Error('Saving from the website is not connected yet. Set Status in the sheet for now.');
  const r = await fetch(SHEET_WRITE.url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' }, // Apps Script reads the raw body
    body: JSON.stringify({ token: SHEET_WRITE.token, key, name, status, role }),
    redirect: 'follow',
    cache: 'no-store',
  });
  const text = await r.text();
  let out;
  try { out = JSON.parse(text); } catch { throw new Error(`The sheet script did not answer properly (HTTP ${r.status}). Check it is deployed with access "Anyone".`); }
  if (!out.ok) throw new Error(out.error === 'token' ? 'The sheet script token does not match.' : out.error || 'Could not save');
  return out;
}
