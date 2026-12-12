import { CheckCircle2, Copy, Check, ExternalLink, MessageCircle, QrCode } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

const FEE_PER_PERSON = 99;
const UPI_ID = (import.meta.env.VITE_UPI_ID || '').trim();
const UPI_NAME = (import.meta.env.VITE_UPI_NAME || 'GENTRICKS').trim();
const WEBHOOK_URL = (import.meta.env.VITE_GOOGLE_SHEET_WEBHOOK_URL || '').trim();
const WHATSAPP_URL = 'https://chat.whatsapp.com/F6F4Z2NukhG52S7xP9on9J';

export function RegisterSection() {
  const [teamSize, setTeamSize] = useState<1 | 2 | 3 | 4>(1);
  const [teamName, setTeamName] = useState('');
  const [leaderName, setLeaderName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [cityCollege, setCityCollege] = useState('');
  const [track, setTrack] = useState('Open Track');
  const [members, setMembers] = useState<string[]>(['', '', '']);
  const [utr, setUtr] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const amount = teamSize * FEE_PER_PERSON;
  const hasUpi = Boolean(UPI_ID && UPI_ID !== 'your-upi-id@bank');
  const noteText = teamName.trim() ? `Gentricks Hackathon - ${teamName.trim()}` : 'Gentricks Online Hackathon';
  const upiUri = hasUpi
    ? `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(UPI_NAME)}&am=${amount}&cu=INR&tn=${encodeURIComponent(noteText)}`
    : '';

  useEffect(() => {
    if (!upiUri) {
      setQrDataUrl('');
      return;
    }
    let active = true;
    QRCode.toDataURL(upiUri, {
      width: 220,
      margin: 2,
      color: { dark: '#0a0a08', light: '#f3f2ec' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [upiUri]);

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
          <h2 id="register-heading">Register &amp; Pay via UPI (0% Fee)</h2>
          <p className="register-sub">
            ₹99 per person · Team of 1–4 members. Pay directly via UPI and enter your 12-digit UTR / Transaction ID.
          </p>
        </div>

        <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="btn btn-secondary">
          <MessageCircle size={16} aria-hidden="true" />
          Join WhatsApp Community
        </a>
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
                  setUtr('');
                }}
              >
                Register Another Team
              </button>
            </div>
          </div>
        </div>
      ) : (
        <form className="register-grid" onSubmit={handleSubmit}>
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

              <label className="field">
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
              </label>
            </div>

            <div className="form-row">
              <label className="field">
                <span>Leader Full Name *</span>
                <input
                  required
                  placeholder="Your full name"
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

              <label className="field">
                <span>UPI Transaction / UTR ID *</span>
                <input
                  required
                  placeholder="12-digit UTR number after payment"
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                />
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

            {errorMsg && (
              <p className="form-error" role="alert">
                {errorMsg}
              </p>
            )}

            <button type="submit" className="btn btn-primary register-submit" disabled={status === 'submitting'}>
              {status === 'submitting' ? 'Submitting...' : `Complete Registration (₹${amount})`}
            </button>
          </div>

          <aside className="upi-card" aria-label="UPI Payment Details">
            <div className="upi-card-top">
              <span className="upi-label">Step 1 · Pay via UPI</span>
              <strong className="upi-amount">₹{amount}</strong>
            </div>
            <p className="upi-breakdown">
              {teamSize} {teamSize === 1 ? 'participant' : 'participants'} × ₹{FEE_PER_PERSON} (0% gateway fee)
            </p>

            {hasUpi ? (
              <>
                <div className="upi-qr-box">
                  {qrDataUrl ? (
                    <img src={qrDataUrl} alt={`UPI QR code for ₹${amount}`} width={196} height={196} />
                  ) : (
                    <QrCode size={64} aria-hidden="true" />
                  )}
                </div>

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
            ) : (
              <div className="upi-tbc-box">
                <QrCode size={40} aria-hidden="true" />
                <strong>UPI ID: [TO BE CONFIRMED]</strong>
                <span>Set VITE_UPI_ID in .env to display your live ₹{amount} UPI QR code and Pay button.</span>
              </div>
            )}

            <p className="upi-step2">Step 2 · Copy your 12-digit UTR / Transaction ID and paste it in the form.</p>
          </aside>
        </form>
      )}
    </div>
  );
}
