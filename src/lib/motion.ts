import { useEffect, useState, type PointerEvent } from 'react';
import { isRegistrationOpen } from '../data';

/**
 * Adds `is-in` to every [data-reveal] element inside the page once it scrolls into view.
 * Re-runs when `key` changes (route changes), so new pages animate too.
 */
export function useReveal(key: unknown) {
  useEffect(() => {
    const pending = () => Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)'));
    if (!('IntersectionObserver' in window)) {
      pending().forEach((n) => n.classList.add('is-in'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    pending().forEach((n) => observer.observe(n));

    // Content that renders later (tab panels, data loaded from Firestore) gets observed too.
    const mutations = new MutationObserver(() => pending().forEach((n) => observer.observe(n)));
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [key]);
}

export interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
}

export function useCountdown(targetIso: string | undefined): Countdown | null {
  const target = targetIso ? Date.parse(targetIso) : NaN;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (Number.isNaN(target)) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [target]);

  if (Number.isNaN(target)) return null;
  const diff = Math.max(0, target - now);
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
    done: diff === 0,
  };
}

/** True until registration closes. Updates by itself if the page is open at that moment. */
export function useRegistrationOpen(): boolean {
  const [open, setOpen] = useState(isRegistrationOpen);

  useEffect(() => {
    const id = window.setInterval(() => setOpen(isRegistrationOpen()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return open;
}

/** Pointer-follow glow: sets --mx / --my on the element for the CSS spotlight. */
export function trackPointer(event: PointerEvent<HTMLElement>) {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  el.style.setProperty('--my', `${event.clientY - rect.top}px`);
}
