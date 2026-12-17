# ATS Membership

Join Ameeraga Tamil Sangam as a **member** or apply as a **volunteer**, with portrait ID cards and QR verification.

- `/` – choose Member or Volunteer (links to the two Google Forms).
- `/card` – members type their WhatsApp number and get their member card (front + back, saved as images).
- `/v/<card id>` – what the QR code on every card opens: green "Valid", or red "Not valid".
- `/admin` – one hard-coded login. Lists members and volunteer applications, WhatsApp/call buttons, and makes volunteer cards for people marked **Selected**.

## Data

Two Google Forms, each linked to a response sheet. Columns are found by words in the question titles (name, emirate, WhatsApp, photo, email, age, interest, availability, why). See `google-form/browser-instructions.md`.

- Volunteer sheet has two extra columns the admin fills: **Status** (`Applied` / `Interview` / `Selected` / `Rejected`) and **Role**.
- Card IDs are `ATS-M-0001` / `ATS-V-0001` from the row number. **Never delete rows**: set Status to `Removed` instead, otherwise later IDs shift. (Optional: add an `ID` column to fix an ID by hand.)
- Same WhatsApp number twice: the card keeps the first ID and shows the latest details.
- Both sheets and both photo folders must be shared **Anyone with the link: Viewer**.

## Environment variables (Vercel → Settings → Environment Variables)

| Name | Value |
|---|---|
| `MEMBERS_CSV_URL` | Optional. Overrides the member sheet built into `lib/sheet.js` |
| `VOLUNTEERS_CSV_URL` | Optional. Overrides the volunteer sheet built into `lib/sheet.js` |
| `USE_SAMPLE` | Set to `1` to show the sample data in `sample-data/` instead of the real sheets |
| `ADMIN_USER`, `ADMIN_PASS` | Optional: override the built-in admin login in `lib/auth.js` |

Form links go in `lib/config.js` (`FORMS`).

## Local

```
npm install
npm run dev     # uses sample-data/*.csv when the env vars are not set
npm run build
```

## Selecting volunteers from the dashboard (one-time setup)

The dashboard can save **Status** and **Role** straight into the volunteer sheet. It needs a small Google Apps Script:

1. Open the **volunteer** response sheet → **Extensions → Apps Script**.
2. Delete what is there, paste everything from `google-form/volunteer-sheet-script.gs`, and click **Save**.
3. **Deploy → New deployment** → type **Web app** → *Execute as*: **Me**, *Who has access*: **Anyone** → **Deploy** → allow access.
4. Copy the **Web app URL** (ends in `/exec`) and put it in `lib/sheetWrite.js` (`url`), or set `SHEET_WRITE_URL` on Vercel.

Until this is done, the dashboard shows the old note and you set Status in the sheet by hand.
The token in the script must match the one in `lib/sheetWrite.js`.
