# Browser-control instructions: connect the volunteer sheet to the ATS admin dashboard

1. Open https://docs.google.com/spreadsheets/d/1uoPoeImm4ureLWvyWXXwl8Dqn5WhsRxyGmM9iY3nkxU/edit
2. Menu: Extensions → Apps Script. A new tab opens with a code editor (file Code.gs).
3. Select all the code in the editor and delete it.
4. Paste this code exactly:

```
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
```

5. Press Ctrl+S (or click the Save 💾 icon). Name the project "ATS Dashboard" if asked.
6. Click the blue **Deploy** button (top right) → **New deployment**.
7. Click the ⚙️ gear next to "Select type" → choose **Web app**.
8. Set:
   - Description: ATS dashboard
   - Execute as: **Me**
   - Who has access: **Anyone**
9. Click **Deploy**.
10. If Google asks to authorize: click **Authorize access** → choose the account → if you see "Google hasn't verified this app", click **Advanced** → **Go to ATS Dashboard (unsafe)** → **Allow**. (STOP and let the user do this step themselves if a password is needed.)
11. Copy the **Web app URL** (it starts with https://script.google.com/macros/s/ and ends with /exec).
12. Open that URL in a new tab. It should show: {"ok":true,"sheet":"..."}.
13. Report back the Web app URL.
