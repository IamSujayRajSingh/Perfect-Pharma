// Saves every order and enquiry to a Google Sheet and emails the shop.
// 1. In the shop's Google account create a Sheet, then Extensions > Apps Script. Paste this file.
// 2. Set NOTIFY below. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
// 3. Copy the web app URL into "formEndpoint" in config.json and run: node build.mjs
const NOTIFY = 'bahubaliainapure16@gmail.com';
const COLS = ['type', 'name', 'phone', 'pin', 'address', 'items', 'total', 'about', 'message', 'page', 'source'];

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (!/^[6-9]\d{9}$/.test(d.phone) || !d.name) return reply(false);
    d.source = JSON.stringify(d.source || {});
    // A leading apostrophe stops a cell being read as a formula.
    const row = COLS.map(k => String(d[k] == null ? '' : d[k]).slice(0, 2000)).map(v => /^[=+\-@\t\r]/.test(v) ? "'" + v : v);
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
      if (!sheet.getLastRow()) sheet.appendRow(['time', ...COLS, 'status']);
      sheet.appendRow([new Date(), ...row, 'New']);
    } finally { lock.releaseLock(); }
    // The row is already saved, so an email problem must not fail the order.
    try { MailApp.sendEmail(NOTIFY, 'Website: ' + row[0] + ' from ' + row[1], COLS.map((k, i) => row[i] && k + ': ' + row[i]).filter(Boolean).join('\n')); } catch (err) { console.error(err); }
    return reply(true);
  } catch (err) { console.error(err); return reply(false); }
}
function reply(ok) { return ContentService.createTextOutput(JSON.stringify({ ok })).setMimeType(ContentService.MimeType.JSON); }
