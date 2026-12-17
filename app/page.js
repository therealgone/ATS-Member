import Link from 'next/link';
import Header from '../components/Header';
import CardThumb from '../components/CardThumb';
import { FORMS } from '../lib/config';

function FormButton({ href, children }) {
  if (!href) return <span className="btn btn-soon">விரைவில் · Opening soon</span>;
  return <a className="btn" href={href} target="_blank" rel="noopener">{children} <i className="arrow" aria-hidden="true">→</i></a>;
}

export default function Home() {
  return (
    <div className="page">
      <Header />

      <section className="hero rise">
        <h1>ATS-இல் இணையுங்கள்<small>Join Ameeraga Tamil Sangam</small></h1>
        <p className="lead">உறுப்பினராகவோ தன்னார்வலராகவோ இணையுங்கள்<span>Become a member, or volunteer with us</span></p>
      </section>

      <main className="choices">
        {/* MEMBER */}
        <section className="choice choice-member rise" style={{ '--d': '120ms' }} aria-labelledby="m-title">
          <div className="choice-art"><div className="float"><CardThumb kind="member" /></div></div>
          <div className="choice-body">
            <p className="kicker"><span>உறுப்பினர்</span> · Member</p>
            <h2 id="m-title">உறுப்பினராக இணையுங்கள்<small>Join as a Member</small></h2>
            <ol className="steps">
              <li><b>1</b><span>படிவத்தை நிரப்பி, பாஸ்போர்ட் அளவு புகைப்படத்தைப் பதிவேற்றுங்கள்<small>Fill in the form and upload a passport-size photo</small></span></li>
              <li><b>2</b><span>இங்கே உங்கள் வாட்ஸ்அப் எண்ணை உள்ளிட்டு உறுப்பினர் அட்டையைப் பெறுங்கள்<small>Enter your WhatsApp number here to get your member card</small></span></li>
            </ol>
            <div className="btns">
              <FormButton href={FORMS.member}>உறுப்பினர் படிவம் · Member form</FormButton>
              <Link className="btn btn-ghost" href="/card">என் அட்டை · Get my card</Link>
            </div>
          </div>
        </section>

        {/* VOLUNTEER */}
        <section className="choice choice-volunteer rise" style={{ '--d': '240ms' }} aria-labelledby="v-title">
          <div className="choice-art"><div className="float float-b"><CardThumb kind="volunteer" /></div></div>
          <div className="choice-body">
            <p className="kicker"><span>தன்னார்வலர்</span> · Volunteer</p>
            <h2 id="v-title">தன்னார்வலராக விண்ணப்பியுங்கள்<small>Apply as a Volunteer</small></h2>
            <ol className="steps">
              <li><b>1</b><span>விண்ணப்பப் படிவத்தை நிரப்புங்கள்<small>Fill in the application form</small></span></li>
              <li><b>2</b><span>ATS குழு உங்களைத் தொடர்புகொண்டு நேர்காணல் நடத்தும்<small>The ATS team will contact you for an interview</small></span></li>
              <li><b>3</b><span>தேர்வானவர்களுக்கு தன்னார்வலர் அட்டை வழங்கப்படும்<small>Selected volunteers receive the volunteer card</small></span></li>
            </ol>
            <div className="btns">
              <FormButton href={FORMS.volunteer}>விண்ணப்பிக்க · Apply now</FormButton>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot rise" style={{ '--d': '360ms' }}>
        <p className="slogan">ஒற்றுமையில் வளர்வோம்</p>
        <p>Ameeraga Tamil Sangam (ATS) · UAE</p>
        <Link href="/admin" className="admin-link">Admin</Link>
      </footer>
    </div>
  );
}
