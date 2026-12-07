/* omstartslån.net: det ene skriptet. Lastes med defer. Siden virker uten det:
   menyen står da åpen (noscript-regelen i <head>), spørsmålene er <details>, og kalkulatoren viser standardsvaret.
   Ingen sporing og ingen lagring i nettleseren. Sporing og samtykke legges på av en Worker. */
(function () {
  'use strict';
  var d = document;

  /* ── mobilmenyen: åpner, lukker, og lukker med Escape ─────────────────────────────────────────── */
  var topp = d.querySelector('.topp');
  var knapp = topp && topp.querySelector('.meny-knapp');
  if (knapp) {
    var sett = function (apen) {
      if (apen) { topp.setAttribute('data-apen', ''); } else { topp.removeAttribute('data-apen'); }
      knapp.setAttribute('aria-expanded', apen ? 'true' : 'false');
      knapp.textContent = apen ? knapp.getAttribute('data-lukk') : knapp.getAttribute('data-apne');
    };
    knapp.addEventListener('click', function () { sett(!topp.hasAttribute('data-apen')); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && topp.hasAttribute('data-apen')) { sett(false); knapp.focus(); }
    });
    topp.querySelector('.meny').addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) { sett(false); }
    });
  }

  /* ── søknadslenkene: parameterne i den gjeldende adressen følger med over på lenken ───────────────
     Lista kommer fra felles.py (data-ta-med på <body>), så den har én fasit. */
  var taMed = (d.body.getAttribute('data-ta-med') || '').split(' ').filter(Boolean);
  var soknad = d.body.getAttribute('data-soknad') || '/velg-soknad/';
  function medParametre(e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.getAttribute('href').split('?')[0] !== soknad || !taMed.length || !window.URLSearchParams) { return; }
    var inn = new URLSearchParams(location.search), ut = new URLSearchParams(), n = 0;
    for (var i = 0; i < taMed.length; i++) {
      var v = inn.get(taMed[i]);
      if (v !== null) { ut.set(taMed[i], v); n++; }
    }
    a.setAttribute('href', n ? soknad + '?' + ut.toString() : soknad);
  }
  ['pointerdown', 'click', 'auxclick', 'keydown', 'contextmenu'].forEach(function (t) { d.addEventListener(t, medParametre, true); });

  /* ── innholdsfortegnelsen følger med nedover bare når hele får plass i vinduet ─────────────────── */
  var toc = d.querySelector('.toc');
  if (toc) {
    var tocFast = function () { toc.classList.toggle('toc-fast', toc.offsetHeight + 48 <= window.innerHeight); };
    tocFast();
    window.addEventListener('resize', tocFast);
    if (d.fonts && d.fonts.ready) { d.fonts.ready.then(tocFast); }
  }

  /* ── den klebrige søknadsknappen på mobil ─────────────────────────────────────────────────────────
     Står skjult i markupen. Vises bare under 861 px, når hovedknappen i heroen (på guidene: hodet) er rullet ut av syne,
     og skjules igjen så snart en annen søknadsknapp eller bunnen er synlig. Lenka får søknadsparameterne av blokka over. */
  var klebrig = d.querySelector('[data-klebrig]');
  if (klebrig && 'IntersectionObserver' in window && window.matchMedia) {
    var mobil = window.matchMedia('(max-width:860px)');
    var utlos = d.querySelector('.hero .knapp') || d.querySelector('main > .hode');
    var stoppere = Array.prototype.filter.call(d.querySelectorAll('a[href="' + soknad + '"], footer.fot'), function (el) {
      return !klebrig.contains(el) && !el.closest('.topp');
    });
    var paa = stoppere.map(function () { return false; }), utlosSynlig = !!utlos;
    var oppdater = function () {
      var vis = mobil.matches && !utlosSynlig && paa.indexOf(true) === -1;
      if (vis === klebrig.hidden) { klebrig.hidden = !vis; }
      d.documentElement.classList.toggle('klebrig-vist', vis);        /* scroll-padding: tastaturfokus havner over knappen */
    };
    var io = new IntersectionObserver(function (poster) {
      poster.forEach(function (p) {
        if (p.target === utlos) { utlosSynlig = p.isIntersecting; } else { paa[stoppere.indexOf(p.target)] = p.isIntersecting; }
      });
      oppdater();
    });
    if (utlos) { io.observe(utlos); }
    stoppere.forEach(function (el) { io.observe(el); });
    if (mobil.addEventListener) { mobil.addEventListener('change', oppdater); }
    /* et element med tastaturfokus skal aldri ligge under knappen (WCAG 2.4.11): flytt det opp om det likevel havner der */
    d.addEventListener('focusin', function (e) {
      if (klebrig.hidden || klebrig.contains(e.target) || !e.target.getBoundingClientRect) { return; }
      /* Bare tastaturfokus, og aldri en stor flate: et trykk på tekst gir <main tabindex=-1> fokus, og da rullet siden
         helt til bunnen (målt 16.11.2026, også ved trykk på kalkulatorknappene i Safari). */
      var tastatur = true;
      try { tastatur = e.target.matches(':focus-visible'); } catch (x) {}
      var r = e.target.getBoundingClientRect(), topp = klebrig.getBoundingClientRect().top;
      if (!tastatur || r.height > window.innerHeight / 2) { return; }
      if (r.bottom > topp - 8) { window.scrollBy(0, r.bottom - topp + 24); }
    });
  }

  /* ── kalkulatoren: annuitetslån uten gebyrer. Samme formel og samme avrunding som felles.annuitet i Python. ── */
  var kalk = d.querySelector('[data-kalk]');
  if (kalk) {
    var NB = ' ';
    var felt = { belop: d.getElementById('kalk-belop'), rente: d.getElementById('kalk-rente'), aar: d.getElementById('kalk-aar') };
    var annuitet = function (belop, renteProsent, aar) {
      var r = renteProsent / 100 / 12, n = aar * 12;
      return r ? belop * r / (1 - Math.pow(1 + r, -n)) : belop / n;
    };
    var rund = function (x) {                      /* som Pythons round(): halve går til nærmeste partall */
      var f = Math.floor(x), rest = x - f;
      if (rest === 0.5) { return f % 2 === 0 ? f : f + 1; }
      return Math.round(x);
    };
    var tusen = function (n) { return String(rund(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB); };
    var vis = {
      belop: function (v) { return tusen(v) + NB + 'kr'; },
      rente: function (v) { return v.toFixed(2).replace('.', ',') + NB + '%'; },
      aar: function (v) { return String(v) + NB + 'år'; }
    };
    var regn = function () {
      var belop = parseFloat(felt.belop.value), rente = parseFloat(felt.rente.value), aar = parseFloat(felt.aar.value);
      var t = annuitet(belop, rente, aar);
      d.getElementById('kalk-termin').textContent = tusen(t) + NB + 'kr';
      d.getElementById('kalk-totalt').textContent = tusen(t * aar * 12) + NB + 'kr';
      d.getElementById('kalk-kostnad').textContent = tusen(t * aar * 12 - belop) + NB + 'kr';
      Object.keys(felt).forEach(function (k) {
        var el = felt[k], v = parseFloat(el.value), min = parseFloat(el.min), maks = parseFloat(el.max);
        var tekst = vis[k](v);
        d.getElementById(el.id + '-ut').textContent = tekst;
        el.setAttribute('aria-valuetext', tekst);
        el.style.setProperty('--p', ((v - min) / (maks - min) * 100).toFixed(2) + '%');
      });
    };
    Object.keys(felt).forEach(function (k) { felt[k].addEventListener('input', regn); });
    kalk.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.kalk-steg');
      if (!b) { return; }
      var el = d.getElementById(b.getAttribute('data-for'));
      if (b.getAttribute('data-retning') === '1') { el.stepUp(); } else { el.stepDown(); }
      regn();
    });
    regn();
  }
})();
