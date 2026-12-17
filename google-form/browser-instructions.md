# Browser-control instructions: ATS Member and Volunteer Google Forms

Give this whole file to Claude browser control. It creates **two** Google Forms, links each to a response sheet, and sets the sharing the website needs.

Rules for every question:
- Write the **Tamil first, then English**, in the form `தமிழ் / English`.
- Keep the question titles **exactly** as written. The website finds the columns by these words (name, emirate, WhatsApp, photo, email, age, interest, availability, why).
- Turn **Required** on unless the question says optional.

---

## Form 1: ATS Member

1. Go to https://forms.google.com and create a **Blank form**.
2. Title: `ATS உறுப்பினர் பதிவு / ATS Member Registration`
3. Description:
   ```
   அமீரகத் தமிழ்ச் சங்கத்தில் (ATS) உறுப்பினராக இணையுங்கள். பதிவு செய்த பிறகு, இணையதளத்தில் உங்கள் வாட்ஸ்அப் எண்ணை உள்ளிட்டு உறுப்பினர் அட்டையைப் பெறலாம்.
   Join Ameeraga Tamil Sangam (ATS) as a member. After you register, enter your WhatsApp number on the website to get your member card.
   ```
4. Questions:

   1. **Short answer**, required
      Title: `முழுப் பெயர் / Full name`
      Description: `அட்டையில் வர வேண்டிய பெயர் / Your name as it should appear on the card`

   2. **Dropdown**, required
      Title: `அமீரகம் / Emirate`
      Options (one per line):
      ```
      Abu Dhabi
      Dubai
      Sharjah
      Ajman
      Umm Al Quwain
      Ras Al Khaimah
      Fujairah
      ```

   3. **Short answer**, required
      Title: `வாட்ஸ்அப் எண் / WhatsApp number`
      Description: `எ.கா. 050 123 4567 / e.g. 050 123 4567`
      Response validation: **Regular expression → Matches** `^[+0-9 ()-]{9,18}$`, error text: `சரியான எண்ணை உள்ளிடவும் / Enter a valid phone number`

   4. **File upload**, required (click Continue on the "respondents will need to sign in" notice)
      Title: `பாஸ்போர்ட் அளவு புகைப்படம் / Passport size photo`
      Description: `முகம் தெளிவாகத் தெரியும் புகைப்படம் / A clear photo of your face, like a passport photo`
      Allow only specific file types: **Image**. Maximum number of files: **1**. Maximum file size: **10 MB**.

5. **Settings**: Responses → Collect email addresses: **Do not collect**. Presentation → Confirmation message:
   ```
   நன்றி! இப்போது இணையதளத்தில் "என் அட்டை · Get my card" என்பதைத் தொட்டு உங்கள் வாட்ஸ்அப் எண்ணை உள்ளிடுங்கள்.
   Thank you! Now open the website, tap "Get my card" and enter your WhatsApp number.
   ```
6. **Responses** tab → **Link to Sheets** → **Create a new spreadsheet** named `ATS Members (Responses)`.

---

## Form 2: ATS Volunteer

1. Create another **Blank form**.
2. Title: `ATS தன்னார்வலர் விண்ணப்பம் / ATS Volunteer Application`
3. Description:
   ```
   ATS நிகழ்ச்சிகளில் தன்னார்வலராகப் பணியாற்ற விண்ணப்பியுங்கள். ATS குழு உங்களைத் தொடர்புகொண்டு நேர்காணல் நடத்தும். தேர்வானவர்களுக்கு தன்னார்வலர் அட்டை வழங்கப்படும்.
   Apply to volunteer at ATS events. The ATS team will contact you for an interview. Selected volunteers receive the ATS volunteer card.
   ```
4. Questions:

   1. **Short answer**, required: `முழுப் பெயர் / Full name`
   2. **Dropdown**, required: `அமீரகம் / Emirate`, same 7 options as Form 1
   3. **Short answer**, required: `வாட்ஸ்அப் எண் / WhatsApp number`, same validation as Form 1
   4. **Short answer**, optional: `மின்னஞ்சல் / Email`, validation **Text → Email address**
   5. **Short answer**, required: `வயது / Age`, validation **Number → Between 16 and 90**
   6. **Checkboxes**, required
      Title: `ஆர்வமுள்ள பணி / Area of interest`
      Options:
      ```
      மேடை & ஒலி / Stage & sound
      பதிவு மேசை / Registration desk
      உணவு & விருந்தோம்பல் / Food & hospitality
      அலங்காரம் / Decoration
      புகைப்படம் & ஊடகம் / Photography & media
      குழந்தைகள் நிகழ்ச்சி / Kids' activities
      முதியோர் உதவி / Elders' support
      ```
      Turn on **Other**.
   7. **Checkboxes**, required
      Title: `கிடைக்கும் நேரம் / Availability`
      Options:
      ```
      வார நாட்கள் மாலை / Weekday evenings
      வார இறுதி / Weekends
      எப்போதும் / Any time
      ```
   8. **Paragraph**, optional: `ஏன் தன்னார்வலராக விரும்புகிறீர்கள்? / Why do you want to volunteer?`
   9. **File upload**, required: `பாஸ்போர்ட் அளவு புகைப்படம் / Passport size photo`, same settings as Form 1

5. **Settings**: Collect email addresses: **Do not collect**. Confirmation message:
   ```
   நன்றி! ATS குழு விரைவில் உங்களை வாட்ஸ்அப்பில் தொடர்புகொள்ளும்.
   Thank you! The ATS team will contact you on WhatsApp soon.
   ```
6. **Responses** → **Link to Sheets** → new spreadsheet `ATS Volunteers (Responses)`.
7. In that spreadsheet, on the **Form Responses 1** tab, add two columns **after the last form column**:
   - Header `Status`. Select the column below the header → **Data → Data validation → Dropdown** with options `Applied`, `Interview`, `Selected`, `Rejected`.
   - Header `Role`. Leave empty (the admin types a role like `Stage Team Lead` when selecting someone).

---

## Sharing (needed for the website to work)

Do this for **both** spreadsheets:
- **Share → General access → Anyone with the link → Viewer.**

Do this for **both** photo folders. Google Drive creates them after the first photo is uploaded, inside **My Drive → (form name) (File responses)**. Submit one test response to each form first if the folders don't exist yet.
- Right-click the folder → **Share → General access → Anyone with the link → Viewer.**

## Report back

Give me:
1. The two form links (**Send → link icon → Shorten URL → Copy**).
2. The two spreadsheet links (the `/edit` link from the address bar).
