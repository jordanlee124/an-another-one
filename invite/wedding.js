/* ------------------------------------------------------------------
   Wedding details: edit these once and every design picks them up.
   ------------------------------------------------------------------ */
window.WEDDING = {
  couple: 'Jordan & Lena',
  // Ceremony start and an approximate finish, with the local UTC offset.
  // +10:00 is Sydney time in April (daylight saving has ended by then).
  start: '2027-04-24T14:00:00+10:00',
  end: '2027-04-24T22:00:00+10:00',
  venue: 'The Coastal Chapel, Little Bay',

  // Where RSVPs are sent. Leave empty for demo mode: the form works but
  // nothing is saved. Paste a Google Apps Script web-app URL or a
  // Formspree form URL here. See invite/README.md.
  rsvpEndpoint: '',

  // Used by letter.html's "time together" counter. PLACEHOLDER: set the day you got together.
  together: '2019-06-01T00:00:00+10:00'
};

(function () {
  var W = window.WEDDING;
  var start = new Date(W.start);
  var end = new Date(W.end);

  /* Countdown: whole days until the ceremony. */
  var days = Math.ceil((start - new Date()) / 86400000);
  document.querySelectorAll('[data-countdown]').forEach(function (el) {
    if (days > 1) el.textContent = days + ' days to go';
    else if (days === 1) el.textContent = 'Tomorrow';
    else if (days === 0) el.textContent = 'Today';
    else el.textContent = 'Just married';
  });
  document.querySelectorAll('[data-countdown-number]').forEach(function (el) {
    el.textContent = Math.max(days, 0);
  });

  /* Add-to-calendar link (Google Calendar; other calendars can import it). */
  function stamp(d) {
    return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  }
  var cal = 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    '&text=' + encodeURIComponent(W.couple + ' are getting married') +
    '&dates=' + stamp(start) + '/' + stamp(end) +
    '&location=' + encodeURIComponent(W.venue) +
    '&details=' + encodeURIComponent('Ceremony at 2:00 pm. ' + location.href);
  document.querySelectorAll('[data-calendar]').forEach(function (a) { a.href = cal; });

  /* RSVP form */
  var form = document.querySelector('form[data-rsvp]');
  if (!form) return;
  var thanks = document.querySelector('[data-thanks]');
  var status = form.querySelector('[data-status]');
  var button = form.querySelector('button[type="submit"]');
  var ifAttending = form.querySelector('[data-if-attending]');

  function attending() {
    var picked = form.querySelector('input[name="attending"]:checked');
    return picked ? picked.value : '';
  }
  function syncAttending() {
    var yes = attending() === 'yes';
    ifAttending.hidden = !yes;
    ifAttending.querySelectorAll('input, select, textarea').forEach(function (i) {
      i.disabled = !yes;
    });
  }
  form.querySelectorAll('input[name="attending"]').forEach(function (r) {
    r.addEventListener('change', syncAttending);
  });
  syncAttending();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.elements.website.value) return; // spam trap, humans never fill it
    if (!form.reportValidity()) return;        // name, email, yes/no are required
    var ko = document.documentElement.dataset.lang === 'ko';

    var data = new URLSearchParams(new FormData(form));
    data.append('submitted', new Date().toISOString());
    button.disabled = true;
    status.textContent = ko ? '전송 중…' : 'Sending…';

    var send;
    if (!W.rsvpEndpoint) {
      send = new Promise(function (r) { setTimeout(r, 500); });
    } else if (/script\.google\.com/.test(W.rsvpEndpoint)) {
      // Google Apps Script does not return CORS headers; send and trust it.
      send = fetch(W.rsvpEndpoint, { method: 'POST', mode: 'no-cors', body: data });
    } else {
      send = fetch(W.rsvpEndpoint, {
        method: 'POST', body: data, headers: { Accept: 'application/json' }
      }).then(function (r) { if (!r.ok) throw new Error(r.status); });
    }

    send.then(function () {
      var full = form.elements.guest_name.value.trim();
      var first = full.split(/\s+/)[0] || 'friend';
      var msg = ko
        ? (attending() === 'yes'
          ? full + '님, 소중한 걸음 기다리겠습니다. 감사합니다.'
          : full + '님, 마음 전해주셔서 감사합니다.')
        : (attending() === 'yes'
          ? 'Thank you, ' + first + '. We can’t wait to celebrate with you.'
          : 'Thank you, ' + first + '. We’ll miss you, and we’re grateful you let us know.');
      thanks.querySelector('[data-thanks-msg]').textContent = msg;
      var demo = thanks.querySelector('[data-demo]');
      if (demo) demo.hidden = !!W.rsvpEndpoint;
      form.hidden = true;
      thanks.hidden = false;
      document.dispatchEvent(new CustomEvent('rsvp:sent', { detail: { attending: attending() } }));
    }).catch(function () {
      button.disabled = false;
      status.textContent = ko
        ? '전송되지 않았어요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.'
        : 'That didn’t go through. Check your connection and try again.';
    });
  });

  var again = thanks && thanks.querySelector('[data-again]');
  if (again) again.addEventListener('click', function () {
    form.reset(); syncAttending();
    button.disabled = false; status.textContent = '';
    thanks.hidden = true; form.hidden = false;
  });
})();
