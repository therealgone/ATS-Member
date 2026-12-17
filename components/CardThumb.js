'use client';
import { useEffect, useRef } from 'react';
import { prepare, drawCard } from './drawCard';

// A sample card front, to show what members and volunteers will get.
export default function CardThumb({ kind }) {
  const ref = useRef(null);
  useEffect(() => {
    const person = {
      kind, id: kind === 'volunteer' ? 'ATS-V-0001' : 'ATS-M-0001',
      name: 'உங்கள் பெயர் · Your Name', emirate: 'Dubai',
      role: kind === 'volunteer' ? 'Volunteer' : 'Member', photo: '',
    };
    prepare(person).then((a) => ref.current && drawCard(ref.current, person, a, 'front'));
  }, [kind]);
  return <canvas ref={ref} className="thumb" aria-label={`Sample ${kind} card`} role="img" />;
}
