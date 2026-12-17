import { ArrowLeft, ArrowRight, Check, Copy, ExternalLink, MessageCircle } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { EVENT, WHATSAPP_URL, areChallengesOver } from '../data';
import { loadDraft, saveDraft, type TeamSize } from '../lib/draft';
import { useRegistrationOpen } from '../lib/motion';
import { SHEET_READY, postToSheet } from '../lib/sheet';
import { qrPath, upiLink } from '../lib/upi';
import { Pass } from './Pass';

const FEE_PER_PERSON = EVENT.fee;
const UPI_ID = (import.meta.env.VITE_UPI_ID || '6305081722@ybl').trim();
// The account behind Gentricks' own PhonePe QR code.
const UPI_QR_ID = '6305081722@axl';
const UPI_NAME = (import.meta.env.VITE_UPI_NAME || 'GENTRICKS').trim();
const CAN_REGISTER = SHEET_READY;

// Browser-checked patterns, so mistakes are caught before anyone pays.
const NOT_BLANK = '.*\\S.*';
const EMAIL_PATTERN = '[^@\\s]+@[^@\\s]+\\.[^@\\s.]{2,}';
const PHONE_PATTERN = '\\s*(\\+?91[\\s\\-]*|0)?[6-9]([\\s\\-]*[0-9]){9}\\s*';

const STEPS = ['Team details', 'Pay and confirm', 'Join the community'];

export function RegisterSection() {
  const [draft] = useState(loadDraft);
  const [step, setStep] = useState<1 | 2>(CAN_REGISTER && draft.step !== 1 ? 2 : 1);
  const [teamSize, setTeamSize] = useState<TeamSize>(draft.teamSize);
  const [teamName, setTeamName] = useState(draft.teamName);
  const [leaderName, setLeaderName] = useState(draft.leaderName);
  const [email, setEmail] = useState(draft.email);
  const [phone, setPhone] = useState(draft.phone);
  const [cityCollege, setCityCollege] = useState(draft.cityCollege);
  const [track, setTrack] = useState(draft.track);
  const [members, setMembers] = useState<string[]>(draft.members);
  const [utr, setUtr] = useState(draft.utr);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>(
    draft.step === 3 ? 'success' : 'idle',
  );
  const [errorMsg, setErrorMsg] = useState('');

  const panelRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);
  const current = status === 'success' ? 3 : step;
  const lastStep = useRef(1);

  // Phones often reload the page after a trip to the UPI app or WhatsApp, so keep the registration.
  useEffect(() => {
    saveDraft({ step: current, teamSize, teamName, leaderName, email, phone, cityCollege, track, members, utr });
  }, [current, teamSize, teamName, leaderName, email, phone, cityCollege, track, members, utr]);

  // Bring the new step into view and tell screen readers about it.
  useEffect(() => {
    if (lastStep.current === current) return;
    lastStep.current = current;
    panelRef.current?.focus({ preventScroll: true });
    stepsRef.current?.scrollIntoView({ block: 'start' });
  }, [current]);

  const registerAnother = () => {
    setTeamSize(1);
    setTeamName('');
    setLeaderName('');
    setEmail('');
    setPhone('');
    setCityCollege('');
    setTrack('Software Product');
    setMembers(['', '', '', '']);
    setUtr('');
    setStep(1);
    setStatus('idle');
  };

  const open = useRegistrationOpen();
  const canContinue = CAN_REGISTER && open;
  const amount = teamSize * FEE_PER_PERSON;
  const hasUpi = Boolean(UPI_ID && UPI_ID !== 'your-upi-id@bank');
  const noteText = teamName.trim() ? `Gentricks Hackathon ${teamName.trim()}` : 'Gentricks Online Hackathon';
  const upiUri = upiLink({ id: UPI_ID, name: UPI_NAME, amount, note: noteText });
  const qrUri = upiLink({ id: UPI_QR_ID, name: UPI_NAME, amount, note: noteText });
  const qr = useMemo(() => qrPath(qrUri), [qrUri]);

  const handleCopyUpi = async () => {
    if (!hasUpi) return;
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleMemberChange = (idx: number, value: string) => {
    setMembers((prev) => prev.map((m, i) => (i === idx ? value : m)));
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canContinue) return;
    setErrorMsg('');
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanUtr = utr.replace(/\s/g, '');
    if (!/^\d{12}$/.test(cleanUtr)) {
      setErrorMsg('Enter the 12-digit UTR from your payment receipt. It has numbers only.');
      return;
    }
    setUtr(cleanUtr);

    setStatus('submitting');
    const payload = {
      teamName: teamName.trim(),
      leaderName: leaderName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      cityCollege: cityCollege.trim(),
      track,
      teamSize,
      members: members.slice(0, teamSize - 1).map((m) => m.trim()).filter(Boolean),
      amount,
      utr: cleanUtr,
    };

    try {
      const result = await postToSheet(payload);
      if (result.ok !== true) {
        setStatus('error');
        setErrorMsg(result.error || 'Could not save your registration. Please try again.');
        return;
      }
      setStatus('success');
    } catch {
      setStatus('error');
      setErrorMsg('We couldn’t confirm your registration. Don’t pay again: press the button to retry, or message us on WhatsApp.');
    }
  };

  const sizeLabel = (n: number) => (n === 1 ? '1 member' : `${n} members`);
  const trackName = track === 'Graphify Track' ? 'Graphify' : 'Own system';

  // Teams already on the payment or community step can still finish.
  if (!open && current === 1) {
    return (
      <div className="register-closed">
        <h2 id="register-heading" className="section-title">
          Registration has closed
        </h2>
        <p className="register-intro">
          It closed on {EVENT.registrationDeadline}, so please don’t pay now. If you’ve already paid or registered, or
          have a question, message us in the WhatsApp community.
        </p>
        <div className="actions">
          <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="btn btn-primary btn-lg">
            <MessageCircle size={16} aria-hidden="true" />
            Join WhatsApp community
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="register-grid">
      <div className="register-main">
        <h2 id="register-heading" className="section-title">
          Claim your pass
        </h2>
        <p className="register-intro">
          Fill in your team and watch your pass update. Then pay ₹{FEE_PER_PERSON} per person by UPI and enter the
          payment reference. Last, join our WhatsApp community, where we share updates with every team.
        </p>
        <p className="register-deadline">
          {open ? 'Registration closes on' : 'Registration closed on'} <strong>{EVENT.registrationDeadline}</strong>.
          {!open && current === 2 && ' You’d already started, so you can still finish here.'}
        </p>

        <ol ref={stepsRef} className="steps" aria-label="Registration steps">
          {STEPS.map((label, i) => {
            const n = i + 1;
            return (
              <li
                key={label}
                className={n === current ? 'is-active' : n < current ? 'is-done' : ''}
                aria-current={n === current ? 'step' : undefined}
              >
                <span className="steps-num">{n < current ? <Check size={13} aria-hidden="true" /> : n}</span>
                {label}
              </li>
            );
          })}
        </ol>

        <div
          ref={panelRef}
          className="register-panel"
          role="group"
          tabIndex={-1}
          aria-label={`Step ${current} of ${STEPS.length}: ${STEPS[current - 1]}`}
        >
          {status === 'success' ? (
            <div className="register-done" role="status">
              <h3>One last step: join the community</h3>
              <p>
                We’ve received the registration for <strong>{teamName}</strong>. Now join our WhatsApp community so you
                don’t miss event updates. Ask your teammates to join too.
              </p>
              <div className="actions">
                <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="btn btn-primary btn-lg">
                  <MessageCircle size={16} aria-hidden="true" />
                  Join WhatsApp community
                </a>
                {open && (
                  <button type="button" className="btn btn-ghost btn-lg" onClick={registerAnother}>
                    Register another team
                  </button>
                )}
              </div>
              <p className="register-receipt">
                {sizeLabel(teamSize)} · ₹{amount} · UTR <code>{utr}</code>. We’ll check the payment and confirm your place on
                email or WhatsApp. Take a screenshot for your records.
              </p>
              {!areChallengesOver() && (
                <p>
                  Want to get featured before the hackathon? <a href="#challenges">Try the warm-up challenges</a>.
                </p>
              )}
            </div>
          ) : step === 1 ? (
            <form className="register-form" onSubmit={handleNextStep}>
              <div className="field field-full">
                <span id="size-label">Team size</span>
                <div className="size-picker" role="group" aria-labelledby="size-label">
                  {([1, 2, 3, 4, 5] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      className="size-btn"
                      aria-pressed={teamSize === n}
                      onClick={() => setTeamSize(n)}
                    >
                      {sizeLabel(n)}
                    </button>
                  ))}
                </div>
              </div>

              <label className="field">
                <span>Team name</span>
                <input
                  required
                  pattern={NOT_BLANK}
                  title="Enter your team name"
                  placeholder="e.g. ByteBuilders"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                />
              </label>

              <label className="field">
                <span>Track</span>
                <select value={track} onChange={(e) => setTrack(e.target.value)}>
                  <option value="Software Product">Build your own system</option>
                  <option value="Graphify Track">Graphify track</option>
                </select>
              </label>

              <label className="field">
                <span>Team leader’s name</span>
                <input
                  required
                  pattern={NOT_BLANK}
                  title="Enter the team leader’s full name"
                  autoComplete="name"
                  placeholder="Full name"
                  value={leaderName}
                  onChange={(e) => setLeaderName(e.target.value)}
                />
              </label>

              <label className="field">
                <span>Email</span>
                <input
                  required
                  type="email"
                  pattern={EMAIL_PATTERN}
                  title="Enter a full email address, like you@example.com"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>

              <label className="field">
                <span>WhatsApp number</span>
                <input
                  required
                  type="tel"
                  pattern={PHONE_PATTERN}
                  title="Enter a 10-digit Indian mobile number"
                  autoComplete="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </label>

              <label className="field">
                <span>College or city</span>
                <input
                  required
                  pattern={NOT_BLANK}
                  title="Enter your college or city"
                  placeholder="e.g. Hyderabad"
                  value={cityCollege}
                  onChange={(e) => setCityCollege(e.target.value)}
                />
              </label>

              {teamSize > 1 && (
                <fieldset className="members field-full">
                  <legend>Teammates (optional now, you can add them later)</legend>
                  <div className="members-grid">
                    {Array.from({ length: teamSize - 1 }).map((_, idx) => (
                      <label key={idx} className="field">
                        <span>Member {idx + 2}</span>
                        <input
                          placeholder="Full name"
                          value={members[idx]}
                          onChange={(e) => handleMemberChange(idx, e.target.value)}
                        />
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              <div className="form-foot field-full">
                <p className="form-total">
                  Total <strong>₹{amount}</strong>
                </p>
                <button type="submit" className="btn btn-primary btn-lg" disabled={!canContinue}>
                  Continue to payment
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </form>
          ) : (
            <form className="pay" onSubmit={handleSubmit}>
              {open && (
                <button type="button" className="back-link" onClick={() => setStep(1)}>
                  <ArrowLeft size={15} aria-hidden="true" />
                  Edit team details
                </button>
              )}

              <div className="pay-grid">
                <div className="upi" aria-label="UPI payment">
                  <div className="upi-top">
                    <span>Pay by UPI</span>
                    <strong>₹{amount}</strong>
                  </div>
                  <p className="upi-breakdown">
                    {teamSize} × ₹{FEE_PER_PERSON}. Your UPI app should show ₹{amount}. If it doesn’t, enter it yourself.
                  </p>
                  <div className="upi-qr">
                    <svg
                      viewBox={`0 0 ${qr.size} ${qr.size}`}
                      role="img"
                      aria-label={`UPI QR code to pay Gentricks ₹${amount}`}
                      shapeRendering="crispEdges"
                    >
                      <path d={qr.path} />
                    </svg>
                  </div>
                  {hasUpi && (
                    <>
                      <div className="upi-id">
                        <code>{UPI_ID}</code>
                        <button type="button" className="upi-copy" onClick={handleCopyUpi}>
                          {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                          <span>{copied ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <a href={upiUri} className="btn btn-ghost upi-app">
                        Pay ₹{amount} in a UPI app <ExternalLink size={15} aria-hidden="true" />
                      </a>
                    </>
                  )}
                </div>

                <div className="confirm">
                  <h3>Enter your payment reference</h3>
                  <p>
                    After paying <strong>₹{amount}</strong> in PhonePe, GPay or Paytm, copy the 12-digit UTR
                    (numbers only) from the receipt and paste it here.
                  </p>
                  <label className="field">
                    <span>UTR number</span>
                    <input
                      required
                      inputMode="numeric"
                      placeholder="12-digit UTR"
                      value={utr}
                      onChange={(e) => setUtr(e.target.value)}
                    />
                  </label>

                  {errorMsg && (
                    <p className="form-error" role="alert">
                      {errorMsg}
                    </p>
                  )}

                  <button type="submit" className="btn btn-primary btn-lg confirm-btn" disabled={status === 'submitting'}>
                    {status === 'submitting' ? 'Submitting…' : `Complete registration · ₹${amount}`}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>

      <aside className="register-pass" aria-label="Your pass preview">
        <Pass team={teamName} leader={leaderName} track={trackName} size={teamSize} stamped={status === 'success'} />
      </aside>
    </div>
  );
}
