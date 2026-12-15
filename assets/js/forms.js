/* REVplus – Formulare (Preisprofil-Check, Kontakt) über Web3Forms an das Büro-Postfach */
(function () {
  var KEY = '9b44faa2-c5b6-408f-bed5-6ba4a7818e24';
  function contact() {
    var a = document.querySelector('footer a[href^="mailto:"]') || document.querySelector('a[href^="mailto:"]');
    return a ? a.getAttribute('href').replace(/^mailto:/, '').split('?')[0] : '';
  }
  function label(form, el) {
    var l = el.id && form.querySelector('label[for="' + el.id + '"]');
    if (!l) l = el.closest('label');
    var t = l ? l.textContent.replace(/\s+/g, ' ').trim() : (el.name || 'Feld');
    return t.replace(/\(Pflicht\)|\*/g, '').trim();
  }
  document.addEventListener('submit', function (e) {
    var form = e.target.closest('form[data-rp-form]');
    if (!form) return;
    e.preventDefault();
    var msg = form.querySelector('.rp-form-msg');
    var kind = form.getAttribute('data-rp-form');
    var email = form.querySelector('input[type="email"]');
    var privacy = form.querySelector('input[name="privacy"]');
    if (!email.value || !email.checkValidity()) { msg.style.color = '#FF66E0'; msg.textContent = 'Bitte gebt eine gültige E-Mail-Adresse an.'; email.focus(); return; }
    if (privacy && !privacy.checked) { msg.style.color = '#FF66E0'; msg.textContent = 'Bitte bestätigt die Datenschutzerklärung.'; privacy.focus(); return; }
    if (form.querySelector('input[name="botcheck"]').checked) return;
    var data = {}, hotel = '';
    form.querySelectorAll('input:not([type="checkbox"]), textarea').forEach(function (el) {
      if (!el.value) return;
      data[label(form, el)] = el.value;
      if (/hotel/i.test(el.name || el.id)) hotel = el.value;
    });
    var subject = (kind === 'check' ? 'Preisprofil-Check: ' : 'Kontaktanfrage: ') + (hotel || email.value);
    var btn = form.querySelector('button');
    var done = function () {
      if (window.rpConversion) window.rpConversion(kind === 'check' ? 'check' : 'form');
      form.innerHTML = '<div role="status" style="padding:8px 0"><p style="margin:0 0 8px;font-size:22px;font-weight:700;color:#F2F1EC">Danke, das ist angekommen.</p><p style="margin:0;color:#D9D8D2">' +
        (kind === 'check' ? 'Wir erstellen euer Preisprofil und melden uns persönlich mit den Ergebnissen.' : 'Wir melden uns in Kürze persönlich bei euch.') + '</p></div>';
    };
    var fallback = function () {
      var to = contact();
      var body = Object.keys(data).map(function (k) { return k + ': ' + data[k]; }).join('\n');
      msg.style.color = '#D9D8D2';
      msg.textContent = 'Das Senden hat nicht geklappt. Bitte schreibt uns direkt per E-Mail: ';
      var a = document.createElement('a');
      a.style.color = '#F2F1EC';
      if (to) {
        a.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        a.textContent = to;
      } else {
        msg.textContent = 'Das Senden hat nicht geklappt. Bitte ruft uns an oder schreibt uns über die Kontaktdaten im Impressum: ';
        var tel = document.querySelector('a[href^="tel:"]');
        a.href = tel ? tel.getAttribute('href') : '/impressum';
        a.textContent = tel ? tel.textContent.trim() : 'Impressum';
      }
      msg.appendChild(a);
    };
    if (!KEY) { fallback(); return; }
    if (btn) { btn.disabled = true; btn.dataset.t = btn.textContent; btn.textContent = 'Wird gesendet …'; }
    var payload = Object.assign({ access_key: KEY, subject: subject, from_name: 'Website rev-plus.at', replyto: email.value, Formular: kind === 'check' ? 'Kostenloser Preisprofil-Check' : 'Kontakt', Seite: location.pathname }, data);
    fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (j && j.success) done(); else throw 0; })
      .catch(function () { if (btn) { btn.disabled = false; btn.textContent = btn.dataset.t; } fallback(); });
  });
})();
