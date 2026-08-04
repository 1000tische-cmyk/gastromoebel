/* =========================================================
   1000tische – Lead-Versand für alle Anfrageformulare

   Die Anfrage wird DIREKT auf der Seite abgeschickt – kein
   E-Mail-Programm, kein mailto-Fenster. Da die Landingpage
   statisch ausgeliefert wird (GitHub Pages, kein eigener
   Server), übernimmt ein Formular-Dienst den Mailversand.

   AKTIV: FormSubmit.co – kostenlos, ohne Registrierung.

   >>> EINMALIGE FREISCHALTUNG <<<
   Beim allerersten Absenden schickt FormSubmit eine
   Bestätigungsmail an LEAD_EMAIL. Den Link darin einmal
   anklicken – danach landen alle Anfragen automatisch im
   Postfach. Bis dahin wird noch nichts zugestellt.

   Empfänger ändern: nur LEAD_EMAIL anpassen (dann wieder
   einmalig bestätigen).

   Anderer Dienst? Nur LEAD_ENDPOINT tauschen, z. B.
   Formspree:  https://formspree.io/f/DEINE-ID
   Web3Forms:  https://api.web3forms.com/submit  (+ access_key)
   Eigenes Backend: beliebige URL, die JSON per POST annimmt.
   ========================================================= */

var LEAD_EMAIL = '1000tische@gmail.com';
var LEAD_ENDPOINT = 'https://formsubmit.co/ajax/' + LEAD_EMAIL;
var LEAD_TEL_HREF = 'tel:+4315869766';
var LEAD_TEL_TEXT = '+43 1 586 97 66';

/* Fehlertext, wenn der Versand nicht klappt – nie in einer
   Sackgasse enden lassen, immer Telefon und E-Mail anbieten. */
var LEAD_ERROR_HTML = 'Das Absenden hat leider nicht geklappt. ' +
  'Bitte versuchen Sie es erneut, rufen Sie uns an ' +
  '(<a href="' + LEAD_TEL_HREF + '">☎ ' + LEAD_TEL_TEXT + '</a>) ' +
  'oder schreiben Sie an <a href="mailto:office@1000tische.at">office@1000tische.at</a>.';

/**
 * Schickt eine Anfrage ab.
 * @param {Object} fields  Feldname -> Wert (Arrays werden zusammengefasst)
 * @param {string} subject Betreff der Mail
 * @returns {Promise}      erfüllt bei Erfolg, sonst abgelehnt
 */
function ttSendLead(fields, subject) {
  var payload = {
    _subject: subject,
    _template: 'table',   /* übersichtliche Tabelle in der Mail */
    _captcha: 'false'
  };

  Object.keys(fields).forEach(function (k) {
    var v = fields[k];
    if (Array.isArray(v)) v = v.join(', ');
    payload[k] = (v === undefined || v === null || v === '') ? '—' : String(v);
  });

  return fetch(LEAD_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(payload)
  }).then(function (res) {
    return res.json().catch(function () { return {}; }).then(function (data) {
      /* FormSubmit antwortet mit success:"true" (String) */
      if (!res.ok || String(data.success) !== 'true') {
        throw new Error(data.message || ('HTTP ' + res.status));
      }
      return data;
    });
  });
}
