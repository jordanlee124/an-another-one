# Jordan & Lena wedding invite

**Main invite: `letter.html`.** It's bilingual (Korean/English toggle), with a handwriting intro, calendar and D-day, directions, couple profiles, time-together counter and timeline, gallery, RSVP pop-up, gift accounts and guestbook. Everything highlighted in yellow is a placeholder to fill in. Set the `together` date in `wedding.js`.

All designs share one settings file (`wedding.js`).

Photo-led designs (photos in `photos/`; `photos.js` picks one):

| File | Vibe | Default photo |
|---|---|---|
| `fairytale.html` | Once Upon a Time: storybook take on the garden arch, vines, petals, chapters, sealed reply letter | park (fixed) |
| `garden.html` | Garden Arch: photo in a chapel-window arch, sage and petal pink | park |
| `sparkler.html` | Sparkler: blue-hour night, gold drifting sparks | beach |
| `cover.html` | The Wedding Issue: magazine cover plus tear-off reply card | steps |

To change a page's photo, edit `data-photo` on its `<body>` and the `src` of its `img[data-photo]`. Adding `#park`, `#beach` or `#steps` to the URL previews other photos and shows a switcher bar. The plain URL never shows the bar.

Earlier designs without a photo:

| File | Vibe |
|---|---|
| `coastal.html` | Sea Glass: deep teal, animated waves, soft serif |
| `classic.html` | Letterpress: formal printed card, navy and gold, traditional wording |
| `modern.html` | 24.04.27: Swiss poster, big date, one blue accent |
| `playful.html` | Party Time: bright stickers, chunky type, confetti on "yes" |

Pick one, rename it to `index.html`, and delete the other three.

## 1. Check the details

Open `wedding.js` and confirm:

- `start` / `end`: the `+10:00` offset assumes Sydney time. Change it if the venue is elsewhere.
- `venue`: the exact chapel name and address.

Some text is written directly in the HTML and must be edited there too: the RSVP deadline (currently **1 March 2027**, a placeholder), the arrival time, and the map link.

## 2. Collect RSVPs in a Google Sheet (free, no submission limit)

1. Create a Google Sheet. Open **Extensions → Apps Script**, replace the code with the script below, and save.
2. Click **Deploy → New deployment → Web app**. Set *Execute as*: **Me** and *Who has access*: **Anyone**. Deploy and authorise.
3. Copy the web-app URL (`https://script.google.com/macros/s/…/exec`) into `rsvpEndpoint` in `wedding.js`.
4. Send yourself a test RSVP and check that a row appears in the sheet.

```js
var RSVP_COLS = ['submitted', 'guest_name', 'email', 'contact', 'side', 'attending', 'guests', 'dietary', 'message', 'design'];
var GB_COLS = ['submitted', 'name', 'message'];

function sheet(name, cols) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) sh.appendRow(cols);
  return sh;
}

function doPost(e) {
  var p = e.parameter;
  if (p.type === 'guestbook') {
    var name = String(p.name || '').slice(0, 30), message = String(p.message || '').slice(0, 300);
    if (name && message) sheet('Guestbook', GB_COLS).appendRow([p.submitted || new Date().toISOString(), name, message]);
  } else {
    sheet('RSVP', RSVP_COLS).appendRow(RSVP_COLS.map(function (c) { return p[c] || ''; }));
  }
  return ContentService.createTextOutput('ok');
}

// The guestbook on letter.html reads messages from here.
function doGet(e) {
  var rows = [];
  if (e.parameter.type === 'guestbook') {
    var values = sheet('Guestbook', GB_COLS).getDataRange().getValues().slice(1);
    rows = values.map(function (r) { return { submitted: r[0], name: r[1], message: r[2] }; });
  }
  return ContentService.createTextOutput(JSON.stringify(rows)).setMimeType(ContentService.MimeType.JSON);
}
```

RSVPs land on an **RSVP** tab and guestbook messages on a **Guestbook** tab. To hide an unkind guestbook message, delete its row in the sheet.

Google Apps Script doesn't let the page read its reply, so the page shows "thank you" once the request is sent. That's why the test in step 4 matters.

Alternative: a Formspree form URL also works in `rsvpEndpoint`, but its free tier has a monthly submission cap.

Until `rsvpEndpoint` is set, the form runs in preview mode and saves nothing.

## 3. Put it online

Pick one:

- **Netlify Drop** (easiest): drag the `invite` folder onto app.netlify.com/drop.
- **GitHub Pages**: enable Pages for this repo, then share `…/invite/`.

Everything is static HTML, so any static host works.
