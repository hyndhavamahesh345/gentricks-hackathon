const WEBHOOK_URL = (import.meta.env.VITE_GOOGLE_SHEET_WEBHOOK_URL || '').trim();

/** False when the Google Sheet URL isn't configured, so forms can say so instead of losing entries. */
export const SHEET_READY = Boolean(WEBHOOK_URL) && !WEBHOOK_URL.includes('YOUR_SCRIPT_ID');

export interface SheetReply {
  ok?: boolean;
  error?: string;
}

/** Sends one entry to the Apps Script web app. Throws if the reply can't be read. */
export async function postToSheet(payload: object): Promise<SheetReply> {
  // text/plain avoids a CORS preflight, which Apps Script can't answer. The reply itself is readable.
  const res = await fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
  return (await res.json()) as SheetReply;
}
