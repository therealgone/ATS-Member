import Link from 'next/link';
import { ORG } from '../lib/config';

export default function Header({ small = false }) {
  return (
    <header className={`top${small ? ' top-small' : ''}`}>
      <Link href="/" className="corner"><img src="/img/ats-logo.webp" alt="ATS home" /></Link>
      <div className="org">
        <p className="org-en">Ameeraga<br />Tamil Sangam</p>
        <p className="org-ta">{ORG.ta}</p>
      </div>
      <img className="corner corner-right" src="/img/sheelu.webp" alt="Dr. Sheelu" />
    </header>
  );
}
