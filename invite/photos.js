/* Photo picker for the photo-led designs (garden, sparkler, cover).
   Each page sets its default with <body data-photo="...">.
   Adding #park, #beach or #steps to the address swaps the photo and shows a
   small preview bar for comparing; the final link (no #) shows no bar. */
(function () {
  var PHOTOS = {
    park:  { label: 'Park',  src: 'photos/park.jpg',  pos: '50% 38%', alt: 'Jordan and Cindy walking hand in hand under the trees' },
    beach: { label: 'Beach', src: 'photos/beach.jpg', pos: '50% 42%', alt: 'Jordan and Cindy holding sparklers on the beach at dusk' },
    steps: { label: 'Steps', src: 'photos/steps.jpg', pos: '55% 45%', alt: 'Jordan and Cindy in sunglasses on sandstone steps scattered with jacaranda petals' }
  };
  var bar;

  function apply() {
    var hash = location.hash.slice(1);
    var key = PHOTOS[hash] ? hash : document.body.dataset.photo;
    var p = PHOTOS[key];
    document.querySelectorAll('img[data-photo]').forEach(function (img) {
      if (img.getAttribute('src') !== p.src) img.src = p.src;
      img.alt = p.alt;
      img.style.objectPosition = p.pos;
    });
    document.documentElement.dataset.photo = key;
    if (PHOTOS[hash]) showBar(key);
  }

  function showBar(active) {
    if (!bar) {
      bar = document.createElement('nav');
      bar.setAttribute('aria-label', 'Preview photo');
      bar.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:20;display:flex;gap:4px;padding:4px;border-radius:999px;background:rgba(20,20,24,0.82);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font:600 13px/1 system-ui,sans-serif;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,0.25);max-width:calc(100% - 24px)';
      document.body.appendChild(bar);
    }
    var html = '<a href="index.html" style="color:#fff;opacity:.7;text-decoration:none;padding:9px 10px">← All</a>';
    Object.keys(PHOTOS).forEach(function (k) {
      var on = k === active;
      html += '<a href="#' + k + '" style="text-decoration:none;padding:9px 12px;border-radius:999px;' +
        (on ? 'background:#fff;color:#111' : 'color:#fff') + '">' + PHOTOS[k].label + '</a>';
    });
    bar.innerHTML = html;
  }

  apply();
  addEventListener('hashchange', apply);
})();
