/* restskatt.no: meny, den faste søknadsknappen på mobil og restskatt-kalkulatoren.
   Søknaden sendes av Formidables egne skript (jQuery + frm.min.js) og Pages Function i functions/, ikke her.
   Sporingen ligger ordrett i sidens HTML, ikke her. Kalkulatorens standardsvar står i HTML-en; skriptet regner bare på nytt
   når beløpet endres, med satsene i data-attributtene (kalk.py er fasit). */
(function () {
  'use strict';
  var d = document;

  // meny på smal skjerm: åpne, lukke, Escape, klikk utenfor, fokus tilbake til knappen
  var knapp = d.querySelector('.meny-knapp'), meny = d.getElementById('meny');
  if (knapp && meny) {
    var sett = function (aapen) {
      knapp.setAttribute('aria-expanded', aapen ? 'true' : 'false');
      d.body.classList.toggle('meny-aapen', aapen);
    };
    knapp.addEventListener('click', function () { sett(knapp.getAttribute('aria-expanded') !== 'true'); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && knapp.getAttribute('aria-expanded') === 'true') { sett(false); knapp.focus(); }
    });
    d.addEventListener('click', function (e) {
      if (knapp.getAttribute('aria-expanded') === 'true' && !meny.contains(e.target) && !knapp.contains(e.target)) sett(false);
    });
    meny.addEventListener('click', function (e) { if (e.target.closest('a')) sett(false); });
  }

  // fast søknadsknapp (bare smal skjerm): vises når ingen annen søknadsknapp og ikke bunnen er synlig
  var kleb = d.querySelector('[data-klebrig]');
  if (kleb && 'IntersectionObserver' in window) {
    var synlige = new Set();
    var mq = window.matchMedia('(max-width: 860px)');
    var oppdater = function () {
      var vis = mq.matches && synlige.size === 0 && window.scrollY > 40;
      if (vis === !kleb.hidden) return;
      kleb.hidden = !vis;
      d.body.classList.toggle('har-klebrig', vis);
    };
    var obs = new IntersectionObserver(function (oppf) {
      oppf.forEach(function (o) { if (o.isIntersecting) synlige.add(o.target); else synlige.delete(o.target); });
      oppdater();
    });
    d.querySelectorAll('main .sok, footer.fot').forEach(function (el) { obs.observe(el); });
    mq.addEventListener('change', oppdater);
    window.addEventListener('scroll', oppdater, {passive: true});
    // et element med tastaturfokus skal aldri gjemme seg bak den faste knappen (bare tastatur: et trykk skal aldri flytte siden)
    d.addEventListener('focusin', function (e) {
      if (kleb.hidden || kleb.contains(e.target) || !e.target.matches(':focus-visible')) return;
      var r = e.target.getBoundingClientRect(), k = kleb.getBoundingClientRect();
      if (r.bottom > k.top - 8) window.scrollBy(0, r.bottom - k.top + 24);
    });
  }

  // restskatt-kalkulatoren: samme regnestykke som kalk.py (rentetillegget av faktiske dager, avrundet til hele kroner før
  // forsinkelsesrenten regnes av kravet med rentetillegget; lånet som annuitet med nominell rente per måned)
  var hel = function (x) { return Math.floor(x + 0.5 + 1e-9); };
  var kr = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' kr'; };
  d.querySelectorAll('[data-kalk]').forEach(function (k) {
    var tall = function (a) { return parseFloat(k.getAttribute(a)); };
    var rt = tall('data-rt'), dager = tall('data-dager'), fr = tall('data-fr'), sent = tall('data-sent');
    var nom = tall('data-nom'), gebyr = tall('data-gebyr'), lanfra = tall('data-lanfra');
    var inn = k.querySelector('.kalk-inn'), tom = k.querySelector('.kalk-tom'), scen = k.querySelector('.scen'), lan = k.querySelector('.kalk-lan');
    var ut = function (n, v) { var e = k.querySelector('[data-k="' + n + '"]'); if (e) e.textContent = v; };
    var regn = function () {
      var siffer = inn.value.replace(/[^\d]/g, '').slice(0, 9), b = siffer ? parseInt(siffer, 10) : 0;
      if (!b) { tom.hidden = false; scen.hidden = true; lan.hidden = true; return; }
      tom.hidden = true; scen.hidden = false;
      var r = hel(b * rt * dager / 365), f = hel((b + r) * fr * sent / 365);
      ut('s1', kr(b)); ut('rt', kr(r)); ut('s2', kr(b + r)); ut('rt2', kr(r)); ut('s3', kr(b + r + f)); ut('r3', kr(r + f));
      lan.hidden = b < lanfra;
      if (b >= lanfra) {
        var m = nom / 12, p = b + gebyr;
        [1, 3, 5].forEach(function (a) { ut('l' + a, kr(hel(p * m / (1 - Math.pow(1 + m, -12 * a))))); });
      }
    };
    inn.addEventListener('input', function () {
      var pos = inn.value.length - inn.selectionStart;
      var siffer = inn.value.replace(/[^\d]/g, '').slice(0, 9);
      inn.value = siffer ? String(parseInt(siffer, 10)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : '';
      try { var ny = Math.max(0, inn.value.length - pos); inn.setSelectionRange(ny, ny); } catch (e) {}
      regn();
    });
    inn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); regn(); } });
  });
})();
