import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ChallengeSection } from './components/ChallengeSection';
import { Pass } from './components/Pass';
import { RegisterSection } from './components/RegisterSection';
import {
  EVENT,
  INSTAGRAM_URL,
  LINKEDIN_URL,
  MAIN_SITE,
  SUPPORT_EMAIL,
  WHATSAPP_URL,
  audience,
  faq,
  isRegistrationOpen,
  navLinks,
  prizes,
  recognition,
  rules,
  sponsors,
  tracks,
} from './data';

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={'site-header' + (scrolled ? ' is-scrolled' : '') + (open ? ' menu-open' : '')}>
      <div className="wrap header-bar">
        <a href="#top" className="brand" onClick={close} aria-label="Gentricks Online Hackathon, back to top">
          <img src="/gentricks-logo.png" alt="" className="brand-logo" />
          <span className="brand-text">Online Hackathon</span>
        </a>

        <nav id="main-nav" className="main-nav" aria-label="Main">
          {navLinks.map((item) => (
            <a key={item.href} href={item.href} onClick={close}>
              {item.label}
            </a>
          ))}
          <a href="#register" className="btn btn-primary btn-sm nav-cta" onClick={close}>
            Claim your pass
          </a>
        </nav>

        <button
          type="button"
          className="menu-toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}

function App() {
  return (
    <div className="site-shell">
      <a href="#register" className="skip-link">
        Skip to registration
      </a>
      <Header />

      <main id="top">
        {/* Hero: the pass is the one loud thing on the page */}
        <section className="hero" aria-labelledby="hero-title">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <p className="hero-when">
                {isRegistrationOpen() ? (
                  <>
                    <span className="live-dot" aria-hidden="true" />
                    Registrations open
                  </>
                ) : (
                  'Registrations closed'
                )}
              </p>
              <h1 id="hero-title" className="hero-title">
                Gentricks Online Hackathon
              </h1>
              <p className="hero-lede">
                One day, one round, fully online. Build a working software product in a team of 1 to 5 members,
                from anywhere in India.
              </p>

              <dl className="hero-facts">
                <div>
                  <dt>Date</dt>
                  <dd>{EVENT.date}</dd>
                </div>
                <div>
                  <dt>Teams</dt>
                  <dd>1–5 members</dd>
                </div>
                <div>
                  <dt>Entry</dt>
                  <dd>₹{EVENT.fee} each</dd>
                </div>
                <div>
                  <dt>Prizes by</dt>
                  <dd>CodeCrafters</dd>
                </div>
              </dl>

              <div className="actions">
                <a href="#register" className="btn btn-primary btn-lg">
                  Claim your pass
                </a>
                <a href="#tracks" className="btn btn-ghost btn-lg">
                  See the tracks
                </a>
              </div>
            </div>

            <div className="hero-pass">
              <Pass printing />
            </div>
          </div>

          <div className="wrap sponsor-line">
            <span>In collaboration with</span>
            {sponsors.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className={s.logo ? 'sponsor-logo' : 'sponsor-word'}
              >
                {s.logo ? <img src={s.logo} alt={s.name} /> : s.name}
              </a>
            ))}
          </div>
        </section>

        {/* About */}
        <section id="about" className="section" aria-labelledby="about-title">
          <div className="wrap about">
            <h2 id="about-title" className="section-title">
              Pick a problem. Ship it in a day.
            </h2>
            <div className="about-body">
              <p className="lead">
                You get one day to build your own software from scratch and show it working: a public GitHub repo and a
                short demo video. No slides, no hardware.
              </p>
              <ul className="audience">
                {audience.map((a) => (
                  <li key={a.title}>
                    <strong>{a.title}</strong>
                    <span>{a.copy}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Tracks */}
        <section id="tracks" className="section" aria-labelledby="tracks-title">
          <div className="wrap">
            <h2 id="tracks-title" className="section-title">
              Two tracks
            </h2>
            <div className="tracks">
              {tracks.map((t, i) => (
                <article key={t.name} className={'track' + (i === 1 ? ' track-sponsor' : '')}>
                  <span className="track-label">{t.label}</span>
                  <h3>{t.name}</h3>
                  <p>{t.copy}</p>
                  <ul className="chips">
                    {t.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* The day */}
        <section id="schedule" className="section" aria-labelledby="schedule-title">
          <div className="wrap">
            <h2 id="schedule-title" className="section-title">
              How it runs
            </h2>
            <ol className="day">
              <li className="day-step">
                <span className="day-time">Now</span>
                <h3>Register</h3>
                <p>Claim a pass for your team of 1 to 5 members.</p>
              </li>
              <li className="day-step is-live">
                <span className="day-time">{EVENT.date}</span>
                <h3>Build starts</h3>
                <p>Design, code and ship your software product online.</p>
              </li>
              <li className="day-step">
                <span className="day-time">Deadline</span>
                <h3>Submit</h3>
                <p>Public GitHub repo and a working demo video, before the official deadline.</p>
              </li>
              <li className="day-step">
                <span className="day-time">After</span>
                <h3>Results</h3>
                <p>Single-round judging, winners and certificates.</p>
              </li>
            </ol>
          </div>
        </section>

        {/* Warm-up challenges */}
        <section id="challenges" className="section" aria-labelledby="challenges-title">
          <div className="wrap">
            <ChallengeSection />
          </div>
        </section>

        {/* Prizes */}
        <section id="prizes" className="section" aria-labelledby="prizes-title">
          <div className="wrap">
            <h2 id="prizes-title" className="section-title">
              What the top three teams win
            </h2>
            <ol className="prizes">
              {prizes.map((p) => (
                <li key={p.place} data-place={p.place}>
                  <span className="prize-place">{p.place}</span>
                  <div>
                    <h3>{p.title}</h3>
                    <p>{p.copy}</p>
                  </div>
                </li>
              ))}
            </ol>
            <ul className="extras">
              {recognition.map((r) => (
                <li key={r.title}>
                  <strong>{r.title}</strong>
                  <span>{r.copy}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Rules */}
        <section id="rules" className="section" aria-labelledby="rules-title">
          <div className="wrap">
            <h2 id="rules-title" className="section-title">
              Rules
            </h2>
            <ol className="rules">
              {rules.map((r) => (
                <li key={r.title}>
                  <h3>{r.title}</h3>
                  <p>{r.copy}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Register */}
        <section id="register" className="section register" aria-labelledby="register-heading">
          <div className="wrap">
            <RegisterSection />
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="section" aria-labelledby="faq-title">
          <div className="wrap faq-grid">
            <div>
              <h2 id="faq-title" className="section-title">
                Questions
              </h2>
              <p className="faq-help">
                Ask in the{' '}
                <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">
                  WhatsApp community
                </a>{' '}
                or email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
              </p>
            </div>
            <div className="faq">
              {faq.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-inner">
          <a href={MAIN_SITE} target="_blank" rel="noreferrer" className="footer-made">
            <img src="/gentricks-logo.png" alt="" />
            <span>
              Run by Gentricks, a youth-driven tech ecosystem for builders across India
              <ArrowUpRight size={14} aria-hidden="true" />
            </span>
          </a>
          <nav className="footer-links" aria-label="Footer">
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
              Instagram
            </a>
            <a href={LINKEDIN_URL} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a href="https://x.com/GenTricks__" target="_blank" rel="noreferrer">
              X
            </a>
            <a href={`${MAIN_SITE}/#privacy-policy`} target="_blank" rel="noreferrer">
              Privacy
            </a>
          </nav>
          <span className="footer-copy">© {new Date().getFullYear()} Gentricks</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
