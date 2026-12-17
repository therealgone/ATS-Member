'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Header from './Header';
import CardView from './CardView';

const STATUSES = ['All', 'Applied', 'Interview', 'Selected', 'Rejected'];
const ROLES = ['Volunteer', 'Stage Team', 'Stage Team Lead', 'Registration Desk', 'Food & Hospitality', 'Decoration', 'Photography & Media', "Kids' Activities", "Elders' Support", 'Coordinator'];

// Status + role picker for one volunteer; saves straight into the volunteer sheet.
function StatusEditor({ p, onSaved }) {
  const start = STATUSES.includes(p.status) ? p.status : 'Applied';
  const [status, setStatus] = useState(start);
  const [role, setRole] = useState(p.role || '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => { setStatus(STATUSES.includes(p.status) ? p.status : 'Applied'); setRole(p.role || ''); }, [p.status, p.role]);
  const changed = status !== start || role.trim() !== (p.role || '');

  async function save() {
    setBusy(true); setMsg('');
    try {
      const r = await fetch('/api/admin/status', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: p.key, name: p.name, status, role: role.trim() }),
      });
      const out = await r.json().catch(() => ({}));
      if (r.status === 401) { window.location.reload(); return; }
      if (!r.ok) throw new Error(out.error || 'Could not save');
      setMsg('Saved ✓');
      onSaved(p.id, { status, role: role.trim() });
    } catch (err) { setMsg(err.message); }
    setBusy(false);
  }

  return (
    <div className="editor">
      <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={`Status for ${p.name}`}>
        {STATUSES.slice(1).map((s) => <option key={s}>{s}</option>)}
      </select>
      <input list="ats-roles" value={role} onChange={(e) => setRole(e.target.value)} maxLength={40}
        placeholder={status === 'Selected' ? 'Role (e.g. Stage Team Lead)' : 'Role (optional)'} aria-label={`Role for ${p.name}`} />
      <button type="button" className="chip chip-gold" disabled={busy || !changed} onClick={save}>{busy ? 'Saving…' : 'Save'}</button>
      {msg && <span className={msg.startsWith('Saved') ? 'editor-ok' : 'editor-err'}>{msg}</span>}
    </div>
  );
}

// WhatsApp link: 05X… (UAE local) → 9715X…
function waLink(phone) {
  let d = String(phone || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0')) d = '971' + d.slice(1);
  if (d.length === 9 && d.startsWith('5')) d = '971' + d;
  return d ? `https://wa.me/${d}` : '';
}
const statusClass = (s) => 'st st-' + (String(s).toLowerCase().split(/\s/)[0] || 'applied');

function Person({ p, onCard, canSave, onSaved }) {
  const [open, setOpen] = useState(false);
  const [noPhoto, setNoPhoto] = useState(false);
  const vol = p.kind === 'volunteer';
  const wa = waLink(p.phone);
  return (
    <li className="row">
      <div className="row-main">
        {p.photo && !noPhoto
          ? <img className="row-photo" src={p.card.photo} alt="" loading="lazy" onError={() => setNoPhoto(true)} />
          : <div className="row-photo row-noimg" title={p.photo ? 'Photo folder is not shared in Drive' : 'No photo'}>{p.name[0]}</div>}
        <div className="row-text">
          <p className="row-name">{p.name}</p>
          <p className="row-meta">{p.id} · {p.emirate || '—'}{vol && p.role ? ` · ${p.role}` : ''}</p>
          <p className="row-meta">{p.phone || 'no number'}{p.joined ? ` · ${p.joined.split(' ')[0]}` : ''}</p>
          {p.photo && noPhoto && <p className="row-warn">Photo not visible: share the form's photo folder in Drive</p>}
        </div>
        {vol && <span className={statusClass(p.status)}>{p.status}</span>}
      </div>
      <div className="row-actions">
        {wa && <a className="chip" href={wa} target="_blank" rel="noopener">WhatsApp</a>}
        {p.phone && <a className="chip" href={`tel:${p.phone.replace(/[^\d+]/g, '')}`}>Call</a>}
        <button type="button" className="chip" onClick={() => setOpen((o) => !o)} aria-expanded={open}>{open ? 'Less' : 'Details'}</button>
        <button type="button" className="chip chip-gold" disabled={!p.selected} onClick={() => onCard(p.card)}
          title={p.selected ? '' : 'Set Status to "Selected" first'}>
          {p.selected ? 'Card' : 'Card (select first)'}
        </button>
      </div>
      {vol && canSave && <StatusEditor p={p} onSaved={onSaved} />}
      {open && (
        <dl className="row-details">
          {p.dob && <><dt>Date of birth</dt><dd>{p.dob}</dd></>}
          {p.blood && <><dt>Blood group</dt><dd>{p.blood}</dd></>}
          {p.address && <><dt>Address</dt><dd>{p.address}</dd></>}
          {p.email && <><dt>Email</dt><dd><a href={`mailto:${p.email}`}>{p.email}</a></dd></>}
          {p.age && <><dt>Age</dt><dd>{p.age}</dd></>}
          {p.interest && <><dt>Interest</dt><dd>{p.interest}</dd></>}
          {p.availability && <><dt>Available</dt><dd>{p.availability}</dd></>}
          {p.why && <><dt>Why</dt><dd>{p.why}</dd></>}
          {!(p.dob || p.blood || p.address || p.email || p.age || p.interest || p.availability || p.why) && <><dt>—</dt><dd>No other details in the form</dd></>}
        </dl>
      )}
    </li>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('volunteers');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All');
  const [card, setCard] = useState(null);
  // Changes just saved, shown at once until the sheet catches up (Google can lag a little).
  const [saved, setSaved] = useState({});
  const onSaved = useCallback((id, v) => setSaved((o) => ({ ...o, [id]: { ...v, at: Date.now() } })), []);

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/admin/data', { cache: 'no-store' });
      if (r.status === 401) { window.location.reload(); return; }
      const d = await r.json();
      setData(d); setError('');
      setSaved((o) => {
        const keep = {};
        for (const [id, v] of Object.entries(o)) {
          const p = d.volunteers?.find((x) => x.id === id);
          const caughtUp = p && p.status === v.status && (p.role || '') === v.role;
          if (!caughtUp && Date.now() - v.at < 180000) keep[id] = v;
        }
        return keep;
      });
    } catch { setError('Could not load the sheets.'); }
  }, []);
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);

  const volunteers = useMemo(() => (data?.volunteers || []).map((p) => {
    const v = saved[p.id];
    if (!v) return p;
    return { ...p, status: v.status, role: v.role, selected: v.status === 'Selected', card: { ...p.card, role: v.role || 'Volunteer' } };
  }), [data, saved]);

  const list = useMemo(() => {
    if (!data) return [];
    const needle = q.trim().toLowerCase();
    return (tab === 'volunteers' ? volunteers : data.members).filter((p) =>
      (tab !== 'volunteers' || status === 'All' || p.status.toLowerCase().startsWith(status.toLowerCase())) &&
      (!needle || [p.name, p.phone, p.id, p.emirate, p.role].some((v) => String(v).toLowerCase().includes(needle))));
  }, [data, volunteers, tab, q, status]);

  const counts = useMemo(() => {
    const c = {};
    volunteers.forEach((p) => { const k = p.status.split(/\s/)[0]; c[k] = (c[k] || 0) + 1; });
    return c;
  }, [volunteers]);

  return (
    <div className="page">
      <Header small />
      <main className="admin">
        <div className="admin-top">
          <h1 className="h-page">நிர்வாகி<small>Admin dashboard</small></h1>
          <form method="post" action="/api/admin/logout"><button className="chip">Log out</button></form>
        </div>

        <div className="tabs" role="tablist">
          {[['volunteers', 'தன்னார்வலர் · Volunteers'], ['members', 'உறுப்பினர் · Members']].map(([k, label]) => (
            <button key={k} role="tab" aria-selected={tab === k} className={`tab${tab === k ? ' on' : ''}`} onClick={() => setTab(k)}>
              {label} <b>{data ? data[k].length : '…'}</b>
            </button>
          ))}
        </div>

        <div className="tools">
          <input type="search" placeholder="Search name, number, ID…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button type="button" className="chip" onClick={load}>↻ Refresh</button>
          {data?.sheets?.[tab === 'members' ? 'member' : 'volunteer'] && (
            <a className="chip" href={data.sheets[tab === 'members' ? 'member' : 'volunteer']} target="_blank" rel="noopener">Open sheet ↗</a>
          )}
        </div>
        {tab === 'volunteers' && (
          <div className="filters">
            {STATUSES.map((s) => (
              <button key={s} type="button" className={`chip${status === s ? ' chip-on' : ''}`} onClick={() => setStatus(s)}>
                {s}{s !== 'All' && counts[s] ? ` ${counts[s]}` : ''}
              </button>
            ))}
          </div>
        )}
        {tab === 'volunteers' && (data?.canSave ? (
          <p className="muted small">To select a volunteer: pick <b>Selected</b>, type a <b>Role</b> (optional) and tap <b>Save</b>. It is saved in the sheet and the <b>Card</b> button unlocks.</p>
        ) : (
          <p className="muted small">To select a volunteer: in the volunteer sheet set <b>Status</b> to <b>Selected</b> and type a <b>Role</b> (optional). The card button unlocks within 30 seconds. <i>(Status buttons appear here once the sheet script is connected.)</i></p>
        ))}
        <datalist id="ats-roles">{ROLES.map((r) => <option key={r} value={r} />)}</datalist>

        {error && <p className="alert">{error}</p>}
        {data?.errors?.map((e) => <p key={e} className="alert">{e}</p>)}
        {!data && !error && <p className="muted">Loading…</p>}
        {data && !list.length && <p className="muted">Nobody here yet.</p>}
        <ul className="rows">{list.map((p) => <Person key={p.id} p={p} onCard={setCard} canSave={!!data?.canSave} onSaved={onSaved} />)}</ul>
      </main>

      {card && (
        <div className="modal" role="dialog" aria-modal="true" aria-label={`Card for ${card.name}`} onClick={(e) => e.target === e.currentTarget && setCard(null)}>
          <div className="modal-box">
            <button type="button" className="modal-x" onClick={() => setCard(null)} aria-label="Close">✕</button>
            <CardView person={card} />
            <p className="muted small center">Save both sides and send them to {card.name} on WhatsApp.</p>
          </div>
        </div>
      )}
    </div>
  );
}
