/* =========================================================
   1000tische Landingpage – Interaktion & Tracking
   ========================================================= */

/* ---------------------------------------------------------
   FORMULAR-ZIEL
   FORM_ENDPOINT leer  -> Fallback: E-Mail-Entwurf an FALLBACK_EMAIL
   FORM_ENDPOINT gesetzt -> POST (JSON) an euer Backend/CRM
--------------------------------------------------------- */
var FORM_ENDPOINT = '';
var FALLBACK_EMAIL = 'office@1000tische.at';

/* ---------------------------------------------------------
   GOOGLE-BEWERTUNGEN  (echte Daten aus dem Google-Profil
   „1000 Tische & Stühle", Stand Juli 2026)
--------------------------------------------------------- */
var REVIEWS_DEMO = false;
var GOOGLE_RATING = '4,8';
var GOOGLE_COUNT = '113';
var GOOGLE_PROFILE_URL = 'https://maps.app.goo.gl/Hmg665MLEW7yjL3b7';
var REVIEWS = [
  { stars: 5, text: 'Auch ohne Termin sehr nette und professionelle Beratung! Alles wie ausgemacht hat funktioniert! Tolles Einkaufserlebnis, sehr zufrieden. Kann man nur weiterempfehlen! Pfeife auf die riesigen Möbelketten – lieber etwas mehr bezahlen und viel bessere Qualität.', name: 'Ane R.', place: 'Google-Rezension', initial: 'A' },
  { stars: 5, text: 'Große Auswahl und sehr angenehme, fachlich kompetente Beratung. Ich wurde fündig, sitze jetzt auf wirklich guten Stühlen und kann dieses Geschäft wärmstens empfehlen!', name: 'Elisabeth L.', place: 'Google-Rezension', initial: 'E' },
  { stars: 5, text: 'Es ist ein wunderbares Geschäft: die Stühle und Tische haben sehr schöne, individuelle Designs.', name: 'Susanne K.', place: 'Google-Rezension', initial: 'S' }
];

/* ---------------------------------------------------------
   dataLayer / Events
--------------------------------------------------------- */
window.dataLayer = window.dataLayer || [];

function ttReadyL(fn){ if (document.readyState !== 'loading') { setTimeout(fn, 0); } else { document.addEventListener('DOMContentLoaded', fn); } }
ttReadyL(function () {
  initHeader();
  initReveal();
  initReviews();
  initPhoneTracking();
  initForm();
});

/* Sticky-Header Hintergrund ab Scroll */
function initHeader() {
  var h = document.querySelector('.site-header');
  if (!h) return;
  var onScroll = function () { h.classList.toggle('scrolled', window.scrollY > 40); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* Scroll-Reveal */
function initReveal() {
  var els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || !els.length) {
    els.forEach(function (e) { e.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  els.forEach(function (e) { io.observe(e); });
}

/* Google-Bewertungen rendern */
function initReviews() {
  var numEl = document.querySelector('[data-g-rating]');
  var countEl = document.querySelector('[data-g-count]');
  var linkEl = document.querySelector('[data-g-link]');
  var noteEl = document.querySelector('[data-g-note]');
  var grid = document.querySelector('[data-review-grid]');
  if (numEl) numEl.textContent = GOOGLE_RATING;
  if (countEl) countEl.textContent = GOOGLE_COUNT + ' Google-Bewertungen';
  if (linkEl) linkEl.href = GOOGLE_PROFILE_URL;
  if (noteEl) noteEl.style.display = REVIEWS_DEMO ? '' : 'none';
  if (!grid) return;
  grid.innerHTML = REVIEWS.map(function (r) {
    var stars = '★★★★★☆☆☆☆☆'.slice(5 - r.stars, 10 - r.stars);
    return '<figure class="review">' +
      '<div class="stars" aria-label="' + r.stars + ' von 5 Sternen">' + stars + '</div>' +
      '<blockquote class="text">' + escapeHtml(r.text) + '</blockquote>' +
      '<figcaption class="who">' +
        '<span class="avatar">' + escapeHtml(r.initial) + '</span>' +
        '<span><span class="n">' + escapeHtml(r.name) + '</span><br><span class="d">' + escapeHtml(r.place) + '</span></span>' +
      '</figcaption></figure>';
  }).join('');
}

/* Telefon-Klicks als Event (für optionale Website-Anruf-Conversion) */
function initPhoneTracking() {
  document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
    a.addEventListener('click', function () { window.dataLayer.push({ event: 'call_click' }); });
  });
}

/* Anfrageformular */
function initForm() {
  var form = document.getElementById('anfrage-form');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    data.seite = document.body.getAttribute('data-variante') || document.title;

    var btn = form.querySelector('button[type="submit"]');
    var label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Wird gesendet …';

    function success() {
      window.dataLayer.push({ event: 'angebotsanfrage' });
      form.hidden = true;
      var ok = document.getElementById('form-danke');
      if (ok) ok.hidden = false;
    }
    function failure() {
      btn.disabled = false; btn.textContent = label;
      alert('Das hat leider nicht geklappt. Bitte rufen Sie uns an: +43 1 586 70 60');
    }

    if (FORM_ENDPOINT) {
      fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (res) { res.ok ? success() : failure(); })
        .catch(failure);
    } else {
      var body = 'Name: ' + (data.name || '') +
        '\nFirma: ' + (data.firma || '') +
        '\nE-Mail: ' + (data.email || '') +
        '\nTelefon: ' + (data.telefon || '') +
        '\n\nNachricht:\n' + (data.nachricht || '') +
        '\n\n(Anfrage über Landingpage: ' + data.seite + ')';
      window.location.href = 'mailto:' + FALLBACK_EMAIL +
        '?subject=' + encodeURIComponent('Angebotsanfrage über die Landingpage') +
        '&body=' + encodeURIComponent(body);
      success();
    }
  });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
