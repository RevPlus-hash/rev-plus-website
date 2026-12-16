/* RevPlus – Cookie-Einwilligung und Google Ads (Consent Mode v2, erweitert).
   Der Tag Manager lädt immer, startet aber mit „denied“: ohne Zustimmung keine Cookies,
   Google erhält nur cookielose Signale ohne Kennungen. Mit Zustimmung volles Tracking. */
(function () {
  var CFG = window.RP_CONSENT || {};
  var ADS = CFG.ads || '';          // z. B. AW-123456789
  var CONV = CFG.conv || {};        // { form: 'label', check: 'label', booking: 'label', call: 'label' }
  var GTM = CFG.gtm || '';          // z. B. GTM-ABC1234 – wenn gesetzt, laufen alle Tags über den Tag Manager
  var KEY = 'rp-consent-v1';
  var MAX_AGE = 1000 * 60 * 60 * 24 * 180; // 6 Monate

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', wait_for_update: 500 });
  gtag('set', 'ads_data_redaction', true);

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v && Date.now() - v.ts < MAX_AGE) return v;
    } catch (e) {}
    return null;
  }
  function save(marketing) {
    var v = { marketing: !!marketing, ts: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {}
    return v;
  }

  var loaded = false;
  function load(src) {
    var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s);
  }
  function apply(v) {
    var g = v && v.marketing ? 'granted' : 'denied';
    if (v) {
      gtag('consent', 'update', { ad_storage: g, ad_user_data: g, ad_personalization: g });
      gtag('set', 'ads_data_redaction', g !== 'granted');
    }
    if (CFG.demo || loaded) return;
    if (GTM) {
      loaded = true;
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      load('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(GTM));
    } else if (ADS) {
      loaded = true;
      load('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ADS));
      gtag('js', new Date());
      gtag('config', ADS);
    }
  }

  window.rpConversion = function (type) {
    /* Ohne Zustimmung sendet Google Ads nur ein cookieloses Signal (Consent Mode). */
    /* Tag Manager: Ereignis „rp_conversion“ mit rp_type = form | check | booking | call */
    window.dataLayer.push({ event: 'rp_conversion', rp_type: type });
    if (!GTM && ADS && CONV[type]) gtag('event', 'conversion', { send_to: ADS + '/' + CONV[type] });
  };

  /* ---------- Banner ---------- */
  var css = '' +
    '.rp-cc{font-family:\'Grift\',system-ui,sans-serif;position:fixed;z-index:9999;left:16px;right:16px;bottom:16px;max-width:1120px;margin:0 auto;display:grid;grid-template-columns:1fr auto;gap:8px 32px;align-items:center;background:#232320;color:#F2F1EC;border:1px solid #3A3A36;border-radius:16px;padding:20px 24px;box-shadow:0 20px 50px rgba(0,0,0,.45);font-size:15px;line-height:1.5}' +
    '.rp-cc h2{margin:0 0 4px;font-size:17px;line-height:1.3}' +
    '.rp-cc p{margin:0;color:#D9D8D2}' +
    '.rp-cc a{color:#F2F1EC;text-decoration:underline;text-decoration-color:#FF00CC;text-underline-offset:3px}' +
    '.rp-cc-btns{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:flex-end}' +
    '.rp-cc-det{grid-column:1/-1}' +
    '.rp-cc button{font-family:inherit;font-weight:700;font-size:15px;min-height:46px;padding:0 22px;border-radius:8px;cursor:pointer;flex:none}' +
    '.rp-cc .rp-cc-yes{background:#FF00CC;color:#1B1B19;border:0}' +
    '.rp-cc .rp-cc-no{background:transparent;color:#F2F1EC;border:1.5px solid #6A6A64}' +
    '.rp-cc .rp-cc-more{background:none;border:0;color:#D9D8D2;text-decoration:underline;font-weight:600;padding:0 8px;flex:none}' +
    '.rp-cc fieldset{border:1px solid #3A3A36;border-radius:10px;margin:8px 0 0;padding:8px 14px;display:flex;flex-wrap:wrap;gap:0 32px}' +
    '.rp-cc label{display:flex;gap:10px;align-items:flex-start;padding:6px 0;color:#D9D8D2}' +
    '.rp-cc input{width:20px;height:20px;accent-color:#FF00CC;flex:none;margin-top:2px}' +
    '.rp-cc strong{color:#F2F1EC}' +
    '@media (max-width:899px){.rp-cc{grid-template-columns:1fr;gap:14px;left:10px;right:10px;bottom:10px;padding:18px}.rp-cc-btns{justify-content:stretch}.rp-cc .rp-cc-no,.rp-cc .rp-cc-yes{flex:1 1 140px}.rp-cc .rp-cc-more{order:3;padding:0;min-height:36px}.rp-cc-det{order:1}.rp-cc-btns{order:2}}';

  function banner(showDetails) {
    if (document.querySelector('.rp-cc')) return;
    if (!document.getElementById('rp-cc-css')) {
      var st = document.createElement('style'); st.id = 'rp-cc-css'; st.textContent = css; document.head.appendChild(st);
    }
    var cur = read();
    var box = document.createElement('div');
    box.className = 'rp-cc';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-labelledby', 'rp-cc-t');
    box.innerHTML =
      '<div><h2 id="rp-cc-t">Cookies und Werbung</h2>' +
      '<p>Wir nutzen Google Tag Manager und Google Ads, um zu messen, ob unsere Anzeigen zu Anfragen führen. Cookies setzt Google nur mit eurer Zustimmung; ohne Zustimmung erhält Google nur anonyme Signale ohne Cookies. Ändern könnt ihr das jederzeit unter „Cookie-Einstellungen“. Mehr in der <a href="/datenschutz#cookies">Datenschutzerklärung</a>.</p></div>' +
      '<div class="rp-cc-det" hidden><fieldset><legend class="rp-sr" style="position:absolute;left:-9999px">Kategorien</legend>' +
      '<label><input type="checkbox" checked disabled><span><strong>Notwendig</strong> – speichert nur eure Auswahl. Immer aktiv.</span></label>' +
      '<label><input type="checkbox" class="rp-cc-m"' + (cur && cur.marketing ? ' checked' : '') + '><span><strong>Marketing</strong> – Google Ads Conversion-Tracking.</span></label>' +
      '</fieldset></div>' +
      '<div class="rp-cc-btns"><button type="button" class="rp-cc-more">Einstellungen</button><button type="button" class="rp-cc-no">Nur notwendige</button><button type="button" class="rp-cc-yes">Alle akzeptieren</button></div>';
    document.body.appendChild(box);
    var det = box.querySelector('.rp-cc-det'), more = box.querySelector('.rp-cc-more'), yes = box.querySelector('.rp-cc-yes');
    box.appendChild(det);
    function openDet() { det.hidden = false; more.textContent = 'Auswahl speichern'; more.dataset.save = '1'; }
    if (showDetails) openDet();
    function close(v) { apply(v); box.remove(); }
    box.querySelector('.rp-cc-no').onclick = function () { close(save(false)); };
    yes.onclick = function () { close(save(true)); };
    more.onclick = function () {
      if (more.dataset.save) close(save(box.querySelector('.rp-cc-m').checked)); else openDet();
    };
    yes.focus({ preventScroll: true });
  }
  window.rpCookieSettings = function () { banner(true); };

  function footerLink() {
    document.querySelectorAll('a[href="/datenschutz"]').forEach(function (a) {
      if (!a.closest('footer') || a.parentNode.querySelector('.rp-cc-link')) return;
      var b = document.createElement('a');
      b.href = '#cookie-einstellungen'; b.className = 'rp-cc-link'; b.textContent = 'Cookie-Einstellungen';
      b.setAttribute('style', a.getAttribute('style') || '');
      b.onclick = function (e) { e.preventDefault(); banner(true); };
      a.insertAdjacentElement('afterend', b);
      if (a.nextSibling !== b) return;
      var sep = a.previousSibling && a.previousSibling.nodeType === 1 && a.previousSibling.getAttribute('aria-hidden') === 'true' ? a.previousSibling.cloneNode(true) : null;
      if (sep) a.insertAdjacentElement('afterend', sep);
    });
  }

  function trackClicks() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a'); if (!a) return;
      var h = a.getAttribute('href') || '';
      if (h.indexOf('outlook.office.com/book') > -1) window.rpConversion('booking');
      else if (h.indexOf('tel:') === 0) window.rpConversion('call');
    }, true);
  }

  function init() {
    footerLink();
    trackClicks();
    var v = read();
    apply(v);
    if (!v) banner(false);
    if (location.hash === '#cookie-einstellungen') banner(true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
