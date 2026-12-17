'use client';
import { useState } from 'react';
import Link from 'next/link';
import Header from '../../components/Header';
import CardView from '../../components/CardView';

const ERRORS = {
  phone: ['சரியான வாட்ஸ்அப் எண்ணை உள்ளிடவும்', 'Please enter a valid WhatsApp number.'],
  notfound: ['இந்த எண்ணில் உறுப்பினர் பதிவு இல்லை', 'No member registration found for this number. Use the same number you gave in the form. Just registered? Try again in a minute.'],
  volunteer: ['இந்த எண் தன்னார்வலர் விண்ணப்பத்தில் உள்ளது', 'This number is on a volunteer application. Volunteer cards are given by the ATS team after the interview.'],
  sheet: ['இப்போது சரிபார்க்க முடியவில்லை', 'We could not check right now. Please try again shortly.'],
};

export default function GetCard() {
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [card, setCard] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr(''); setCard(null);
    try {
      const r = await fetch('/api/card', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone }) });
      const j = await r.json();
      if (j.card) setCard(j.card); else setErr(j.error || 'sheet');
    } catch { setErr('sheet'); }
    setBusy(false);
  }

  return (
    <div className="page">
      <Header small />
      <main className="narrow rise">
        <h1 className="h-page">உறுப்பினர் அட்டை<small>Get your member card</small></h1>
        <form className="lookup" onSubmit={submit}>
          <label htmlFor="phone">வாட்ஸ்அப் எண் · WhatsApp number</label>
          <div className="lookup-row">
            <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="05X XXX XXXX"
              value={phone} onChange={(e) => setPhone(e.target.value)} required />
            <button className="btn" disabled={busy}>{busy ? <i className="spinner" aria-label="Checking" /> : 'பெறுக · Get card'}</button>
          </div>
          <p className="muted small">படிவத்தில் கொடுத்த அதே எண் · The same number you gave in the form</p>
        </form>

        {err && (
          <p className="alert pop" role="alert"><b>{ERRORS[err]?.[0]}</b>{ERRORS[err]?.[1]}</p>
        )}
        {card && <CardView person={card} />}

        <p className="back-link"><Link href="/">← முகப்பு · Home</Link></p>
      </main>
    </div>
  );
}
