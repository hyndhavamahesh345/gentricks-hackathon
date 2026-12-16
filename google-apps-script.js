/**
 * Paste this into your Google Sheet:
 * Extensions -> Apps Script -> Replace Code.gs -> Deploy -> Web app
 * Access: "Anyone" (Execute as: Me)
 * Copy the Web App URL into VITE_GOOGLE_SHEET_WEBHOOK_URL in .env / Vercel.
 *
 * Updating an existing deployment: paste, save, then
 * Deploy -> Manage deployments -> Edit -> Version: New version -> Deploy.
 * This keeps the same URL.
 */
var FEE_PER_PERSON = 99; // keep in sync with EVENT.fee in src/data.ts
var COL_TEAM = 1; // zero-based column positions in the sheet
var COL_EMAIL = 3;
var COL_UTR = 10;

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    // One registration at a time, so two requests can't both claim the same UTR.
    lock.waitLock(20000);
    return reply(register(JSON.parse(e.postData.contents)));
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'Could not save your registration. Please try again in a minute.' });
  } finally {
    lock.releaseLock();
  }
}

function register(data) {
  var team = clean(data.teamName);
  var leader = clean(data.leaderName);
  var email = clean(data.email);
  var phone = clean(data.phone);
  var college = clean(data.cityCollege);
  var utr = clean(data.utr).replace(/\s/g, '');
  var size = Number(data.teamSize);

  if (!team || !leader || !email || !phone || !college) {
    return { ok: false, error: 'Some team details are missing. Please go back and fill them in.' };
  }
  if ([1, 2, 3, 4, 5].indexOf(size) === -1) {
    return { ok: false, error: 'Team size must be between 1 and 5.' };
  }
  if (!/^\d{12}$/.test(utr)) {
    return { ok: false, error: 'Enter the 12-digit UTR from your payment receipt.' };
  }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Timestamp',
      'Team Name',
      'Leader Name',
      'Email',
      'Phone',
      'College / City',
      'Track',
      'Team Size',
      'Other Members',
      'Amount (INR)',
      'UPI UTR / Transaction ID',
      'Payment Status'
    ]);
  }

  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    // Older rows may hold the UTR as a number, which drops leading zeros.
    if (String(rows[i][COL_UTR]).trim().padStart(12, '0') !== utr) continue;
    // Same team retrying after a dropped connection: it is already saved.
    if (same(rows[i][COL_TEAM], team) && same(rows[i][COL_EMAIL], email)) return { ok: true };
    return { ok: false, error: 'This UTR has already been used for another registration. Please check it.' };
  }

  var members = Array.isArray(data.members) ? data.members.slice(0, size - 1).map(clean) : [];
  sheet.appendRow([
    new Date().toISOString(),
    asText(team),
    asText(leader),
    asText(email),
    asText(phone),
    asText(college),
    asText(clean(data.track)),
    size,
    asText(members.filter(String).join(', ')),
    size * FEE_PER_PERSON,
    asText(utr),
    'Pending Verification'
  ]);
  SpreadsheetApp.flush();
  return { ok: true };
}

function clean(value) {
  return String(value == null ? '' : value).trim().slice(0, 200);
}

function same(a, b) {
  return String(a).trim().toLowerCase() === b.toLowerCase();
}

/** A leading apostrophe makes Sheets store the value as plain text, never as a formula. It isn't displayed. */
function asText(value) {
  return value ? "'" + value : '';
}

function reply(result) {
  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}
