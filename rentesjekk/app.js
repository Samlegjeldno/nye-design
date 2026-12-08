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

  // innholdslista, «sporet» (07.12.2026): kapitlet du leser markeres i lista (aria-current="location"), og når lista er rullet forbi,
  // står sporet i kort form under toppen (.toc-dokk) til siste kapittel er lest. Et trykk på linja åpner hele lista. Uten skript står
  // lista som den er og linja finnes ikke (hidden i HTML-en). Ingen style-attributt: --fram og --topp-h settes i det egne stilarket.
  var toc = d.querySelector('nav.toc'), dokk = d.querySelector('[data-toc-dokk]');
  if (toc && dokk) {
    var tLenker = [].slice.call(toc.querySelectorAll('.toc-liste a'));
    var pLenker = [].slice.call(dokk.querySelectorAll('.toc-liste a'));
    var maal = tLenker.map(function (a) { return d.getElementById(a.getAttribute('href').slice(1)); });
    var ts = [].slice.call(dokk.querySelectorAll('.ts'));
    var dKnapp = dokk.querySelector('.toc-dokk-knapp'), panel = dokk.querySelector('.toc-dokk-panel');
    var dStil = regel('.toc-dokk'), rStil = regel(':root');
    var toppH = 0, dokkH = 56, inne = false, aapen = false, naa = -2, tRid = 0;
    if (maal.indexOf(null) === -1 && ts.length === maal.length && pLenker.length === maal.length) {
      dokk.hidden = false;                       // står skjult (.toc-dokk:not(.inne)) til lista er rullet forbi
      var maalTopp = function () {
        var t = d.querySelector('.topp');
        toppH = t ? t.getBoundingClientRect().height : 0;
        if (rStil) rStil.setProperty('--topp-h', toppH.toFixed(1) + 'px');
      };
      var aapne = function (ja) {
        aapen = ja;
        panel.hidden = !ja;
        dKnapp.setAttribute('aria-expanded', ja ? 'true' : 'false');
      };
      var marker = function (i) {
        [tLenker, pLenker].forEach(function (liste) {
          liste.forEach(function (a, j) {
            if (j === i) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
            a.parentNode.classList.toggle('forbi', j < i);
          });
        });
        ts.forEach(function (s, j) { s.classList.toggle('naa', j === i); s.classList.toggle('forbi', j < i); });
      };
      var oppdaterToc = function () {
        tRid = 0;
        // kapitlet du leser er det siste som har passert linja like under linja (der et hopp fra lista lander, jf. scroll-padding-top)
        var linje = toppH + dokkH + 24;
        // helt nederst på siden når de siste kapitlene aldri opp til linja: da er det siste kapitlet som står i øvre del av vinduet
        // (bare helt nederst, ellers ville et hopp til et kort kapittel nær slutten markert det neste)
        var rest = d.documentElement.scrollHeight - window.innerHeight - window.scrollY;
        if (rest < 4) linje = Math.max(linje, window.innerHeight * 0.7);
        var i = -1, n = maal.length, f = 0;
        for (var j = 0; j < n; j++) { if (maal[j].getBoundingClientRect().top <= linje) i = j; }
        var sisteBunn = maal[n - 1].getBoundingClientRect().bottom;
        if (i >= 0) {
          var a = maal[i].getBoundingClientRect().top, b = i < n - 1 ? maal[i + 1].getBoundingClientRect().top : sisteBunn;
          f = b > a ? Math.min(1, Math.max(0, (linje - a) / (b - a))) : 1;
        }
        if (i !== naa) { naa = i; marker(i); }
        if (dStil) dStil.setProperty('--fram', (n > 1 ? Math.min(1, Math.max(0, (Math.max(i, 0) + (i >= 0 ? f : 0)) / (n - 1))) : 1).toFixed(4));
        // linja står fra lista er rullet inn under toppen (eller et kapittel er nådd) til siste kapittel er slutt; åpen eller med fokus står den
        var vis = (i >= 0 || toc.getBoundingClientRect().bottom < toppH) && sisteBunn > toppH + dokkH;
        if (!vis && (aapen || dokk.contains(d.activeElement))) vis = true;
        if (vis !== inne) {
          inne = vis;
          dokk.classList.toggle('inne', vis);
          d.body.classList.toggle('toc-dokket', vis);
          if (!vis && aapen) aapne(false);
        }
      };
      var planlegg = function () { if (!tRid) tRid = requestAnimationFrame(oppdaterToc); };
      maalTopp();
      oppdaterToc();
      window.addEventListener('scroll', planlegg, {passive: true});
      window.addEventListener('resize', function () { maalTopp(); planlegg(); });
      // fokus til kapittelets overskrift etter et valg i lista (Firefox tar fokus bort når den hopper, så det gjøres også etter hashchange)
      var fokusH = null, fokus = function () { if (fokusH) fokusH.focus({preventScroll: true}); };
      window.addEventListener('hashchange', function () { planlegg(); if (fokusH) setTimeout(fokus, 0); });
      dKnapp.addEventListener('click', function () { aapne(!aapen); });
      d.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && aapen) { aapne(false); dKnapp.focus(); }
      });
      d.addEventListener('click', function (e) { if (aapen && !dokk.contains(e.target)) aapne(false); });
      // et valg i lista lukker den, og fokus flyttes til kapittelets overskrift (lenka forsvinner med lista)
      panel.addEventListener('click', function (e) {
        var a = e.target.closest('a');
        if (!a) return;
        var mal = d.getElementById(a.getAttribute('href').slice(1));
        aapne(false);
        var h = mal && mal.querySelector('h2');
        if (!h) return;
        h.setAttribute('tabindex', '-1');
        fokusH = h;
        setTimeout(fokus, 0);
        setTimeout(function () { if (fokusH === h) fokusH = null; }, 600);
      });
      dokk.addEventListener('focusout', function () { setTimeout(planlegg, 0); });
    }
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
  // runde 14: tallene teller mykt fram til det nye svaret (bare med prefers-reduced-motion: no-preference; teksten står ferdig i HTML-en
  // fra start). Mens tallene teller, er svaret aria-busy, så en skjermleser leser bare sluttsvaret.
  var bevegelse = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: no-preference)') : {matches: false};
  d.querySelectorAll('[data-kalk]').forEach(function (k) {
    var felt = {}, ut = {}, vist = {}, maal = {}, fra = {}, t0 = 0, rid = 0;
    k.querySelectorAll('[data-k]').forEach(function (f) {
      var g = f.querySelector('.kalk-glid');
      var n = f.getAttribute('data-k');
      felt[n] = {inn: f.querySelector('.kalk-inn'), glid: g, min: +g.min, max: +g.max, stil: regel('[data-kalk] [data-k="' + n + '"] .kalk-glid')};
    });
    k.querySelectorAll('[data-ut]').forEach(function (o) { ut[o.getAttribute('data-ut')] = o; });
    var res = k.querySelector('.kalk-res'), vis = regel('[data-kalk] .kalk-res');
    var pluss = k.querySelector('[data-tegn="pluss"]'), minus = k.querySelector('[data-tegn="minus"]');
    var tekst = function (n, v) {
      return n === 'belop' ? String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, NB) : String(Math.round(v * 10) / 10).replace('.', ',');
    };
    var les = function (s) { var x = parseFloat(String(s).replace(/[\s ]/g, '').replace(',', '.')); return isFinite(x) ? x : NaN; };
    var verdi = function (n) { var f = felt[n], x = les(f.inn.value); if (isNaN(x)) x = +f.glid.value; return Math.min(f.max, Math.max(f.min, x)); };
    // den fylte delen av glideren (WebKit/Blink; Firefox fyller selv med ::-moz-range-progress)
    var fyll = function (f) { if (f.stil) f.stil.setProperty('--f', ((+f.glid.value - f.min) / (f.max - f.min)).toFixed(4)); };
    Object.keys(ut).forEach(function (n) { vist[n] = maal[n] = les(ut[n].textContent.replace('kr', '').replace('−', '-')) || 0; });
    var skriv = function () { Object.keys(ut).forEach(function (n) { ut[n].textContent = kalkKr(Math.round(vist[n])); }); };
    var tell = function (t) {
      var x = Math.min(1, (t - t0) / 420), e = 1 - Math.pow(1 - x, 3);
      Object.keys(ut).forEach(function (n) { vist[n] = fra[n] + (maal[n] - fra[n]) * e; });
      if (x < 1) { skriv(); rid = requestAnimationFrame(tell); return; }
      Object.keys(ut).forEach(function (n) { vist[n] = maal[n]; });
      skriv(); rid = 0; if (res) res.removeAttribute('aria-busy');
    };
    var regn = function () {
      Object.keys(felt).forEach(function (n) { fyll(felt[n]); });
      var r = kalkRegn(verdi('belop'), verdi('a1'), verdi('a2'), verdi('aar'));
      maal = {m1: r[0], m2: r[1], mnd: Math.abs(r[2]), tot: Math.abs(r[3])};
      if (pluss && minus) { pluss.hidden = r[3] < 0; minus.hidden = r[3] >= 0; }
      // stavene (samme regnestykke som maler.kalk_vis): lengde som andel av det største månedsbeløpet, og den delen som er felles
      var top = Math.max(r[0], r[1], 1), lav = Math.max(Math.min(r[0], r[1]), 0);
      if (vis) {
        vis.setProperty('--w1', (Math.max(r[0], 0) / top).toFixed(4)); vis.setProperty('--w2', (Math.max(r[1], 0) / top).toFixed(4));
        vis.setProperty('--c1', r[0] > 0 ? (lav / r[0]).toFixed(4) : '1'); vis.setProperty('--c2', r[1] > 0 ? (lav / r[1]).toFixed(4) : '1');
        vis.setProperty('--len', String(kalkKr(maal.tot).length));
      }
      if (!bevegelse.matches || !window.requestAnimationFrame) { vist = {m1: maal.m1, m2: maal.m2, mnd: maal.mnd, tot: maal.tot}; skriv(); return; }
      Object.keys(ut).forEach(function (n) { fra[n] = vist[n]; });
      t0 = window.performance ? performance.now() : Date.now();
      if (res) res.setAttribute('aria-busy', 'true');
      if (!rid) rid = requestAnimationFrame(tell);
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

  // Trustpilot-stripa (runde 15): glir sidelengs av seg selv i en sløyfe (lista står to ganger; når den første er rullet forbi, hopper
  // posisjonen tilbake like langt, så det ikke synes). Pauser ved hover, ved fokus, ved berøring og når stripa er utenfor skjermen. Med
  // prefers-reduced-motion: reduce glir den ikke: den kan rulles med sveip eller piltaster, og kopien er skjult (stil.css).
  d.querySelectorAll('[data-tp-stripe]').forEach(function (v) {
    var spor = v.querySelector('.tp-spor');
    var bev = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: no-preference)') : {matches: false};
    if (!spor || !bev.matches || !window.requestAnimationFrame) return;
    // kopien til sløyfen lages her (ikke i HTML-en): skjult for skjermlesere og ikke fokuserbar
    var kopi = spor.cloneNode(true);
    kopi.classList.add('tp-kopi'); kopi.setAttribute('aria-hidden', 'true'); kopi.inert = true; kopi.setAttribute('inert', '');
    kopi.querySelectorAll('a').forEach(function (a) { a.tabIndex = -1; });
    spor.parentNode.appendChild(kopi);
    v.classList.add('tp-glir');
    var pos = v.scrollLeft, sist = 0, synlig = false, mus = false, fokus = false, beroring = false, rid = 0, satt = -1;
    var halv = function () { return kopi.offsetLeft - spor.offsetLeft; };
    var steg = function (t) {
      var dt = sist ? Math.min(64, t - sist) : 0; sist = t;
      if (synlig && !mus && !fokus && !beroring) {
        if (Math.abs(v.scrollLeft - satt) > 2) pos = v.scrollLeft;          // leseren har rullet selv: fortsett derfra
        pos += dt * 0.035;
        var h = halv(); if (h > 0 && pos >= h) pos -= h;
        v.scrollLeft = pos; satt = v.scrollLeft;
      }
      rid = requestAnimationFrame(steg);
    };
    v.addEventListener('mouseenter', function () { mus = true; });
    v.addEventListener('mouseleave', function () { mus = false; sist = 0; });
    v.addEventListener('focusin', function () { fokus = true; });
    v.addEventListener('focusout', function () { fokus = v.contains(d.activeElement); sist = 0; });
    v.addEventListener('touchstart', function () { beroring = true; }, {passive: true});
    v.addEventListener('touchend', function () { setTimeout(function () { beroring = false; sist = 0; }, 2500); }, {passive: true});
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { synlig = e[0].isIntersecting; sist = 0; }).observe(v);
    } else synlig = true;
    rid = requestAnimationFrame(steg);
  });

  // kartet på /om-oss/ (runde 14): Google Maps settes inn først når leseren trykker «Vis kart» (Google setter informasjonskapsler, så
  // ingenting lastes fra Google før det). Iframen får kartflatens plass og mål, så ingenting flytter seg; fokus går til kartet.
  d.querySelectorAll('[data-kart]').forEach(function (k) {
    var knapp = k.querySelector('[data-kart-vis]'), flate = k.querySelector('.kart-flate');
    if (!knapp || !flate) return;
    knapp.addEventListener('click', function () {
      var f = d.createElement('iframe');
      f.src = k.getAttribute('data-kart');
      f.title = k.getAttribute('data-kart-tittel') || '';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      f.className = 'kart-ramme';
      f.setAttribute('allowfullscreen', '');
      flate.textContent = '';
      flate.appendChild(f);
      k.classList.add('kart-vist');
      knapp.hidden = true;
      f.focus();
    });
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
