import {
  Award,
  Calendar,
  CheckCircle2,
  Code2,
  ExternalLink,
  Globe,
  Menu,
  Rocket,
  ShieldCheck,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { RegisterSection } from './components/RegisterSection';

const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Tracks', href: '#tracks' },
  { label: 'Timeline', href: '#timeline' },
  { label: 'Prizes', href: '#prizes' },
] as const;

const pathSteps = [
  'LEARN',
  'BUILD',
  'COLLABORATE',
  'SHOWCASE',
  'GET OPPORTUNITIES',
  'LAUNCH',
  'LEAD',
] as const;

const sponsors = [
  {
    name: 'CodeCrafters',
    label: 'Prize Partner',
    href: 'https://codecrafters.io',
    logo: '/codecrafters-logo.png',
  },
  {
    name: 'Graphify',
    label: 'Sponsor',
    href: 'https://graphify.com/',
    logo: '',
  },
] as const;

const codeCraftersPrizes = [
  {
    place: '1st Prize',
    title: '2-Year VIP CodeCrafters Membership',
    detail: 'For every member of the winning team (normally $360/year each). Unlocks all CodeCrafters challenges.',
  },
  {
    place: '2nd Prize',
    title: '1-Year VIP CodeCrafters Membership',
    detail: 'For every member of the 2nd-place team (normally $360/year each). Unlocks all CodeCrafters challenges.',
  },
  {
    place: '3rd Prize',
    title: '6-Month VIP CodeCrafters Membership',
    detail: 'For every member of the 3rd-place team. Unlocks all CodeCrafters challenges.',
  },
] as const;

const audienceGroups = [
  {
    icon: Users,
    title: 'Students',
    description: 'College students across India looking to build real projects and ship with peers.',
  },
  {
    icon: Code2,
    title: 'Developers',
    description: 'Frontend, backend, AI, and full-stack engineers turning ideas into working code.',
  },
  {
    icon: Rocket,
    title: 'Entrepreneurs',
    description: 'Early founders testing new product ideas and finding co-builders.',
  },
] as const;

const timelineStages = [
  { step: '01', title: 'Registration', date: '', note: 'Sign up solo or as a team of 1–4.' },
  { step: '02', title: 'Build Online', date: '', note: 'Design, code, and ship your software product online on 20 Dec 2026.' },
  { step: '03', title: 'Single-Round Submission', date: '', note: 'Submit your public GitHub repo and working demo video.' },
  { step: '04', title: 'Evaluation & Results', date: '', note: 'Single-round judging, final results, and certificates announced.' },
] as const;

const rulesList = [
  {
    title: 'Software Products Only',
    detail: 'Only software systems and digital products are eligible. Hardware builds or physical prototypes are not accepted.',
  },
  {
    title: 'Original Work',
    detail: 'All code, designs, and assets submitted must be your team’s original work created for the hackathon.',
  },
  {
    title: 'GitHub Repo + Demo Video',
    detail: 'Every submission must include a public GitHub repository link and a short working demo video.',
  },
  {
    title: 'Team Size (1–4)',
    detail: 'Participate solo or in a team of up to 4 members from anywhere in India.',
  },
  {
    title: 'Single-Round Deadline',
    detail: 'This is a single-round online hackathon. Projects must be submitted before the official deadline on 20 Dec 2026.',
  },
  {
    title: 'Code of Conduct',
    detail: 'Treat fellow participants, mentors, and organizers with respect. Harassment or plagiarism leads to disqualification.',
  },
] as const;

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const revealRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    revealRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const setRevealRef = (index: number) => (el: HTMLElement | null): void => {
    revealRefs.current[index] = el;
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="site-shell">
      {/* 1. Header */}
      <header className="site-header">
        <div className="container header-inner">
          <a href="#top" className="brand" aria-label="Gentricks Online Hackathon Home" onClick={closeMenu}>
            <img src="/gentricks-hackathon-logo.png" alt="GenTricks" className="brand-logo" />
          </a>

          <nav className="nav-desktop" aria-label="Primary navigation">
            {navLinks.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <a href="#register" className="btn btn-primary nav-register">
              Register
            </a>
            <button
              type="button"
              className="menu-toggle"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div className={`mobile-menu ${menuOpen ? 'is-open' : ''}`}>
          <div className="container">
            <div className="mobile-menu-links">
              {navLinks.map((item) => (
                <a key={item.href} href={item.href} onClick={closeMenu}>
                  {item.label}
                </a>
              ))}
            </div>
            <a href="#register" className="btn btn-primary" style={{ width: '100%' }} onClick={closeMenu}>
              Register
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* 2. Hero */}
        <section className="hero" aria-labelledby="hero-heading">
          <div className="container hero-grid">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                Gentricks Online Hackathon
              </p>
              <h1 id="hero-heading">
                Where Builders <em>Connect, Create</em> &amp; Lead
              </h1>
              <p className="hero-lead">
                Build and ship your own software product in a single-round online hackathon across India.
              </p>
              <div className="hero-meta">
                <span className="hero-meta-chip">
                  <Calendar size={16} aria-hidden="true" />
                  20 Dec 2026
                </span>
                <span className="hero-meta-chip">
                  <Globe size={16} aria-hidden="true" />
                  Online · Single Round
                </span>
                <span className="hero-meta-chip">
                  <Code2 size={16} aria-hidden="true" />
                  Software Products Only
                </span>
                <span className="hero-meta-chip">
                  <Users size={16} aria-hidden="true" />
                  ₹99 / person · Team of 1–4
                </span>
              </div>
              <div className="hero-actions">
                <a href="#register" className="btn btn-primary">
                  Register Now
                </a>
              </div>
              <p className="hero-sponsors-note">
                Sponsored by <a href="#sponsors">CodeCrafters</a> &amp; <a href="#sponsors">Graphify</a>
              </p>
            </div>

            <aside className="hero-path-card" aria-label="Gentricks Builder Path">
              <div className="hero-path-title">The Gentricks Path</div>
              <ol className="path-rail">
                {pathSteps.map((step, idx) => (
                  <li key={step} className="path-rail-item">
                    <span className="path-rail-num">0{idx + 1}</span>
                    <span className="path-rail-label">{step}</span>
                  </li>
                ))}
              </ol>
              <p className="hero-path-note">
                Open to students, developers, and entrepreneurs across India.
              </p>
            </aside>
          </div>
        </section>

        {/* Sponsors Strip */}
        <section id="sponsors" className="sponsors-strip" aria-labelledby="sponsors-heading">
          <div className="container sponsors-inner">
            <div className="sponsors-head">
              <p className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                Sponsors
              </p>
              <h2 id="sponsors-heading" className="sponsors-title">
                Supported by
              </h2>
            </div>

            <div className="sponsors-list">
              {sponsors.map((sponsor) => (
                <a
                  key={sponsor.name}
                  href={sponsor.href}
                  target="_blank"
                  rel="noreferrer"
                  className="sponsor-card sponsor-card-link"
                  aria-label={`${sponsor.name} — ${sponsor.label}`}
                >
                  {sponsor.logo ? (
                    <img src={sponsor.logo} alt={sponsor.name} className="sponsor-logo" />
                  ) : (
                    <span className="sponsor-name">{sponsor.name}</span>
                  )}
                  <span className="sponsor-role">{sponsor.label}</span>
                  <ExternalLink size={14} className="sponsor-ext" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 3. About the Hackathon */}
        <section id="about" className="section section-alt reveal" aria-labelledby="about-heading" ref={setRevealRef(0)}>
          <div className="container">
            <div className="about-grid">
              <div className="about-lead">
                <div className="section-head">
                  <p className="eyebrow">
                    <span className="eyebrow-dot" aria-hidden="true" />
                    01 / About the Hackathon
                  </p>
                  <h2 id="about-heading">Build. Learn. Showcase.</h2>
                </div>

                <div className="about-body">
                  <p>
                    Gentricks Online Hackathon is a single-round online hackathon on 20 Dec 2026—a focused space to
                    learn by building, ship a working software product, and showcase what you made across India.
                  </p>
                  <p>
                    No fluff—pick a problem worth solving, build your own software system from scratch, and put real
                    code and demos on the table.
                  </p>
                </div>
              </div>

              <aside className="about-note-card">
                <h3>Built by Gentricks</h3>
                <p>
                  Gentricks is a youth-driven tech ecosystem for builders across India. We previously co-organised{' '}
                  <strong>AGENTIC X 2.0</strong>, part of Future Tech Summit &apos;26 at Woxsen University, Hyderabad
                  (8–9 Dec 2026).
                </p>
              </aside>
            </div>
          </div>
        </section>

        {/* 4. Who Can Join */}
        <section id="who-can-join" className="section reveal" aria-labelledby="join-who-heading" ref={setRevealRef(1)}>
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                02 / Who Can Join
              </p>
              <h2 id="join-who-heading">Open Across India</h2>
              <p className="lead-copy">
                Not restricted to any single college or city. Anyone building, designing, or exploring ideas in India
                can join.
              </p>
            </div>

            <div className="audience-grid">
              {audienceGroups.map((group) => {
                const Icon = group.icon;
                return (
                  <article key={group.title} className="card">
                    <Icon size={20} strokeWidth={1.6} className="card-icon" aria-hidden="true" />
                    <h3>{group.title}</h3>
                    <p>{group.description}</p>
                  </article>
                );
              })}
            </div>

            <div className="team-banner">
              <strong>Team of 1–4 Members · ₹99 per person</strong>
              <span>Participate solo or form a squad of up to four builders from anywhere in India.</span>
            </div>
          </div>
        </section>

        {/* 5. Tracks */}
        <section id="tracks" className="section section-alt reveal" aria-labelledby="tracks-heading" ref={setRevealRef(2)}>
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                03 / Tracks
              </p>
              <h2 id="tracks-heading">Pick Your Track</h2>
              <p className="lead-copy">
                Single-round online format. Both tracks are strictly for software systems and digital products—no hardware.
              </p>
            </div>

            <div className="tracks-grid">
              <article className="track-card">
                <div className="track-card-top">
                  <span className="track-tag">Track 01 · Software Only</span>
                </div>
                <h3>Build Your Own System</h3>
                <p>
                  Create any original software product—web or mobile apps, AI/ML tools, developer utilities, SaaS, or
                  automation systems solving real problems. No hardware builds.
                </p>
              </article>

              <article className="track-card">
                <div className="track-card-top">
                  <span className="track-tag">Track 02 · Sponsor Track</span>
                </div>
                <h3>Graphify Track</h3>
                <p>
                  Build a software product or system powered by Graphify. Strictly software-based solutions—hardware
                  builds or physical prototypes are not included.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* 6. Timeline */}
        <section id="timeline" className="section reveal" aria-labelledby="timeline-heading" ref={setRevealRef(3)}>
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                04 / Timeline
              </p>
              <h2 id="timeline-heading">Hackathon Schedule</h2>
              <p className="lead-copy">Hackathon takes place on 20 Dec 2026.</p>
            </div>

            <div className="timeline-grid">
              {timelineStages.map((item) => (
                <article key={item.step} className="timeline-item">
                  <div className="timeline-step">
                    <span className="timeline-num">{item.step}</span>
                    {item.date ? <span className="tbc-pill">{item.date}</span> : null}
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.note}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Prizes */}
        <section id="prizes" className="section section-alt reveal" aria-labelledby="prizes-heading" ref={setRevealRef(4)}>
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                05 / Prizes &amp; Recognition
              </p>
              <h2 id="prizes-heading">Prizes &amp; Certificates</h2>
              <p className="lead-copy">
                CodeCrafters VIP memberships for every member of the top 3 winning teams, plus official certificates for
                all valid submissions.
              </p>
            </div>

            <div className="prizes-tier-grid">
              {codeCraftersPrizes.map((prize) => (
                <article key={prize.place} className="prize-card prize-card-highlight">
                  <div className="prize-card-top">
                    <Trophy size={20} strokeWidth={1.6} className="card-icon" aria-hidden="true" />
                    <span className="track-tag">{prize.place}</span>
                  </div>
                  <h3>{prize.title}</h3>
                  <p>{prize.detail}</p>
                </article>
              ))}
            </div>

            <div className="prizes-grid">
              <article className="prize-card">
                <Award size={22} strokeWidth={1.6} className="card-icon" aria-hidden="true" />
                <h3>Certificates for All Participants</h3>
                <p>Every participant who completes and submits a valid project receives an official certificate.</p>
              </article>

              <article className="prize-card">
                <ShieldCheck size={22} strokeWidth={1.6} className="card-icon" aria-hidden="true" />
                <h3>Top Team Certificates</h3>
                <p>Standout teams selected after demos and judging receive official top team recognition certificates.</p>
              </article>
            </div>
          </div>
        </section>

        {/* 8. Rules */}
        <section id="rules" className="section reveal" aria-labelledby="rules-heading" ref={setRevealRef(5)}>
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                06 / Rules
              </p>
              <h2 id="rules-heading">Guidelines &amp; Submissions</h2>
            </div>

            <ul className="rules-list">
              {rulesList.map((rule) => (
                <li key={rule.title} className="rule-item">
                  <CheckCircle2 size={18} strokeWidth={1.8} aria-hidden="true" />
                  <div>
                    <strong>{rule.title}</strong>
                    <span>{rule.detail}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 9. Register */}
        <section id="register" className="register-section section-alt reveal" aria-labelledby="register-heading" ref={setRevealRef(6)}>
          <div className="container">
            <RegisterSection />
          </div>
        </section>
      </main>

      {/* 11. Footer */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-inner">
            <div className="footer-brand">
              <a href="#top" className="brand" aria-label="GENTRICKS">
                <img src="/gentricks-hackathon-logo.png" alt="GenTricks" className="brand-logo" />
              </a>
              <p className="footer-tagline">Where Builders Connect, Create &amp; Lead</p>
            </div>

            <nav className="footer-links" aria-label="Gentricks links">
              <a
                href="https://gentricks.in"
                target="_blank"
                rel="noreferrer"
                className="footer-site-link"
                aria-label="gentricks.in"
                title="gentricks.in"
              >
                <Globe size={16} aria-hidden="true" />
                <span>gentricks.in</span>
              </a>
              <a
                href="https://www.instagram.com/gentricks__/"
                target="_blank"
                rel="noreferrer"
                className="social-link"
                aria-label="Instagram (@gentricks__)"
                title="Instagram (@gentricks__)"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.25" cy="6.75" r=".75" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/company/gentricks/"
                target="_blank"
                rel="noreferrer"
                className="social-link"
                aria-label="LinkedIn (company/gentricks)"
                title="LinkedIn (company/gentricks)"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path fill="currentColor" d="M20.45 3H3.55A.55.55 0 0 0 3 3.55v16.9c0 .3.25.55.55.55h16.9c.3 0 .55-.25.55-.55V3.55a.55.55 0 0 0-.55-.55ZM8.34 18.33H5.67V9.75h2.67v8.58ZM7 8.57a1.55 1.55 0 1 1 0-3.1 1.55 1.55 0 0 1 0 3.1Zm11.34 9.76h-2.66v-4.17c0-1-.02-2.28-1.39-2.28-1.39 0-1.6 1.08-1.6 2.2v4.25h-2.66V9.75h2.56v1.17h.04c.35-.68 1.23-1.4 2.53-1.4 2.7 0 3.2 1.78 3.2 4.1v4.71Z" />
                </svg>
              </a>
              <a
                href="https://x.com/GenTricks__"
                target="_blank"
                rel="noreferrer"
                className="social-link"
                aria-label="X (@GenTricks__)"
                title="X (@GenTricks__)"
              >
                <span className="social-x" aria-hidden="true">𝕏</span>
              </a>
            </nav>
          </div>

          <div className="footer-bottom">
            <span>© 2026 GENTRICKS</span>
            <span>hackathon.gentricks.in</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
