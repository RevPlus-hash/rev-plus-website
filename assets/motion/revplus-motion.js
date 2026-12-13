/* REVplus – dezente Animationen: Einblenden beim Scrollen, Zahlen hochzählen, Header-Schatten. */
(function () {
  if (!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('rp-js');
  document.addEventListener('DOMContentLoaded', function () {
    var header = document.querySelector('header');
    var onScroll = function () { if (header) header.classList.toggle('rp-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    // Hero: Inhalte beim Laden nacheinander einblenden
    var hero = document.querySelector('#top > div, #m-hero > div:last-child');
    if (hero) hero.classList.add('rp-hero');

    // Abschnitte und Karten beim Scrollen einblenden (was schon sichtbar ist, bleibt stehen)
    var inView = function (el) { return el.getBoundingClientRect().top < window.innerHeight * 0.9; };
    var targets = [];
    document.querySelectorAll('section').forEach(function (s, i) {
      if (s.id === 'top' || s.id === 'm-hero' || i === 0 || inView(s)) return;
      s.classList.add('rp-reveal'); targets.push(s);
    });
    document.querySelectorAll('article, #plus li, #m-plus li').forEach(function (el, i) {
      if (inView(el)) return;
      el.classList.add('rp-reveal'); el.style.transitionDelay = ((i % 3) * 90) + 'ms'; targets.push(el);
    });

    // Große Prozentzahlen hochzählen (z. B. +28,4 %)
    var counters = [];
    document.querySelectorAll('p').forEach(function (p) {
      var m = /^\+(\d+),(\d) %$/.exec(p.textContent.trim());
      if (m && parseFloat(getComputedStyle(p).fontSize) >= 28) { p.dataset.rpTo = m[1] + '.' + m[2]; counters.push(p); }
    });
    var count = function (p) {
      var to = parseFloat(p.dataset.rpTo), t0 = null, dur = 1200;
      var step = function (t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / dur), v = to * (1 - Math.pow(1 - k, 3));
        p.textContent = '+' + v.toFixed(1).replace('.', ',') + ' %';
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if (!('IntersectionObserver' in window)) { targets.forEach(function (el) { el.classList.add('rp-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('rp-in'); io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(function (el) { io.observe(el); });
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (p) { co.observe(p); });
  });
})();
