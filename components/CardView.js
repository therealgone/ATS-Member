'use client';
import { useEffect, useRef, useState } from 'react';
import { prepare, drawCard } from './drawCard';
import { cardPdf } from './cardPdf';

// Shows the front and back of a card, and saves both sides as one PDF.
export default function CardView({ person }) {
  const front = useRef(null);
  const backRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [flip, setFlip] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    setReady(false); setFlip(false);
    prepare(person).then((assets) => {
      if (!alive) return;
      drawCard(front.current, person, assets, 'front');
      drawCard(backRef.current, person, assets, 'back');
      setReady(true);
    });
    return () => { alive = false; };
  }, [person]);

  async function save() {
    setSaving(true);
    try {
      const blob = await cardPdf([front.current, backRef.current]);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${person.id}.pdf`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } finally { setSaving(false); }
  }

  return (
    <div className={`cardview ${person.kind}${ready ? ' is-ready' : ''}`}>
      <button type="button" className={`flip${flip ? ' is-back' : ''}`} onClick={() => setFlip((f) => !f)}
        aria-label={flip ? 'Show front of card' : 'Show back of card'}>
        <span className="flip-inner">
          <canvas ref={front} className="face face-front" />
          <canvas ref={backRef} className="face face-back" />
        </span>
        {!ready && <span className="card-loading"><i className="spinner" aria-hidden="true" />அட்டை தயாராகிறது…<small>Making your card</small></span>}
      </button>
      <div className="flip-switch" role="group" aria-label="Card side">
        <button type="button" className={!flip ? 'on' : ''} onClick={() => setFlip(false)}>முன் · Front</button>
        <button type="button" className={flip ? 'on' : ''} onClick={() => setFlip(true)}>பின் · Back</button>
      </div>
      <button type="button" className="btn btn-wide" disabled={!ready || saving} onClick={save}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 19h16" /></svg>
        {saving ? 'சேமிக்கிறது… · Saving…' : 'அட்டையைப் பதிவிறக்கு · Download card (PDF)'}
      </button>
      <p className="flip-hint">முன், பின் இரண்டும் ஒரே PDF-இல் · Front and back in one PDF</p>
    </div>
  );
}
