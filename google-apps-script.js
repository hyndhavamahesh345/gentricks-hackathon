/**
 * Paste this into your Google Sheet:
 * Extensions -> Apps Script -> Replace Code.gs -> Deploy -> Web app
 * Access: "Anyone" (Execute as: Me)
 * Copy the Web App URL into VITE_GOOGLE_SHEET_WEBHOOK_URL in .env / Vercel.
 */
function doPost(e) {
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

  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    new Date().toISOString(),
    data.teamName || '',
    data.leaderName || '',
    data.email || '',
    data.phone || '',
    data.cityCollege || '',
    data.track || '',
    data.teamSize || 1,
    (data.members || []).join(', '),
    data.amount || 99,
    data.utr || '',
    'Pending Verification'
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
