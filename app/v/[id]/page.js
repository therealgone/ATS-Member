import Link from 'next/link';
import Header from '../../../components/Header';
import { findById } from '../../../lib/sheet';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'ATS card check', robots: { index: false } };

// What the QR code on every card opens: is this a real ATS member / selected volunteer?
export default async function Verify({ params }) {
  const { id: raw } = await params;
  const id = decodeURIComponent(raw).toUpperCase();
  let p = null, failed = false;
  try { p = await findById(id); } catch { failed = true; }

  const valid = p && p.selected;
  const vol = p?.kind === 'volunteer';
  const checked = new Date().toLocaleString('en-GB', { timeZone: 'Asia/Dubai', dateStyle: 'medium', timeStyle: 'short' });

  let state = 'bad', title = ['செல்லாத அட்டை', 'Not valid'], note = 'No ATS member or volunteer has this card number.';
  if (failed) { state = 'warn'; title = ['சரிபார்க்க முடியவில்லை', 'Could not check']; note = 'The register could not be reached. Try again.'; }
  else if (valid) { state = 'ok'; title = vol ? ['தன்னார்வலர் · சரி', 'Valid ATS Volunteer'] : ['உறுப்பினர் · சரி', 'Valid ATS Member']; note = ''; }
  else if (p) { title = ['இன்னும் தேர்வாகவில்லை', 'Not an approved volunteer']; note = `Application status: ${p.status}`; }

  return (
    <div className="page">
      <Header small />
      <main className="narrow rise">
        <section className={`verdict verdict-${state}`}>
          <span className="verdict-icon" aria-hidden="true">{state === 'ok' ? '✓' : state === 'warn' ? '!' : '✕'}</span>
          <h1>{title[0]}<small>{title[1]}</small></h1>
          <p className="verdict-id">{id}</p>
        </section>

        {valid && (
          <section className="who-card">
            {p.photo ? <img src={`/api/photo/${encodeURIComponent(p.id)}`} alt="" /> : <div className="who-noimg">{p.name[0]}</div>}
            <div>
              <h2>{p.name}</h2>
              <p>{vol ? (p.role || 'Volunteer') : 'Member'}{p.emirate ? ` · ${p.emirate}` : ''}</p>
            </div>
          </section>
        )}
        {note && <p className="muted center">{note}</p>}
        <p className="muted small center">Checked {checked} (UAE time)</p>
        <p className="back-link"><Link href="/">← ATS</Link></p>
      </main>
    </div>
  );
}
