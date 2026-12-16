import { useRef, type PointerEvent } from 'react';
import { EVENT } from '../data';
import { useCountdown } from '../lib/motion';

export interface PassProps {
  team?: string;
  leader?: string;
  track?: string;
  size?: number;
  stamped?: boolean;
  printing?: boolean;
}

/** Small stable hash so the same team name always gets the same pass number and barcode. */
function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function Barcode({ seed }: { seed: number }) {
  const bars: number[] = [];
  let s = seed || 1;
  for (let i = 0; i < 38; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    bars.push(1 + (s % 4));
  }
  let x = 0;
  return (
    <svg className="pass-barcode" viewBox="0 0 160 40" preserveAspectRatio="none" aria-hidden="true">
      {bars.map((w, i) => {
        const rect = i % 2 === 0 ? <rect key={i} x={x} y="0" width={w} height="40" /> : null;
        x += w + 1.2;
        return rect;
      })}
    </svg>
  );
}

export function Pass({ team, leader, track, size = 1, stamped = false, printing = false }: PassProps) {
  const ref = useRef<HTMLDivElement>(null);
  const time = useCountdown(EVENT.startsAt);
  const name = team?.trim() || 'Your team';
  const seed = hash(name.toLowerCase());
  const number = String((seed % 9000) + 1000);

  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(x * 12).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
    el.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
  };

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <div className={'pass-stage' + (printing ? ' is-printing' : '')} onPointerMove={tilt} onPointerLeave={reset}>
      <div ref={ref} className="pass" role="img" aria-label={`Builder pass for ${name}, ${EVENT.date}`}>
        <div className="pass-shine" aria-hidden="true" />
        <div className="pass-slot" aria-hidden="true" />

        <div className="pass-head">
          <span>Builder pass</span>
          <span>Nº {number}</span>
        </div>

        <p className="pass-event">Gentricks Online Hackathon</p>
        <p className={'pass-team' + (team?.trim() ? '' : ' is-placeholder')}>{name}</p>

        <dl className="pass-fields">
          <div>
            <dt>Lead</dt>
            <dd>{leader?.trim() || '—'}</dd>
          </div>
          <div>
            <dt>Track</dt>
            <dd>{track || 'Pick one'}</dd>
          </div>
          <div>
            <dt>Team</dt>
            <dd>{size === 1 ? '1 member' : `${size} members`}</dd>
          </div>
          <div>
            <dt>Entry</dt>
            <dd>₹{size * EVENT.fee}</dd>
          </div>
        </dl>

        <div className="pass-tear" aria-hidden="true" />

        <div className="pass-stub">
          <div>
            <span className="pass-date">{EVENT.date}</span>
            <span className="pass-where">Online · across India</span>
          </div>
          {time && !time.done ? (
            <span className="pass-count">
              {time.days}d {String(time.hours).padStart(2, '0')}h {String(time.minutes).padStart(2, '0')}m
            </span>
          ) : null}
        </div>
        <Barcode seed={seed} />

        {stamped ? (
          <span className="pass-stamp" aria-hidden="true">
            Received
          </span>
        ) : null}
      </div>
    </div>
  );
}
