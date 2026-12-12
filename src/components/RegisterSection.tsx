import { ArrowLeft, ArrowRight, Check, CheckCircle2, Copy, ExternalLink, MessageCircle } from 'lucide-react';
import { useState } from 'react';

const FEE_PER_PERSON = 99;
const UPI_ID = (import.meta.env.VITE_UPI_ID || '6305081722@ybl').trim();
const UPI_NAME = (import.meta.env.VITE_UPI_NAME || 'GENTRICKS').trim();
const WEBHOOK_URL = (import.meta.env.VITE_GOOGLE_SHEET_WEBHOOK_URL || '').trim();
const WHATSAPP_URL = 'https://chat.whatsapp.com/F6F4Z2NukhG52S7xP9on9J';

export function RegisterSection() {
  const [step, setStep] = useState<1 | 2>(1);
  const [teamSize, setTeamSize] = useState<1 | 2 | 3 | 4>(1);
  const [teamName, setTeamName] = useState('');
  const [leaderName, setLeaderName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [cityCollege, setCityCollege] = useState('');
  const [track, setTrack] = useState('Open Track');
  const [members, setMembers] = useState<string[]>(['', '', '']);
  const [utr, setUtr] = useState('');
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const amount = teamSize * FEE_PER_PERSON;
  const hasUpi = Boolean(UPI_ID && UPI_ID !== 'your-upi-id@bank');
  const noteText = teamName.trim() ? `Gentricks Hackathon - ${teamName.trim()}` : 'Gentricks Online Hackathon';
  const upiUri = hasUpi
    ? `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(UPI_NAME)}&am=${amount}&cu=INR&tn=${encodeURIComponent(noteText)}`
    : '';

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
    setErrorMsg('');
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanUtr = utr.trim();
    if (cleanUtr.length < 8) {
      setErrorMsg('Please enter a valid UPI Transaction / UTR ID.');
      return;
    }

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
      if (WEBHOOK_URL && !WEBHOOK_URL.includes('YOUR_SCRIPT_ID')) {
        await fetch(WEBHOOK_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
        });
      } else {
        const existing = JSON.parse(localStorage.getItem('gentricks_hackathon_registrations') || '[]');
        existing.push({ ...payload, submittedAt: new Date().toISOString() });
        localStorage.setItem('gentricks_hackathon_registrations', JSON.stringify(existing));
      }
      setStatus('success');
    } catch {
      setStatus('error');
      setErrorMsg('Could not submit right now. Please try again or reach out on WhatsApp.');
    }
  };

  return (
    <div className="register-panel">
      <div className="register-panel-head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            07 / Register
          </p>
          <h2 id="register-heading">Register &amp; Pay via UPI</h2>
          <p className="register-sub">
            ₹99 per person · Team of 1–4 members. Fill your team details, then pay via UPI.
          </p>
        </div>

        {status !== 'success' && (
          <div className="step-indicator" aria-label="Registration steps">
            <div className={`step-pill ${step === 1 ? 'is-active' : 'is-done'}`}>
              <span className="step-pill-num">01</span>
              <span>Team Details</span>
            </div>
            <span className="step-divider" aria-hidden="true">→</span>
            <div className={`step-pill ${step === 2 ? 'is-active' : ''}`}>
              <span className="step-pill-num">02</span>
              <span>Pay &amp; Confirm</span>
            </div>
          </div>
        )}
      </div>

      {status === 'success' ? (
        <div className="register-success" role="status">
          <CheckCircle2 size={32} aria-hidden="true" />
          <div>
            <h3>Registration Submitted</h3>
            <p>
              We received your registration for <strong>{teamName}</strong> (Team of {teamSize} · ₹{amount}) with UTR{' '}
              <code>{utr}</code>. Our team will verify the payment and confirm via email/WhatsApp.
            </p>
            <div className="register-success-actions">
              <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="btn btn-primary">
                <MessageCircle size={16} aria-hidden="true" />
                Join WhatsApp Community
              </a>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setStatus('idle');
                  setStep(1);
                  setUtr('');
                }}
              >
                Register Another Team
              </button>
            </div>
          </div>
        </div>
      ) : step === 1 ? (
        <form className="register-step1" onSubmit={handleNextStep}>
          <div className="register-form-fields">
            <div className="form-row">
              <label className="field">
                <span>Team Name *</span>
                <input
                  required
                  placeholder="e.g. ByteBuilders"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                />
              </label>

              <div className="field">
                <span>Team Size (₹99 / person) *</span>
                <div className="size-selector" role="group" aria-label="Team size">
                  {([1, 2, 3, 4] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`size-btn ${teamSize === n ? 'is-active' : ''}`}
                      onClick={() => setTeamSize(n)}
                    >
                      {n} {n === 1 ? 'Solo' : 'Members'} · ₹{n * FEE_PER_PERSON}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="form-row">
              <label className="field">
                <span>Team Leader Name *</span>
                <input
                  required
                  placeholder="Team leader full name"
                  value={leaderName}
                  onChange={(e) => setLeaderName(e.target.value)}
                />
              </label>

              <label className="field">
                <span>Email Address *</span>
                <input
                  required
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
            </div>

            <div className="form-row">
              <label className="field">
                <span>WhatsApp / Phone Number *</span>
                <input
                  required
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </label>

              <label className="field">
                <span>College / City *</span>
                <input
                  required
                  placeholder="e.g. Hyderabad / IIT / NIT"
                  value={cityCollege}
                  onChange={(e) => setCityCollege(e.target.value)}
                />
              </label>
            </div>

            <div className="form-row">
              <label className="field">
                <span>Track *</span>
                <select value={track} onChange={(e) => setTrack(e.target.value)}>
                  <option value="Open Track">Open Track</option>
                  <option value="Partner Track [TO BE CONFIRMED]">Partner Track — [TO BE CONFIRMED]</option>
                </select>
              </label>
            </div>

            {teamSize > 1 && (
              <div className="members-group">
                <span className="members-label">Teammate Names (Optional now, can update later)</span>
                <div className="form-row">
                  {Array.from({ length: teamSize - 1 }).map((_, idx) => (
                    <label key={idx} className="field">
                      <span>Member {idx + 2} Name</span>
                      <input
                        placeholder={`Teammate ${idx + 2} full name`}
                        value={members[idx]}
                        onChange={(e) => handleMemberChange(idx, e.target.value)}
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="step-footer">
              <div className="step-total">
                <span>Total Fee</span>
                <strong>₹{amount}</strong>
                <small>
                  ({teamSize} {teamSize === 1 ? 'person' : 'people'} × ₹{FEE_PER_PERSON})
                </small>
              </div>
              <button type="submit" className="btn btn-primary step-next-btn">
                Next: Pay ₹{amount}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </form>
      ) : (
        <form className="register-step2" onSubmit={handleSubmit}>
          <div className="step2-summary-bar">
            <div className="step2-summary-info">
              <strong>{teamName}</strong>
              <span>
                {leaderName} · {teamSize} {teamSize === 1 ? 'Solo' : 'Members'} · {track}
              </span>
            </div>
            <button type="button" className="btn btn-secondary step-back-btn" onClick={() => setStep(1)}>
              <ArrowLeft size={15} aria-hidden="true" />
              Edit Details
            </button>
          </div>

          <div className="step2-grid">
            <aside className="upi-card" aria-label="UPI Payment Details">
              <div className="upi-card-top">
                <span className="upi-label">Scan &amp; Pay via UPI</span>
                <strong className="upi-amount">₹{amount}</strong>
              </div>
              <p className="upi-breakdown">
                {teamSize} {teamSize === 1 ? 'participant' : 'participants'} × ₹{FEE_PER_PERSON}
              </p>

              <div className="upi-qr-box">
                <img src="/upi-scanner.jpg" alt={`Scan to pay ₹${amount} via PhonePe, GPay, or Paytm`} width={210} height={210} />
              </div>

              {hasUpi && (
                <>
                  <div className="upi-id-row">
                    <code>{UPI_ID}</code>
                    <button type="button" className="upi-copy-btn" onClick={handleCopyUpi}>
                      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  <a href={upiUri} className="btn btn-secondary upi-intent-btn">
                    Pay ₹{amount} in UPI App <ExternalLink size={15} aria-hidden="true" />
                  </a>
                </>
              )}
            </aside>

            <div className="step2-confirm-box">
              <p className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                Final Step
              </p>
              <h3>Enter Payment UTR to Confirm</h3>
              <p className="step2-help">
                After paying <strong>₹{amount}</strong> via PhonePe, GPay, or Paytm, copy the 12-digit UTR / Transaction
                ID from your payment receipt and enter it below.
              </p>

              <label className="field">
                <span>UPI Transaction / UTR ID *</span>
                <input
                  required
                  placeholder="Enter 12-digit UTR number"
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                />
              </label>

              {errorMsg && (
                <p className="form-error" role="alert">
                  {errorMsg}
                </p>
              )}

              <button type="submit" className="btn btn-primary register-submit" disabled={status === 'submitting'}>
                {status === 'submitting' ? 'Submitting...' : `Complete Registration (₹${amount})`}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
