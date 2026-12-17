import { readFile } from 'node:fs/promises';
import path from 'node:path';

// Response sheets (read by the server only; never sent to the browser).
// Each must be shared "Anyone with the link: Viewer". Vercel env MEMBERS_CSV_URL / VOLUNTEERS_CSV_URL override these.
export const SHEETS = {
  member: 'https://docs.google.com/spreadsheets/d/1tHS2WGmIY3OPIFFt4bdT_c2TLhp9cddwxm_2Rx1CxZ4/edit',
  volunteer: 'https://docs.google.com/spreadsheets/d/1uoPoeImm4ureLWvyWXXwl8Dqn5WhsRxyGmM9iY3nkxU/edit',
};

// Reads the two Google Form response sheets (as CSV) and turns rows into people.
// Server only: the sheets hold phone numbers, so they never go to the browser whole.

export function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  text = text.replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim() !== ''));
}

// Accept any Google Sheet link (/edit, with #gid=…) and turn it into the CSV export link.
export function toCsvUrl(raw) {
  const url = raw.trim().replace(/^["']|["']$/g, '');
  const m = url.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (!m || /\/d\/e\//.test(url)) return url;
  const gid = url.match(/[#&?]gid=(\d+)/);
  return `https://docs.google.com/spreadsheets/d/${m[1]}/export?format=csv${gid ? `&gid=${gid[1]}` : ''}`;
}

const SOURCES = {
  member: { env: 'MEMBERS_CSV_URL', url: SHEETS.member, sample: 'members.csv', prefix: 'ATS-M-' },
  volunteer: { env: 'VOLUNTEERS_CSV_URL', url: SHEETS.volunteer, sample: 'volunteers.csv', prefix: 'ATS-V-' },
};

const cache = new Map(); // short cache so a busy gate doesn't hammer Google
const CACHE_MS = 15_000;
export const clearCache = (kind) => cache.delete(kind);

export const sheetLink = (kind) => process.env[SOURCES[kind].env] || SOURCES[kind].url;

async function loadCsv(kind) {
  const src = SOURCES[kind];
  // USE_SAMPLE=1 shows the sample-data CSVs (for testing). An env URL overrides the built-in sheet.
  const raw = process.env.USE_SAMPLE === '1' ? '' : (process.env[src.env] || src.url);
  const hit = cache.get(kind);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.csv;

  let csv;
  if (raw) {
    const url = toCsvUrl(raw);
    let r = await fetch(url, { redirect: 'follow', cache: 'no-store' });
    if (r.status === 400 && /&gid=/.test(url)) r = await fetch(url.replace(/&gid=\d+/, ''), { redirect: 'follow', cache: 'no-store' });
    if (r.status === 401 || r.status === 403) throw new Error(`The ${kind} sheet is private. Share it as "Anyone with the link: Viewer".`);
    if (!r.ok) throw new Error(`Google Sheets responded ${r.status} for the ${kind} sheet`);
    csv = await r.text();
    if (/^\s*<(!doctype html|html)/i.test(csv)) throw new Error(`The ${kind} sheet link returned a web page, not CSV.`);
  } else if (process.env.USE_SAMPLE === '1' || process.env.NODE_ENV !== 'production') {
    csv = await readFile(path.join(process.cwd(), 'sample-data', src.sample), 'utf8');
  } else {
    throw new Error(`${src.env} is not set`);
  }
  cache.set(kind, { csv, at: Date.now() });
  return csv;
}

export const digits = (s) => String(s || '').replace(/\D/g, '');
// Compare phone numbers by their last 9 digits (UAE mobile), so +971 / 0 prefixes don't matter.
export const phoneKey = (s) => digits(s).slice(-9);

export function driveId(url) {
  const m = String(url || '').match(/(?:id=|\/d\/)([a-zA-Z0-9_-]{20,})/);
  return m ? m[1] : '';
}

const SELECTED = new Set(['selected', 'yes', 'approved', 'true', 'y', '✓', '✔', 'தேர்வு']);

/**
 * Rows → people. Columns are found by header words, so the exact question
 * wording in the Google Form doesn't matter much.
 * ID: an "ID" column if the admin filled one in, else ATS-M-0001 style from the
 * row number (so: never delete rows from the sheet, mark them "Removed" instead).
 */
function toPeople(rows, kind) {
  if (rows.length < 1) return [];
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = (...keys) => head.findIndex((h) => keys.some((k) => h.includes(k)));
  const i = {
    time: col('timestamp', 'நேர'),
    // Name: one "Full name" question, or First / Middle / Last name questions (old rows may have either).
    name: head.findIndex((h) => /full name|முழுப் பெயர்/.test(h) || h === 'name' || h === 'பெயர்'),
    first: col('first name', 'முதல் பெயர்'),
    middle: col('middle name', 'நடுப் பெயர்'),
    last: col('last name', 'கடைசிப் பெயர்', 'surname'),
    address: col('address', 'முகவரி'),
    dob: col('date of birth', 'birth', 'dob', 'பிறந்த'),
    blood: col('blood', 'இரத்த'),
    emirate: col('emirate', 'அமீரகம்'),
    phone: col('whatsapp', 'mobile', 'phone'),
    email: col('email', 'மின்னஞ்சல்'),
    photo: col('photo', 'புகைப்பட'),
    id: head.findIndex((h) => h === 'id' || h === 'card id' || h === 'member id' || h === 'volunteer id'),
    status: head.findIndex((h) => h === 'status' || h.startsWith('status')),
    role: head.findIndex((h) => h === 'role' || h.startsWith('role') || h.includes('designation')),
    interest: col('interest', 'skill', 'ஆர்வ'),
    avail: col('availab', 'நேரம்'),
    why: col('why', 'ஏன்'),
    age: head.findIndex((h) => /^age\b|\/ age\b|வயது/.test(h)),
  };
  const get = (r, k) => (i[k] >= 0 && r[i[k]] ? r[i[k]].trim() : '');
  const prefix = SOURCES[kind].prefix;

  const byPhone = new Map();
  rows.slice(1).forEach((r, n) => {
    const parts = [get(r, 'first'), get(r, 'middle'), get(r, 'last')].filter(Boolean).join(' ').replace(/\s+/g, ' ');
    const name = parts || get(r, 'name');
    if (!name) return;
    const status = get(r, 'status');
    if (/^removed|^cancel/i.test(status)) return;
    const phone = get(r, 'phone');
    const person = {
      kind,
      id: (get(r, 'id') || `${prefix}${String(n + 1).padStart(4, '0')}`).toUpperCase(),
      name,
      emirate: get(r, 'emirate'),
      phone,
      email: get(r, 'email'),
      joined: get(r, 'time'),
      photo: get(r, 'photo'),
      status: kind === 'volunteer' ? (status || 'Applied') : 'Active',
      selected: kind === 'member' || SELECTED.has(status.toLowerCase()),
      role: get(r, 'role'),
      interest: get(r, 'interest'),
      availability: get(r, 'avail'),
      why: get(r, 'why'),
      age: get(r, 'age'),
      address: get(r, 'address'),
      dob: get(r, 'dob'),
      blood: get(r, 'blood'),
    };
    // Same WhatsApp number twice: keep the first card ID, take the latest details.
    const key = phoneKey(phone) || name.toLowerCase();
    const prev = byPhone.get(key);
    byPhone.set(key, prev ? { ...person, id: prev.id } : person);
  });
  return [...byPhone.values()];
}

export async function getPeople(kind) {
  return toPeople(parseCSV(await loadCsv(kind)), kind);
}

export async function findById(id) {
  const want = String(id || '').trim().toUpperCase();
  const kind = want.startsWith('ATS-V-') ? 'volunteer' : 'member';
  return (await getPeople(kind)).find((p) => p.id === want) || null;
}

// What a card needs (no phone number or address: the card is shared and shown at the gate).
// Photo goes through our own /api/photo so the card can be saved as an image.
export function cardData(p) {
  return {
    kind: p.kind,
    id: p.id,
    name: p.name,
    emirate: p.emirate,
    joined: p.joined,
    dob: p.dob,
    blood: p.blood,
    role: p.kind === 'volunteer' ? (p.role || 'Volunteer') : 'Member',
    photo: p.photo ? `/api/photo/${encodeURIComponent(p.id)}` : '',
  };
}
