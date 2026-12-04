/* rentesjekk.no: meny, den faste søknadsknappen på mobil og nedtellingen på kampanjesidene.
   Søknaden sendes av Formidables egne skript (jQuery + frm.min.js) og Pages Function i functions/, ikke her.
   Sporingen ligger ordrett i sidens HTML, ikke her. */
(function () {
  'use strict';
  var d = document;

  // runde 9: verdier som endres mens man bruker siden (lupen som følger pekeren, glidernes fylte del) settes i et eget stilark
  // (adoptedStyleSheets), aldri som style-attributt i markupen. Mangler støtten, står alt som uten skript.
  var ark = null;
  var regel = function (sel) {
    if (ark === null) {
      try { ark = new CSSStyleSheet(); d.adoptedStyleSheets = d.adoptedStyleSheets.concat([ark]); } catch (e) { ark = false; }
    }
    if (!ark) return null;
    return ark.cssRules[ark.insertRule(sel + '{}', ark.cssRules.length)].style;
  };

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

  // runde 10: toppen er natt i natt over heroen og blir glass med skygge når siden er rullet (en klasse, ingen style-attributt)
  var topp = d.querySelector('.topp');
  if (topp) {
    var rullet = function () { topp.classList.toggle('rullet', (window.scrollY || d.documentElement.scrollTop) > 8); };
    rullet();
    window.addEventListener('scroll', rullet, {passive: true});
  }
  // runde 10: heroen tennes ved lasting: et lysskjær går gjennom glasset i lupen, og en ring pulserer ut fra kortet to ganger.
  // Bare uten prefers-reduced-motion; alt er pseudoelementer bak eller rundt innholdet, så ingen tekst starter skjult.
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var scene = d.querySelector('.hero');
    if (scene && window.requestAnimationFrame) requestAnimationFrame(function () { scene.classList.add('tent'); });
  }

  // runde 9: bevegelse som tillegg. Alt står ferdig uten skript; ved prefers-reduced-motion settes ingenting på.
  // Sporene i stegene og flyten fylles, søylene i tegningene vokser og linsene får en ring når de kommer inn i bildet.
  var rolig = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!rolig.matches && 'IntersectionObserver' in window) {
    var syn = d.querySelectorAll('.sek-steg .trinn-rad, .sek-steg .trinn-kort, .flyt, .ledd, .tg-plate, .punkt-kort');
    if (syn.length) {
      d.documentElement.classList.add('js-bev');
      var io = new IntersectionObserver(function (oppf) {
        oppf.forEach(function (o) { if (o.isIntersecting) { o.target.classList.add('i-syne'); io.unobserve(o.target); } });
      }, {threshold: 0.3});
      syn.forEach(function (el) { io.observe(el); });
    }
    // lupen i heroen følger pekeren litt på PC, som om den leter (bare mus, bare der lupen vises: fra 1200 px)
    var hero = d.querySelector('.hero.hk:not(.hk-med-bilde)');
    var fin = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1200px)');
    if (hero) {
      var rid = 0, lx = 0, ly = 0, hs = regel('.hero.hk');
      var tegn = function () {
        rid = 0;
        if (!hs) return;
        hs.setProperty('--lx', lx.toFixed(1) + 'px');
        hs.setProperty('--ly', ly.toFixed(1) + 'px');
      };
      hero.addEventListener('pointermove', function (e) {
        if (!fin.matches || e.pointerType !== 'mouse') return;
        hero.classList.add('leter');
        var r = hero.getBoundingClientRect();
        lx = ((e.clientX - r.left) / r.width - 0.5) * 56;
        ly = ((e.clientY - r.top) / r.height - 0.5) * 32;
        if (!rid) rid = requestAnimationFrame(tegn);
      });
      hero.addEventListener('pointerleave', function () {
        lx = ly = 0; if (!rid) rid = requestAnimationFrame(tegn);
        setTimeout(function () { if (!lx && !ly) hero.classList.remove('leter'); }, 1200);
      });
    }
  }

  // kalkulatoren «hva sparer du på lavere rente» (forsiden og /lan/). Standardsvaret står ferdig i HTML-en; her oppdateres tallene.
  // Regnestykket mellom KALK:START og KALK:SLUTT kjøres også av bygget (maler.kalk_paritet) mot Python-koden: endres det ene, må det
  // andre endres likt, ellers stopper bygget.
  /* KALK:START */
  var kalkHel = function (x) { return (x < 0 ? -1 : 1) * Math.floor(Math.abs(x) + 0.5); };
  var kalkMnd = function (L, rente, n) { var r = rente / 1200; return r === 0 ? L / n : L * r / (1 - Math.pow(1 + r, -n)); };
  var kalkRegn = function (L, a1, a2, aar) {
    var n = Math.round(aar * 12), M1 = kalkMnd(L, a1, n), M2 = kalkMnd(L, a2, n), m1 = kalkHel(M1), m2 = kalkHel(M2);
    return [m1, m2, m1 - m2, kalkHel((M1 - M2) * n)];
  };
  /* KALK:SLUTT */
  var NB = ' ';
  var kalkKr = function (n) { return (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + 'kr'; };
  d.querySelectorAll('[data-kalk]').forEach(function (k) {
    var felt = {}, ut = {};
    k.querySelectorAll('[data-k]').forEach(function (f) {
      var g = f.querySelector('.kalk-glid');
      var n = f.getAttribute('data-k');
      felt[n] = {inn: f.querySelector('.kalk-inn'), glid: g, min: +g.min, max: +g.max, stil: regel('[data-kalk] [data-k="' + n + '"] .kalk-glid')};
    });
    k.querySelectorAll('[data-ut]').forEach(function (o) { ut[o.getAttribute('data-ut')] = o; });
    var s1 = k.querySelector('[data-soyle="1"]'), s2 = k.querySelector('[data-soyle="2"]');
    var tekst = function (n, v) {
      return n === 'belop' ? String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, NB) : String(Math.round(v * 10) / 10).replace('.', ',');
    };
    var les = function (s) { var x = parseFloat(String(s).replace(/[\s ]/g, '').replace(',', '.')); return isFinite(x) ? x : NaN; };
    var verdi = function (n) { var f = felt[n], x = les(f.inn.value); if (isNaN(x)) x = +f.glid.value; return Math.min(f.max, Math.max(f.min, x)); };
    var soyle = function (el, m, top) {
      var h = m > 0 ? Math.max(4, Math.round(130 * m / top)) : 4;
      el.setAttribute('y', 146 - h); el.setAttribute('height', h);
    };
    // den fylte delen av glideren (WebKit/Blink; Firefox fyller selv med ::-moz-range-progress)
    var fyll = function (f) { if (f.stil) f.stil.setProperty('--f', ((+f.glid.value - f.min) / (f.max - f.min)).toFixed(4)); };
    var regn = function () {
      Object.keys(felt).forEach(function (n) { fyll(felt[n]); });
      var r = kalkRegn(verdi('belop'), verdi('a1'), verdi('a2'), verdi('aar'));
      ut.m1.textContent = kalkKr(r[0]); ut.m2.textContent = kalkKr(r[1]); ut.mnd.textContent = kalkKr(r[2]); ut.tot.textContent = kalkKr(r[3]);
      var top = Math.max(r[0], r[1], 1);
      soyle(s1, r[0], top); soyle(s2, r[1], top);
    };
    Object.keys(felt).forEach(function (n) {
      var f = felt[n];
      f.glid.addEventListener('input', function () { f.inn.value = tekst(n, +f.glid.value); regn(); });
      f.inn.addEventListener('input', function () {
        var x = les(f.inn.value);
        if (!isNaN(x) && x >= f.min && x <= f.max) f.glid.value = x;
        regn();
      });
      f.inn.addEventListener('change', function () { var v = verdi(n); f.inn.value = tekst(n, v); f.glid.value = v; regn(); });
      f.inn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); f.inn.blur(); } });
    });
    Object.keys(felt).forEach(function (n) { fyll(felt[n]); });
  });

  // nedtellingen til kampanjefristen (samme regnestykke som i dag: tallene står på 00 når fristen er passert)
  d.querySelectorAll('[data-frist]').forEach(function (el) {
    var maal = parseInt(el.getAttribute('data-frist'), 10) * 1000;
    if (!maal) return;
    var f = function (k) { return el.querySelector('.' + k); };
    var dd = f('cd-d'), hh = f('cd-h'), mm = f('cd-m'), ss = f('cd-s');
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    var tikk = function () {
      var igjen = maal - Date.now();
      if (igjen <= 0) { dd.textContent = hh.textContent = mm.textContent = ss.textContent = '00'; return; }
      var s = Math.floor(igjen / 1000);
      dd.textContent = pad(Math.floor(s / 86400));
      hh.textContent = pad(Math.floor((s % 86400) / 3600));
      mm.textContent = pad(Math.floor((s % 3600) / 60));
      ss.textContent = pad(s % 60);
      setTimeout(tikk, 1000 - (Date.now() % 1000));
    };
    tikk();
  });
})();
