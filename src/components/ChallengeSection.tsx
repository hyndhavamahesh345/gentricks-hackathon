import { ArrowUpRight } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { INSTAGRAM_URL, LINKEDIN_URL, areChallengesOver, challenges } from '../data';
import { SHEET_READY, postToSheet } from '../lib/sheet';

type Challenge = (typeof challenges)[number];

function stateOf(challenge: Challenge): 'soon' | 'open' | 'closed' {
  const now = Date.now();
  if (now < Date.parse(challenge.opens)) return 'soon';
  return now < Date.parse(challenge.closes) ? 'open' : 'closed';
}

const STATE_LABEL = { soon: 'Coming up', open: 'Open now', closed: 'Closed' };
const LINK_PATTERN = {
  Instagram: '\\s*https://([a-z]+\\.)?instagram\\.com/\\S+\\s*',
  LinkedIn: '\\s*https://([a-z]+\\.)?(linkedin\\.com|lnkd\\.in)/\\S+\\s*',
} as Record<string, string>;

function EntryForm({ challenge }: { challenge: Challenge }) {
  const [teamName, setTeamName] = useState('');
  const [link, setLink] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setStatus('sending');
    try {
      const result = await postToSheet({
        type: 'challenge',
        challenge: challenge.name,
        teamName: teamName.trim(),
        link: link.trim(),
      });
      if (result.ok === true) {
        setStatus('sent');
        return;
      }
      setError(result.error || 'Could not save your entry. Please try again.');
    } catch {
      setError('We couldn’t confirm your entry. Check your connection and try again.');
    }
    setStatus('idle');
  };

  if (status === 'sent') {
    return (
      <div className="register-panel" role="status">
        <h3>Entry received, {teamName.trim()}.</h3>
        <p className="challenge-note">
          Keep your post public so we can see it. If you win, we’ll feature it and send your certificate.
        </p>
      </div>
    );
  }

  return (
    <form className="register-panel challenge-form" onSubmit={submit}>
      <h3>Enter “{challenge.name}”</h3>
      <label className="field">
        <span>Your name or team name</span>
        <input
          required
          pattern=".*\S.*"
          title="Enter your name or team name"
          placeholder="Use your team name if you’ve registered"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
        />
      </label>
      <label className="field">
        <span>Link to your {challenge.platform} post</span>
        <input
          required
          inputMode="url"
          pattern={LINK_PATTERN[challenge.platform]}
          title={`Paste the full link to your ${challenge.platform} post, starting with https://`}
          placeholder={challenge.platform === 'Instagram' ? 'https://www.instagram.com/p/…' : 'https://www.linkedin.com/posts/…'}
          value={link}
          onChange={(e) => setLink(e.target.value)}
        />
      </label>
      <p className="challenge-note">
        Your post must be public. By entering, you agree that Gentricks can share it with credit to you.
      </p>
      {(error || !SHEET_READY) && (
        <p className="form-error" role="alert">
          {error || 'Entries aren’t available right now. Please try again later.'}
        </p>
      )}
      <button type="submit" className="btn btn-primary btn-lg" disabled={!SHEET_READY || status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Submit entry'}
      </button>
    </form>
  );
}

export function ChallengeSection() {
  const current = challenges.find((c) => stateOf(c) === 'open');
  const next = challenges.find((c) => stateOf(c) === 'soon');

  return (
    <>
      <h2 id="challenges-title" className="section-title">
        Warm-up challenges
      </h2>
      <p className="challenges-intro">
        Four weekly challenges before the hackathon. We pick the best post each week, feature it on our Instagram and
        LinkedIn, and send the winner a Challenge Winner certificate.
      </p>
      {!areChallengesOver() && (
        <p className="challenges-how">
          <strong>How to enter:</strong> post on the platform shown, tag Gentricks, then submit your post link here before
          the week ends.
        </p>
      )}

      <ol className="challenges">
        {challenges.map((c) => {
          const state = stateOf(c);
          return (
            <li key={c.name} className={state === 'open' ? 'is-open' : ''}>
              <span className="challenge-dates">
                {c.dates}
                <br />
                {c.platform}
              </span>
              <div>
                <h3>{c.name}</h3>
                <p>{c.copy}</p>
              </div>
              <span className="challenge-state">{STATE_LABEL[state]}</span>
            </li>
          );
        })}
      </ol>

      <div className="challenge-grid">
        {current ? (
          <EntryForm key={current.name} challenge={current} />
        ) : (
          <div className="register-panel">
            <h3>{next ? `“${next.name}” opens on ${next.opensOn}` : 'The challenges have finished'}</h3>
            <p className="challenge-note">
              {next
                ? 'The entry form will appear here. Follow us so you don’t miss the start.'
                : 'Thanks to everyone who took part. Follow us to see the winners.'}
            </p>
          </div>
        )}

        <div className="challenge-follow">
          <h3>{areChallengesOver() ? 'See the winners' : 'See the challenges and winners first'}</h3>
          <p className="challenge-note">We post every challenge and winner on both pages.</p>
          <div className="actions">
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="btn btn-ghost">
              Follow on Instagram <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a href={LINKEDIN_URL} target="_blank" rel="noreferrer" className="btn btn-ghost">
              Follow on LinkedIn <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
          <p className="challenge-note">
            Anyone can enter, even before registering. Challenges are optional: they don’t affect your registration or the
            hackathon judging, and following us isn’t required to win. They aren’t sponsored or run by Instagram or
            LinkedIn.
          </p>
        </div>
      </div>
    </>
  );
}
