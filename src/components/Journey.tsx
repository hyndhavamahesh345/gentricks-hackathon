import { Check } from 'lucide-react';
import type { CSSProperties } from 'react';
import { EVENT, areChallengesOver, isRegistrationOpen, schedule } from '../data';
import { useCountdown, useReveal } from '../lib/motion';

const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;

/** "How it runs" as a road, with a small ticket showing where today falls on it. */
export function Journey() {
  useReveal('journey');
  const left = useCountdown(EVENT.startsAt); // also re-renders every second, so stages change on time
  const now = Date.now();
  const starts = schedule.map((s) => Date.parse(s.from));
  const current = Math.max(0, starts.filter((t) => now >= t).length - 1);

  const isOver = now >= Date.parse(EVENT.endsAt);
  const hasStarted = now >= Date.parse(EVENT.startsAt);
  const timeLeft =
    left && left.days > 0
      ? plural(left.days, 'day')
      : left && left.hours > 0
        ? plural(left.hours, 'hour')
        : plural(Math.max(1, left?.minutes ?? 1), 'minute');
  const ticket = isOver ? 'Judging' : hasStarted ? 'Hacking' : `${timeLeft} to go`;

  // Share of the stretch already travelled, kept clear of the dots at either end.
  const next = starts[current + 1];
  const at = next ? Math.min(0.88, Math.max(0.16, (now - starts[current]) / (next - starts[current]))) : 0;

  return (
    <>
      <p className="day-status">
        {isOver ? (
          <>
            <strong>The hackathon has finished.</strong> Judging and results come next.
          </>
        ) : hasStarted ? (
          <>
            <strong>The hackathon is on today.</strong> Build, record your demo and submit.
          </>
        ) : (
          <>
            <strong>The hackathon hasn’t started yet.</strong> It begins on {EVENT.date}.
          </>
        )}
      </p>

      <ol className="day" data-reveal>
        {schedule.map((s, i) => {
          // Between the last challenge and the hackathon, warm-up is finished but nothing new has begun.
          const isDone = i < current || (i === 1 && current === 1 && areChallengesOver());
          const isCurrent = i === current && !isDone;
          const state = isDone ? 'is-done' : isCurrent ? 'is-current' : 'is-next';
          const isRegister = i === 0;
          const isOpen = isRegister && isRegistrationOpen();
          const when = isRegister && !isOpen ? 'Closed' : s.when;
          return (
            <li
              key={s.title}
              className={`day-step ${state}`}
              aria-current={isCurrent ? 'step' : undefined}
              style={{ '--at': i < current ? 1 : i === current ? at : 0 } as CSSProperties}
            >
              <span className="day-road" aria-hidden="true" />
              <span className="day-dot">{isDone && <Check size={13} strokeWidth={3} aria-label="Done" />}</span>
              {i === current && (
                <>
                  <span className="day-pin" aria-hidden="true" />
                  <span className="day-ticket" aria-hidden="true">
                    <small>You are here</small>
                    <strong>{ticket}</strong>
                  </span>
                </>
              )}
              <span className={'day-time' + (isOpen || isCurrent ? ' is-on' : '')}>{when}</span>
              <h3>{s.title}</h3>
              <p>{s.copy}</p>
            </li>
          );
        })}
      </ol>
    </>
  );
}
