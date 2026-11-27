# Jordan & Lena wedding invite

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
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  var cols = ['submitted', 'guest_name', 'email', 'attending', 'guests', 'dietary', 'message', 'design'];
  if (sheet.getLastRow() === 0) sheet.appendRow(cols);
  sheet.appendRow(cols.map(function (c) { return e.parameter[c] || ''; }));
  return ContentService.createTextOutput('ok');
}
```

Google Apps Script doesn't let the page read its reply, so the page shows "thank you" once the request is sent. That's why the test in step 4 matters.

Alternative: a Formspree form URL also works in `rsvpEndpoint`, but its free tier has a monthly submission cap.

Until `rsvpEndpoint` is set, the form runs in preview mode and saves nothing.

## 3. Put it online

Pick one:

- **Netlify Drop** (easiest): drag the `invite` folder onto app.netlify.com/drop.
- **GitHub Pages**: enable Pages for this repo, then share `…/invite/`.

Everything is static HTML, so any static host works.
