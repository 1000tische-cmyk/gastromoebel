/* =========================================================
   1000tische – Einrichtungsguide (Bedarfs-Dialog)
   Vanilla JS, kein Framework. Ergebnis: qualifizierter Brief
   per dataLayer-Event + E-Mail an office@1000tische.at.
   ========================================================= */

var GUIDE_FORM_ENDPOINT = '';                 /* optional: POST-Endpoint/CRM (JSON) */
var GUIDE_FALLBACK_EMAIL = 'office@1000tische.at';

var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg>';

/* --- Frageschritte --- */
var STEPS = [
  { key: 'betriebsart', type: 'single', q: 'Um welche Art von Betrieb geht es?',
    help: 'So verstehen wir Ihre Anforderungen von Anfang an.',
    options: [
      { v: 'Restaurant' }, { v: 'Café / Bäckerei' },
      { v: 'Bar / Lounge / Club' }, { v: 'Hotel / Beherbergung' },
      { v: 'Kantine / Betriebsgastronomie' }, { v: 'Öffentliche Einrichtung / Sonstiges' }
    ] },
  { key: 'vorhaben', type: 'single', q: 'Was haben Sie vor?',
    help: 'Ob großes Projekt oder einzelne Ergänzung – wir richten uns danach.',
    options: [
      { v: 'Neueröffnung' }, { v: 'Umbau / Renovierung' },
      { v: 'Erweiterung / Nachkauf' }, { v: 'Bestehende Möbel aufarbeiten' },
      { v: 'Individuelle Sonderanfertigung' }, { v: 'Ich sammle noch Ideen' }
    ] },
  { key: 'bereiche', type: 'multi', q: 'Welche Bereiche möchten Sie einrichten?',
    help: 'Mehrfachauswahl möglich.',
    options: [
      { v: 'Innenbereich / Gastraum' }, { v: 'Bar & Theke' },
      { v: 'Lounge' }, { v: 'Gastgarten / Terrasse' },
      { v: 'Bankett / Veranstaltung' }
    ] },
  { key: 'bedarf', type: 'multi', q: 'Was dürfen wir für Sie zusammenstellen?',
    help: 'Mehrfachauswahl möglich – wir entwickeln daraus Ihr Konzept.',
    options: [
      { v: 'Stühle' }, { v: 'Tische' }, { v: 'Barhocker & Hocker' },
      { v: 'Sitzbänke & Loungemöbel' }, { v: 'Outdoor- / Gartenmöbel' },
      { v: 'Sonderanfertigung nach Maß' }, { v: 'Aufpolsterung / Neubezug' }
    ] },
  { key: 'umfang', type: 'single', q: 'Wie groß ist Ihr Betrieb – ungefähr?',
    help: 'Eine grobe Einschätzung genügt fürs Erste.',
    options: [
      { v: 'Bis 20 Sitzplätze' }, { v: '20–50 Sitzplätze' }, { v: '50–100 Sitzplätze' },
      { v: '100–200 Sitzplätze' }, { v: 'Über 200 Sitzplätze' }, { v: 'Weiß ich noch nicht' }
    ] },
  { key: 'zeit', type: 'single', q: 'Wann soll es so weit sein?',
    help: 'Damit wir Ihre Anfrage richtig einplanen.',
    options: [
      { v: 'So bald wie möglich' }, { v: 'In 1–3 Monaten' },
      { v: 'In 3–6 Monaten' }, { v: 'Später / erst informieren' }
    ] }
];

var state = { step: -1, answers: {}, contact: {} };
window.dataLayer = window.dataLayer || [];

var stage, bar, count, backBtn;

function ttReadyG(fn){ if (document.readyState !== 'loading') { setTimeout(fn, 0); } else { document.addEventListener('DOMContentLoaded', fn); } }
ttReadyG(function () {
  stage = document.getElementById('guide-stage');
  if (!stage) return; /* Guide auf dieser Seite nicht vorhanden */
  bar = document.querySelector('.guide-progress .bar span');
  count = document.querySelector('.guide-progress .count');
  backBtn = document.getElementById('guide-back');
  backBtn.addEventListener('click', goBack);
  if (!window.GUIDE_EMBED) { /* auf der Landingpage macht script.js das Telefon-Tracking */
    document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
      a.addEventListener('click', function () { window.dataLayer.push({ event: 'call_click' }); });
    });
  }
  if (window.GUIDE_EMBED) state.step = 0; /* eingebettet: direkt mit erster Frage starten */
  render();
});

function totalCount() { return STEPS.length + 1; } /* Frageschritte + Kontakt */

function updateProgress() {
  var progressEl = document.querySelector('.guide-progress');
  if (state.step < 0) { progressEl.style.display = 'none'; return; }
  progressEl.style.display = '';
  var shown = Math.min(state.step + 1, totalCount());
  bar.style.width = (shown / totalCount() * 100) + '%';
  count.textContent = 'Schritt ' + shown + ' von ' + totalCount();
  backBtn.hidden = window.GUIDE_EMBED ? (state.step <= 0) : false;
}

function render() {
  updateProgress();
  if (state.step === -1) return renderIntro();
  if (state.step < STEPS.length) return renderStep(STEPS[state.step]);
  return renderContact();
}

function fade() { stage.classList.remove('fade-enter'); void stage.offsetWidth; stage.classList.add('fade-enter'); }

/* ---------- Intro ---------- */
function renderIntro() {
  backBtn.hidden = true;
  stage.innerHTML =
    '<div class="guide-intro">' +
      '<p class="eyebrow">Ihr persönliches Einrichtungskonzept</p>' +
      '<h1>Kein Möbel-Shop von der Stange.</h1>' +
      '<p class="sub">Beantworten Sie ein paar kurze Fragen – wir erstellen daraus ein maßgeschneidertes Angebot für Ihr Gastro-Objekt. Persönlich, unverbindlich, vom Familienbetrieb seit 1968.</p>' +
      '<ul class="points">' +
        '<li>' + CHECK + ' Individuelle Beratung</li>' +
        '<li>' + CHECK + ' Sonderanfertigung nach Maß</li>' +
        '<li>' + CHECK + ' Lieferung & Montage</li>' +
      '</ul>' +
      '<button class="btn btn-primary btn-lg" id="guide-start">Guide starten</button>' +
      '<p class="meta">Dauert ca. 1–2 Minuten · Lieber direkt sprechen? <a href="tel:+4315869766">☎ +43 1 586 97 66</a></p>' +
    '</div>';
  document.getElementById('guide-start').addEventListener('click', function () { state.step = 0; fade(); render(); });
  fade();
}

/* ---------- Frageschritt ---------- */
function renderStep(step) {
  var isMulti = step.type === 'multi';
  var chosen = state.answers[step.key];
  var html = '<div class="guide-step">' +
    '<p class="eyebrow">Schritt ' + (state.step + 1) + '</p>' +
    '<h2>' + step.q + '</h2>' +
    (step.help ? '<p class="help">' + step.help + '</p>' : '');

  if (step.type === 'visual') {
    html += '<div class="opt-visual" role="listbox">';
    step.options.forEach(function (o, i) {
      var sel = chosen === o.v;
      html += '<button type="button" class="opt-card' + (o.img ? '' : ' no-img') + (sel ? ' selected' : '') + '" data-v="' + esc(o.v) + '">' +
        (o.img ? '<img src="' + o.img + '" alt="" loading="lazy"><span class="veil"></span>' : '') +
        '<span class="tick">' + CHECK + '</span>' +
        '<span class="lab">' + esc(o.v) + '</span></button>';
    });
    html += '</div>';
  } else {
    html += '<div class="opt-grid' + (step.options.length % 3 === 0 && step.options.length > 4 ? ' cols-3' : '') + '">';
    step.options.forEach(function (o) {
      var sel = isMulti ? (Array.isArray(chosen) && chosen.indexOf(o.v) > -1) : (chosen === o.v);
      html += '<button type="button" class="opt' + (sel ? ' selected' : '') + '" data-v="' + esc(o.v) + '">' +
        '<span class="lab">' + esc(o.v) + '</span>' +
        '<span class="tick">' + CHECK + '</span></button>';
    });
    html += '</div>';
  }

  html += '<div class="guide-nav">' +
    '<span class="hint">' + (isMulti ? 'Mehrfachauswahl möglich' : 'Tippen Sie auf eine Option') + '</span>' +
    (isMulti ? '<button class="btn btn-primary" id="guide-next">Weiter</button>' : '<span></span>') +
    '</div></div>';

  stage.innerHTML = html;

  stage.querySelectorAll('[data-v]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.getAttribute('data-v');
      if (isMulti) {
        var arr = Array.isArray(state.answers[step.key]) ? state.answers[step.key] : [];
        var idx = arr.indexOf(v);
        if (idx > -1) arr.splice(idx, 1); else arr.push(v);
        state.answers[step.key] = arr;
        btn.classList.toggle('selected');
      } else {
        state.answers[step.key] = v;
        stage.querySelectorAll('[data-v]').forEach(function (b) { b.classList.remove('selected'); });
        btn.classList.add('selected');
        setTimeout(goNext, 260); /* Single: automatisch weiter */
      }
    });
  });
  var nx = document.getElementById('guide-next');
  if (nx) nx.addEventListener('click', function () {
    if (!state.answers[step.key] || !state.answers[step.key].length) { flashHint('Bitte mindestens eine Option wählen'); return; }
    goNext();
  });
  fade();
}

function flashHint(msg) {
  var h = stage.querySelector('.hint');
  if (h) { h.textContent = msg; h.style.color = 'var(--wine)'; }
}

function goNext() { state.step++; render(); scrollTop(); }
function goBack() {
  if (state.step <= 0) { state.step = -1; } else { state.step--; }
  render(); scrollTop();
}
function scrollTop() {
  if (window.GUIDE_EMBED) {
    var sec = document.getElementById('guide');
    if (sec) { var y = sec.getBoundingClientRect().top + window.scrollY - 72; window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); return; }
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- Kontakt + Zusammenfassung ---------- */
function renderContact() {
  var c = state.contact;
  var html = '<div class="guide-step">' +
    '<p class="eyebrow">Fast geschafft</p>' +
    '<h2>Ihr Projekt auf einen Blick</h2>' +
    '<p class="help">Passt alles? Dann schicken wir Ihnen ein persönliches, unverbindliches Angebot.</p>' +
    buildSummaryHtml() +
    '<form class="guide-form" id="guide-form" novalidate>' +
      '<p class="lab-block">Ihre Kontaktdaten</p>' +
      '<div class="field"><label for="g-name">Name *</label><input id="g-name" name="name" type="text" autocomplete="name" required value="' + esc(c.name || '') + '"></div>' +
      '<div class="row2">' +
        '<div class="field"><label for="g-firma">Betrieb / Firma *</label><input id="g-firma" name="firma" type="text" autocomplete="organization" required value="' + esc(c.firma || '') + '"></div>' +
        '<div class="field"><label for="g-ort">PLZ / Ort *</label><input id="g-ort" name="ort" type="text" required value="' + esc(c.ort || '') + '"></div>' +
      '</div>' +
      '<div class="row2">' +
        '<div class="field"><label for="g-mail">E-Mail *</label><input id="g-mail" name="email" type="email" autocomplete="email" required value="' + esc(c.email || '') + '"></div>' +
        '<div class="field"><label for="g-tel">Telefon *</label><input id="g-tel" name="telefon" type="tel" autocomplete="tel" required value="' + esc(c.telefon || '') + '"></div>' +
      '</div>' +
      '<div class="field"><label for="g-msg">Ihre Nachricht <span style="font-weight:400;color:var(--stone)">(optional)</span></label><textarea id="g-msg" name="nachricht" placeholder="Besonderheiten, Wünsche, gewünschter Rückruf-Zeitpunkt …">' + esc(c.nachricht || '') + '</textarea></div>' +
      '<button class="btn btn-primary btn-block btn-lg" type="submit">Einrichtungskonzept jetzt anfragen</button>' +
      '<p class="consent">Mit dem Absenden stimmen Sie der Verarbeitung Ihrer Daten zur Bearbeitung der Anfrage zu. Details in der <a href="https://www.1000tische.at/datenschutz" target="_blank" rel="nofollow noopener">Datenschutzerklärung</a>.</p>' +
    '</form>' +
    '</div>';
  stage.innerHTML = html;

  stage.querySelectorAll('.summary .edit').forEach(function (b) {
    b.addEventListener('click', function () { state.step = parseInt(b.getAttribute('data-step'), 10); render(); scrollTop(); });
  });
  document.getElementById('guide-form').addEventListener('submit', submitGuide);
  fade();
}

function buildSummaryHtml() {
  var rows = STEPS.map(function (s, i) {
    var a = state.answers[s.key];
    var val = Array.isArray(a) ? (a.length ? a.join(', ') : '') : (a || '');
    var label = summaryLabel(s.key);
    return '<dt>' + label + '</dt><dd>' + (val ? esc(val) : '<span class="empty">—</span>') +
      ' <button type="button" class="edit" data-step="' + i + '">ändern</button></dd>';
  }).join('');
  return '<div class="summary"><h3>Zusammenfassung</h3><dl>' + rows + '</dl></div>';
}

function summaryLabel(key) {
  return { betriebsart: 'Betrieb', vorhaben: 'Vorhaben', bereiche: 'Bereiche', bedarf: 'Bedarf',
    umfang: 'Umfang', zeit: 'Zeithorizont' }[key] || key;
}

function submitGuide(e) {
  e.preventDefault();
  var f = e.target;
  var name = f.name.value.trim(), firma = f.firma.value.trim(), ort = f.ort.value.trim(),
      email = f.email.value.trim(), telefon = f.telefon.value.trim();
  if (!name) return fail(f.name, 'Bitte Namen angeben');
  if (!firma) return fail(f.firma, 'Bitte Betrieb / Firma angeben');
  if (!ort) return fail(f.ort, 'Bitte PLZ / Ort angeben');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail(f.email, 'Bitte gültige E-Mail angeben');
  if (!telefon) return fail(f.telefon, 'Bitte Telefonnummer angeben');

  state.contact = { name: name, firma: firma, ort: ort, email: email, telefon: telefon, nachricht: f.nachricht.value.trim() };

  var btn = f.querySelector('button[type="submit"]');
  btn.disabled = true; btn.textContent = 'Wird gesendet …';

  var payload = {
    betriebsart: state.answers.betriebsart || '', vorhaben: state.answers.vorhaben || '',
    bereiche: state.answers.bereiche || [], bedarf: state.answers.bedarf || [],
    umfang: state.answers.umfang || '', zeithorizont: state.answers.zeit || '',
    kontakt: state.contact, quelle: 'Einrichtungsguide'
  };

  function done() {
    window.dataLayer.push({ event: 'einrichtungsguide_anfrage' });
    window.dataLayer.push({ event: 'angebotsanfrage' }); /* zählt in bestehende Conversion */
    renderDanke();
  }
  function failed() { btn.disabled = false; btn.textContent = 'Einrichtungskonzept jetzt anfragen';
    alert('Das hat leider nicht geklappt. Bitte rufen Sie uns an: +43 1 586 97 66'); }

  if (GUIDE_FORM_ENDPOINT) {
    fetch(GUIDE_FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { r.ok ? done() : failed(); }).catch(failed);
  } else {
    window.location.href = 'mailto:' + GUIDE_FALLBACK_EMAIL +
      '?subject=' + encodeURIComponent('Einrichtungsguide – Projektanfrage' + (state.contact.firma ? ' (' + state.contact.firma + ')' : '')) +
      '&body=' + encodeURIComponent(briefText(payload));
    done();
  }
}

function fail(input, msg) { input.focus(); input.style.borderColor = 'var(--wine)'; alert(msg); return false; }

function briefText(p) {
  var L = [];
  L.push('PROJEKT-BRIEF (über den Einrichtungsguide)');
  L.push('');
  L.push('Betrieb:        ' + p.betriebsart);
  L.push('Vorhaben:       ' + p.vorhaben);
  L.push('Bereiche:       ' + (p.bereiche.join(', ') || '—'));
  L.push('Möbelbedarf:    ' + (p.bedarf.join(', ') || '—'));
  L.push('Umfang:         ' + p.umfang);
  L.push('Zeithorizont:   ' + p.zeithorizont);
  L.push('');
  L.push('--- Kontakt ---');
  L.push('Name:     ' + p.kontakt.name);
  L.push('Betrieb:  ' + (p.kontakt.firma || '—'));
  L.push('Ort:      ' + (p.kontakt.ort || '—'));
  L.push('E-Mail:   ' + p.kontakt.email);
  L.push('Telefon:  ' + (p.kontakt.telefon || '—'));
  if (p.kontakt.nachricht) { L.push(''); L.push('Nachricht:'); L.push(p.kontakt.nachricht); }
  return L.join('\n');
}

function renderDanke() {
  document.querySelector('.guide-progress').style.display = 'none';
  backBtn.hidden = true;
  var p = { bereiche: state.answers.bereiche || [], bedarf: state.answers.bedarf || [] };
  stage.innerHTML = '<div class="guide-danke">' +
    '<div class="check"><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 6L9 17l-5-5"/></svg></div>' +
    '<h2>Vielen Dank – wir sind für Sie dran!</h2>' +
    '<p>Wir haben Ihre Angaben erhalten und melden uns in der Regel innerhalb von 1–2 Werktagen mit einem persönlichen Vorschlag. Dringend? ☎ <a href="tel:+4315869766" style="color:var(--wine);font-weight:700">+43 1 586 97 66</a></p>' +
    '<div class="summary brief">' + buildSummaryHtml().replace('<h3>Zusammenfassung</h3>', '<h3>Ihre Angaben</h3>').replace(/<button[^>]*class="edit"[^>]*>.*?<\/button>/g, '') + '</div>' +
    '</div>';
  scrollTop();
  fade();
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
