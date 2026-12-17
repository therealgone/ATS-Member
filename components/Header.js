import Link from 'next/link';
import { ORG } from '../lib/config';

export default function Header({ small = false }) {
  return (
    <header className={`top${small ? ' top-small' : ''}`}>
      <Link href="/" className="corner corner-left" aria-label="ATS home">
        <img src="/img/ats-logo.webp" alt="" draggable={false} />
      </Link>
      <Link href="/" className="org" tabIndex={-1}>
        <span className="org-en">Ameeraga<br />Tamil Sangam</span>
        <span className="org-ta">{ORG.ta}</span>
      </Link>
      <span className="corner corner-right">
        <img src="/img/sheelu.webp" alt="Dr. Sheelu" draggable={false} />
      </span>
    </header>
  );
}
