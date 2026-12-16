/** Keeps the registration on this device so a reload doesn't lose it. */

export type TeamSize = 1 | 2 | 3 | 4 | 5;

export interface Draft {
  /** 3 = registered, so a reload still shows the community step. */
  step: 1 | 2 | 3;
  teamSize: TeamSize;
  teamName: string;
  leaderName: string;
  email: string;
  phone: string;
  cityCollege: string;
  track: string;
  members: string[];
  utr: string;
}

const KEY = 'gentricks_hackathon_draft';
const MAX_AGE = 24 * 60 * 60 * 1000;

const EMPTY: Draft = {
  step: 1,
  teamSize: 1,
  teamName: '',
  leaderName: '',
  email: '',
  phone: '',
  cityCollege: '',
  track: 'Software Product',
  members: ['', '', '', ''],
  utr: '',
};

export function loadDraft(): Draft {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved?.draft && Date.now() - saved.savedAt < MAX_AGE) return { ...EMPTY, ...saved.draft };
    localStorage.removeItem(KEY);
  } catch {
    // storage blocked or unreadable: start fresh
  }
  return EMPTY;
}

export function saveDraft(draft: Draft) {
  try {
    if (JSON.stringify(draft) === JSON.stringify(EMPTY)) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now(), draft }));
  } catch {
    // storage blocked: the form still works, it just won't survive a reload
  }
}
