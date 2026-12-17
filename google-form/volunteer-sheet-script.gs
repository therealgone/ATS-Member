// ATS volunteer sheet: lets the admin dashboard set Status and Role.
// Paste this into the VOLUNTEER response sheet: Extensions → Apps Script.
// Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
// The website must send this same TOKEN (it is in lib/sheetWrite.js).

const TOKEN = 'K8uAj476hwhMKrmQcdPyUntu';

function doGet() {
  return json({ ok: true, sheet: SpreadsheetApp.getActive().getName() });
}

function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents || '{}');
    if (b.token !== TOKEN) return json({ ok: false, error: 'token' });

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      return json(update(b));
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function update(b) {
  // The responses tab is the one whose header has the WhatsApp question.
  const sh = SpreadsheetApp.getActive().getSheets().find((s) =>
    s.getLastRow() > 0 &&
    s.getRange(1, 1, 1, s.getLastColumn()).getValues()[0].some((h) => /whatsapp/i.test(h))
  );
  if (!sh) return { ok: false, error: 'No sheet with a WhatsApp column' };

  const data = sh.getDataRange().getValues();
  const head = data[0].map((h) => String(h).trim().toLowerCase());
  const col = (...keys) => head.findIndex((h) => keys.some((k) => h.includes(k)));

  // Status and Role columns: use them if they exist, else add them at the end.
  let st = head.findIndex((h) => h === 'status' || h.startsWith('status'));
  if (st < 0) { st = head.length; head.push('status'); sh.getRange(1, st + 1).setValue('Status'); }
  let ro = head.findIndex((h) => h === 'role' || h.startsWith('role') || h.includes('designation'));
  if (ro < 0) { ro = head.length; head.push('role'); sh.getRange(1, ro + 1).setValue('Role'); }

  const ph = col('whatsapp', 'mobile', 'phone');
  const nm = col('full name', 'name', 'பெயர்');
  const key = String(b.key || '').replace(/\D/g, '').slice(-9);
  const name = String(b.name || '').trim().toLowerCase();

  let rows = 0;
  for (let r = 1; r < data.length; r++) {
    const rowKey = ph >= 0 ? String(data[r][ph]).replace(/\D/g, '').slice(-9) : '';
    const rowName = nm >= 0 ? String(data[r][nm]).trim().toLowerCase() : '';
    const match = key ? rowKey === key : name && rowName === name;
    if (!match) continue;
    if (/^removed|^cancel/i.test(String(data[r][st] || ''))) continue;
    if (b.status != null) sh.getRange(r + 1, st + 1).setValue(String(b.status));
    if (b.role != null) sh.getRange(r + 1, ro + 1).setValue(String(b.role));
    rows++;
  }
  return rows ? { ok: true, rows } : { ok: false, error: 'Person not found in the sheet' };
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
