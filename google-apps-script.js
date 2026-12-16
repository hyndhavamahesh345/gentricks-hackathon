/**
 * Paste this into your Google Sheet:
 * Extensions -> Apps Script -> Replace Code.gs -> Deploy -> Web app
 * Access: "Anyone" (Execute as: Me)
 * Copy the Web App URL into VITE_GOOGLE_SHEET_WEBHOOK_URL in .env / Vercel.
 *
 * Updating an existing deployment: paste, save, then
 * Deploy -> Manage deployments -> Edit -> Version: New version -> Deploy.
 * This keeps the same URL.
 *
 * Checking payments: reload the Sheet, then use the menu Gentricks -> Check payments.
 * Paste your UPI app's payment export (with its header row) into the "Payments" tab first.
 */
var FEE_PER_PERSON = 99; // keep in sync with EVENT.fee in src/data.ts
var COL_TEAM = 1; // zero-based column positions in the sheet
var COL_EMAIL = 3;
var COL_SIZE = 7;
var COL_UTR = 10;
var COL_STATUS = 11;
var PAYMENTS_TAB = 'Payments';
var CHALLENGES_TAB = 'Challenges';
var PENDING = 'Pending Verification';

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    // One registration at a time, so two requests can't both claim the same UTR.
    lock.waitLock(20000);
    var data = JSON.parse(e.postData.contents);
    return reply(data.type === 'challenge' ? saveChallenge(data) : register(data));
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'Could not save this right now. Please try again in a minute.' });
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

  var sheet = registrationSheet();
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
    if (savedUtr(rows[i]) !== utr) continue;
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
    PENDING
  ]);
  SpreadsheetApp.flush();
  return { ok: true };
}

/** Saves a warm-up challenge entry to its own tab, ready for the team to review. */
function saveChallenge(data) {
  var challenge = clean(data.challenge);
  var team = clean(data.teamName);
  var link = clean(data.link).replace(/[?#].*$/, '').replace(/\/+$/, '');

  if (!challenge || !team) return { ok: false, error: 'Enter your name or team name.' };
  if (!/^https:\/\/([a-z]+\.)?(instagram\.com|linkedin\.com|lnkd\.in)\/\S+$/i.test(link)) {
    return { ok: false, error: 'Paste the full link to your Instagram or LinkedIn post.' };
  }

  var book = SpreadsheetApp.getActiveSpreadsheet();
  var teams = registrationSheet().getDataRange().getValues().slice(1);
  var sheet = book.getSheetByName(CHALLENGES_TAB) || book.insertSheet(CHALLENGES_TAB, book.getSheets().length);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Timestamp', 'Challenge', 'Name / Team', 'Post Link', 'Registered Team?', 'Status']);
  }

  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (postKey(rows[i][3]) !== postKey(link)) continue;
    if (!same(rows[i][2], team)) return { ok: false, error: 'Someone else has already entered this post.' };
    // Same entry sent again after a dropped connection: it is already saved.
    if (same(rows[i][1], challenge)) return { ok: true };
    return { ok: false, error: 'You already entered this post in another challenge. Please share a new post for this one.' };
  }

  var registered = teams.some(function (row) { return same(row[COL_TEAM], team); });
  sheet.appendRow([
    new Date().toISOString(),
    asText(challenge),
    asText(team),
    asText(link),
    registered ? 'Yes' : 'No match',
    'To review'
  ]);
  SpreadsheetApp.flush();
  return { ok: true };
}

/** One key per post, so www, /reel/ or a different link style can't enter the same post twice. */
function postKey(link) {
  var path = String(link).trim().replace(/[?#].*$/, '').replace(/\/+$/, '');
  var instagram = path.match(/instagram\.com\/(?:[^\/]+\/)?(?:p|reels?|tv)\/([^\/]+)/i);
  if (instagram) return 'instagram:' + instagram[1]; // post codes are case-sensitive
  var linkedin = /linkedin\.com/i.test(path) && path.match(/(?:activity|share|ugcPost)[:-](\d{15,})/i);
  if (linkedin) return 'linkedin:' + linkedin[1];
  return path.replace(/^https:\/\/(www\.)?([^\/]+)/i, function (all, www, host) { return host.toLowerCase(); });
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

/** The tab holding registrations, whichever order the tabs are in. */
function registrationSheet() {
  var sheets = SpreadsheetApp.getActiveSpreadsheet().getSheets().filter(function (sheet) {
    return sheet.getName() !== PAYMENTS_TAB && sheet.getName() !== CHALLENGES_TAB;
  });
  var existing = sheets.filter(function (sheet) {
    return sheet.getLastRow() > 0 && sheet.getRange(1, COL_TEAM + 1).getValue() === 'Team Name';
  })[0];
  return existing || sheets[0];
}

/** Older rows may hold the UTR as a number, which drops leading zeros. */
function savedUtr(row) {
  var utr = String(row[COL_UTR]).replace(/\s/g, '');
  return utr ? utr.padStart(12, '0') : '';
}

// ---------------------------------------------------------------------------
// Payment check: run from the Sheet's "Gentricks" menu
// ---------------------------------------------------------------------------

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Gentricks').addItem('Check payments', 'checkPayments').addToUi();
}

function checkPayments() {
  var ui = SpreadsheetApp.getUi();
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var tab = book.getSheetByName(PAYMENTS_TAB);
  if (!tab) tab = book.insertSheet(PAYMENTS_TAB, book.getSheets().length);
  if (tab.getLastRow() === 0) {
    ui.alert('Paste your payment export into the "Payments" tab, including its header row. Then run this again.');
    return;
  }

  var payments = readPayments(tab.getDataRange().getValues());
  if (!payments) {
    ui.alert('Could not find an "Amount" column in the "Payments" tab. Nothing was changed. Include the header row when you paste.');
    return;
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var summary;
  try {
    summary = markPayments(registrationSheet(), payments);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  ui.alert(summary);
}

/** Reads successful incoming payments from a pasted export. Returns null if there is no amount column. */
function readPayments(rows) {
  var headerRow = -1;
  var amountCol = -1;
  for (var i = 0; i < Math.min(rows.length, 30) && amountCol === -1; i++) {
    var names = rows[i].map(function (cell) { return String(cell).trim().toLowerCase(); });
    // Skip settlement, fee and refund columns: only what the customer paid counts.
    amountCol = names.findIndex(function (name) {
      return name.length < 40 && /amount|^credit/.test(name) && !/settle|fee|charge|gst|tax|refund|net|mdr/.test(name);
    });
    if (amountCol !== -1) headerRow = i;
  }
  if (amountCol === -1) return null;

  var headers = rows[headerRow].map(function (cell) { return String(cell).trim().toLowerCase(); });
  var payments = [];
  rows.slice(headerRow + 1).forEach(function (row) {
    var ignored = row.some(function (cell, col) {
      return /status|type/.test(headers[col]) && /fail|pending|declin|revers|refund|debit|cancel|unsuccess/i.test(String(cell));
    });
    var number = String(row[amountCol]).match(/-?\d[\d,]*(\.\d+)?/);
    var amount = number ? Number(number[0].replace(/,/g, '')) : 0;
    if (ignored || !(amount > 0)) return;

    var utrs = [];
    row.forEach(function (cell, col) {
      if (col === amountCol || /settle|phone|mobile/.test(headers[col])) return;
      var text = String(cell).trim();
      if (/utr|rrn|ref/.test(headers[col]) && /^\d{9,11}$/.test(text)) text = text.padStart(12, '0');
      utrs = utrs.concat(text.match(/(?<!\d)\d{12}(?!\d)/g) || []);
    });
    if (utrs.length) payments.push({ utrs: utrs, amount: amount });
  });
  return payments;
}

/** Updates the Payment Status column. Rows marked Paid, or with a status you typed yourself, are left alone. */
function markPayments(sheet, payments) {
  var rows = sheet.getDataRange().getValues();
  var claims = {};
  rows.slice(1).forEach(function (row) {
    var utr = savedUtr(row);
    if (utr) claims[utr] = (claims[utr] || 0) + 1;
  });

  var count = { paid: 0, wrong: 0, missing: 0, duplicate: 0, kept: 0 };
  for (var i = 1; i < rows.length; i++) {
    var utr = savedUtr(rows[i]);
    var current = String(rows[i][COL_STATUS] || '').trim();
    if (!utr && !rows[i][COL_TEAM]) continue;
    if (current && current !== PENDING && !/^(Not found|Wrong amount|Duplicate UTR)/.test(current)) {
      count.kept++;
      continue;
    }

    var payment = payments.filter(function (p) { return p.utrs.indexOf(utr) !== -1; })[0];
    var expected = Number(rows[i][COL_SIZE]) * FEE_PER_PERSON;
    var status;
    if (claims[utr] > 1) {
      status = 'Duplicate UTR';
      count.duplicate++;
    } else if (!payment) {
      status = 'Not found';
      count.missing++;
    } else if (payment.amount !== expected) {
      status = 'Wrong amount: paid ₹' + payment.amount + ', expected ₹' + expected;
      count.wrong++;
    } else {
      status = 'Paid';
      count.paid++;
    }
    if (status !== current) sheet.getRange(i + 1, COL_STATUS + 1).setValue(status);
  }

  // Someone may have paid without finishing the form, or mistyped their UTR.
  var unclaimed = payments.filter(function (p) {
    var isEntryFee = p.amount % FEE_PER_PERSON === 0 && p.amount <= FEE_PER_PERSON * 5;
    return isEntryFee && !p.utrs.some(function (utr) { return claims[utr]; });
  });

  var lines = [
    'Newly marked Paid: ' + count.paid,
    'Wrong amount: ' + count.wrong,
    'Not found: ' + count.missing,
    'Duplicate UTR: ' + count.duplicate,
    'Already Paid or set by you (unchanged): ' + count.kept
  ];
  if (unclaimed.length) {
    lines.push('', 'Entry-fee payments with no matching registration: ' + unclaimed.length);
    unclaimed.slice(0, 10).forEach(function (p) { lines.push('UTR ' + p.utrs[0] + ', ₹' + p.amount); });
    if (unclaimed.length > 10) lines.push('and ' + (unclaimed.length - 10) + ' more');
  }
  return lines.join('\n');
}
