'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Header from './Header';
import CardView from './CardView';

const STATUSES = ['All', 'Applied', 'Interview', 'Selected', 'Rejected'];

// WhatsApp link: 05X… (UAE local) → 9715X…
function waLink(phone) {
  let d = String(phone || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0')) d = '971' + d.slice(1);
  if (d.length === 9 && d.startsWith('5')) d = '971' + d;
  return d ? `https://wa.me/${d}` : '';
}
const statusClass = (s) => 'st st-' + (String(s).toLowerCase().split(/\s/)[0] || 'applied');

function Person({ p, onCard }) {
  const [open, setOpen] = useState(false);
  const vol = p.kind === 'volunteer';
  const wa = waLink(p.phone);
  return (
    <li className="row">
      <div className="row-main">
        {p.photo ? <img className="row-photo" src={p.card.photo} alt="" loading="lazy" /> : <div className="row-photo row-noimg">{p.name[0]}</div>}
        <div className="row-text">
          <p className="row-name">{p.name}</p>
          <p className="row-meta">{p.id} · {p.emirate || '—'}{vol && p.role ? ` · ${p.role}` : ''}</p>
          <p className="row-meta">{p.phone || 'no number'}{p.joined ? ` · ${p.joined.split(' ')[0]}` : ''}</p>
        </div>
        {vol && <span className={statusClass(p.status)}>{p.status}</span>}
      </div>
      <div className="row-actions">
        {wa && <a className="chip" href={wa} target="_blank" rel="noopener">WhatsApp</a>}
        {p.phone && <a className="chip" href={`tel:${p.phone.replace(/[^\d+]/g, '')}`}>Call</a>}
        {vol && <button type="button" className="chip" onClick={() => setOpen((o) => !o)}>{open ? 'Less' : 'Details'}</button>}
        <button type="button" className="chip chip-gold" disabled={!p.selected} onClick={() => onCard(p.card)}
          title={p.selected ? '' : 'Set Status to "Selected" in the sheet first'}>
          {p.selected ? 'Card' : 'Card (select first)'}
        </button>
      </div>
      {vol && open && (
        <dl className="row-details">
          {p.email && <><dt>Email</dt><dd><a href={`mailto:${p.email}`}>{p.email}</a></dd></>}
          {p.age && <><dt>Age</dt><dd>{p.age}</dd></>}
          {p.interest && <><dt>Interest</dt><dd>{p.interest}</dd></>}
          {p.availability && <><dt>Available</dt><dd>{p.availability}</dd></>}
          {p.why && <><dt>Why</dt><dd>{p.why}</dd></>}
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

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/admin/data', { cache: 'no-store' });
      if (r.status === 401) { window.location.reload(); return; }
      setData(await r.json()); setError('');
    } catch { setError('Could not load the sheets.'); }
  }, []);
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);

  const list = useMemo(() => {
    if (!data) return [];
    const needle = q.trim().toLowerCase();
    return data[tab].filter((p) =>
      (tab !== 'volunteers' || status === 'All' || p.status.toLowerCase().startsWith(status.toLowerCase())) &&
      (!needle || [p.name, p.phone, p.id, p.emirate, p.role].some((v) => String(v).toLowerCase().includes(needle))));
  }, [data, tab, q, status]);

  const counts = useMemo(() => {
    const c = {};
    (data?.volunteers || []).forEach((p) => { const k = p.status.split(/\s/)[0]; c[k] = (c[k] || 0) + 1; });
    return c;
  }, [data]);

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
        {tab === 'volunteers' && (
          <p className="muted small">To select a volunteer: in the volunteer sheet set <b>Status</b> to <b>Selected</b> and type a <b>Role</b> (optional). The card button unlocks within 30 seconds.</p>
        )}

        {error && <p className="alert">{error}</p>}
        {data?.errors?.map((e) => <p key={e} className="alert">{e}</p>)}
        {!data && !error && <p className="muted">Loading…</p>}
        {data && !list.length && <p className="muted">Nobody here yet.</p>}
        <ul className="rows">{list.map((p) => <Person key={p.id} p={p} onCard={setCard} />)}</ul>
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
