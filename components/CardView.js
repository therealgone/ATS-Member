'use client';
import { useEffect, useRef, useState } from 'react';
import { prepare, drawCard } from './drawCard';

// Shows the front and back of a card, with buttons to save each as an image.
export default function CardView({ person }) {
  const front = useRef(null);
  const backRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [flip, setFlip] = useState(false);

  useEffect(() => {
    let alive = true;
    setReady(false);
    prepare(person).then((assets) => {
      if (!alive) return;
      drawCard(front.current, person, assets, 'front');
      drawCard(backRef.current, person, assets, 'back');
      setReady(true);
    });
    return () => { alive = false; };
  }, [person]);

  const save = (canvas, side) => {
    canvas.toBlob((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${person.id}-${side}.png`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, 'image/png');
  };

  return (
    <div className={`cardview ${person.kind}`}>
      <button type="button" className={`flip${flip ? ' is-back' : ''}`} onClick={() => setFlip((f) => !f)}
        aria-label={flip ? 'Show front of card' : 'Show back of card'}>
        <span className="flip-inner">
          <canvas ref={front} className="face face-front" />
          <canvas ref={backRef} className="face face-back" />
        </span>
        {!ready && <span className="card-loading">அட்டை தயாராகிறது… · Making your card…</span>}
      </button>
      <p className="flip-hint">அட்டையைத் தொட்டு திருப்புங்கள் · Tap the card to turn it over</p>
      <div className="save-row">
        <button type="button" className="btn" disabled={!ready} onClick={() => save(front.current, 'front')}>⬇ முன்பக்கம் · Front</button>
        <button type="button" className="btn" disabled={!ready} onClick={() => save(backRef.current, 'back')}>⬇ பின்பக்கம் · Back</button>
      </div>
    </div>
  );
}
