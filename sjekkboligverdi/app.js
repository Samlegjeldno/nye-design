/* sjekkboligverdi.no: meny, klebrig knapp, skygge under toppen, kontaktskjemaet, kapittellinja og personvernlista.
   Innloggingen gjøres av Formidables egne skript (jQuery + frm.min.js) og Pages Function i functions/, ikke her.
   Sporingen ligger ordrett i sidens HTML, ikke her. */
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

  // toppen står fast på PC: en skygge under den når siden er rullet
  var topp = d.querySelector('.topp');
  if (topp) {
    var rull = function () { topp.classList.toggle('rullet', window.scrollY > 8); };
    window.addEventListener('scroll', rull, {passive: true});
    rull();
  }

  // klebrig Vipps-knapp (bare smal skjerm): vises når ingen annen innloggingsknapp på siden og ikke bunnen er synlig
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
    // alle innloggingsknappene i innholdet (data-idp), ikke bare de oransje: splittest-varianten «se verdien» har en egen knapp (03.12.2026)
    d.querySelectorAll('main [data-idp], footer.fot').forEach(function (el) { obs.observe(el); });
    if (mq.addEventListener) mq.addEventListener('change', oppdater);
    window.addEventListener('scroll', oppdater, {passive: true});
    // et element med tastaturfokus skal aldri gjemme seg bak den klebrige knappen (bare tastatur: et trykk skal aldri flytte siden)
    d.addEventListener('focusin', function (e) {
      if (kleb.hidden || kleb.contains(e.target) || !e.target.matches(':focus-visible')) return;
      var r = e.target.getBoundingClientRect(), k = kleb.getBoundingClientRect();
      if (r.bottom > k.top - 8) window.scrollBy(0, r.bottom - k.top + 24);
    });
  }

  // PC: toppen er klebrig, og Firefox ruller ikke forbi den når Tab lander på noe som står delvis under den (Chromium og Safari bruker
  // scroll-padding-top). Ringen rundt en lenke i innholdslista ble da delvis skjult (runde 4, riggen i Firefox på 1024 px).
  var topp = d.querySelector('.topp');
  if (topp) d.addEventListener('focusin', function (e) {
    if (topp.contains(e.target) || !e.target.matches(':focus-visible') || getComputedStyle(topp).position !== 'sticky') return;
    var r = e.target.getBoundingClientRect(), t = topp.getBoundingClientRect().bottom;
    if (r.top < t + 8 && r.bottom > 0) window.scrollBy(0, r.top - t - 24);
  });

  // kontaktskjemaet: sender til samme adresse som Elementor-skjemaet i dag og viser svaret fra serveren
  var skjema = d.querySelector('[data-kontakt]');
  if (skjema && window.fetch) {
    skjema.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!skjema.reportValidity()) return;
      var data = new FormData(skjema), ut = skjema.querySelector('.skjema-svar');
      data.append('action', 'elementor_pro_forms_send_form');
      fetch('/wp-admin/admin-ajax.php', {method: 'POST', body: data, credentials: 'same-origin'})
        .then(function (r) { return r.json(); })
        .then(function (j) {
          var t = j && j.data && j.data.message;
          if (t) { ut.textContent = t; ut.hidden = false; }
        })
        .catch(function () {});
    });
  }
})();

// runde 5: kapittellinja. Når du leser en artikkel (eller guiden på forsiden), klistrer en linje seg under toppen med kapitlet du er i,
// hvor langt du har kommet, og innholdslista bak en knapp. Den kommer først når første kapittel har passert, og går bort ved
// sluttkortet. Posisjonen og fremdriften settes i et eget stilark, ikke som inline stil.
(function () {
  var d = document, kilde = d.querySelector('main .guide-hode .toc, main .start .toc, main .dokument-toc .toc');
  if (!kilde) return;
  var lenker = Array.prototype.slice.call(kilde.querySelectorAll('a[href^="#"]'));
  var seks = lenker.map(function (a) { return d.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); });
  if (!lenker.length || seks.some(function (s) { return !s; })) return;
  var navn = ((kilde.querySelector('.toc-tittel') || {}).textContent || '').trim();
  var bar = d.createElement('div');
  bar.className = 'kapbar';
  bar.innerHTML = '<div class="kapbar-inn"><span class="kapbar-nr" aria-hidden="true"></span><span class="kapbar-tittel" aria-hidden="true"></span>' +
    '<button type="button" class="kapbar-knapp" aria-expanded="false" aria-controls="kapbar-panel"><span></span>' +
    '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.5 9.5L12 15l5.5-5.5"/></svg></button></div>' +
    '<span class="kapbar-fremdrift" aria-hidden="true"><span></span></span><nav class="kapbar-panel toc" id="kapbar-panel"></nav>';
  bar.querySelector('.kapbar-knapp span').textContent = navn;
  var panel = bar.querySelector('.kapbar-panel');
  if (kilde.classList.contains('toc-dok')) panel.classList.add('toc-dok');
  if (navn) panel.setAttribute('aria-label', navn);
  panel.appendChild(kilde.querySelector('ol').cloneNode(true));
  d.body.appendChild(bar);
  var knapp = bar.querySelector('.kapbar-knapp'), nrEl = bar.querySelector('.kapbar-nr'), titEl = bar.querySelector('.kapbar-tittel'),
      panelLenker = Array.prototype.slice.call(panel.querySelectorAll('a'));
  var topp = d.querySelector('.topp'), slutt = d.querySelector('main .slutt') || d.querySelector('.fot');
  var aktiv = -1, venter = false;
  var ark = d.createElement('style'); d.head.appendChild(ark);
  ark.sheet.insertRule('.kapbar{}', 0); ark.sheet.insertRule('.kapbar-fremdrift > span{}', 1);
  var regBar = ark.sheet.cssRules[0].style, regFyll = ark.sheet.cssRules[1].style;
  function lukk() { bar.classList.remove('aapen'); knapp.setAttribute('aria-expanded', 'false'); }
  knapp.addEventListener('click', function () {
    var a = !bar.classList.contains('aapen'); bar.classList.toggle('aapen', a); knapp.setAttribute('aria-expanded', a ? 'true' : 'false');
  });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) lukk(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bar.classList.contains('aapen')) { lukk(); knapp.focus(); } });
  function hode(s) { return (s.querySelector('.sek-hode h2, .sek-hode h3') || s).getBoundingClientRect().top; }
  function oppdater() {
    venter = false;
    var tt = (topp && getComputedStyle(topp).position === 'sticky') ? Math.max(0, topp.getBoundingClientRect().bottom) : 0;
    regBar.setProperty('top', tt + 'px');
    var bunnBar = tt + bar.offsetHeight, linje = window.innerHeight * 0.35;
    var vis = hode(seks[0]) <= linje && (!slutt || slutt.getBoundingClientRect().top > bunnBar + 40);
    bar.classList.toggle('synlig', vis);
    if (!vis) { lukk(); return; }
    var i = 0;
    for (var k = 0; k < seks.length; k++) if (hode(seks[k]) <= linje) i = k;
    if (i !== aktiv) {
      aktiv = i;
      nrEl.textContent = (i + 1 < 10 ? '0' : '') + (i + 1);
      titEl.textContent = lenker[i].textContent.trim();
      panelLenker.forEach(function (a, k) { a.classList.toggle('naa', k === i); if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }
    var f = seks[0].getBoundingClientRect().top, s = (slutt ? slutt.getBoundingClientRect().top : d.body.getBoundingClientRect().bottom);
    regFyll.setProperty('transform', 'scaleX(' + Math.max(0, Math.min(1, (bunnBar - f) / Math.max(1, s - f))).toFixed(4) + ')');
  }
  function planlegg() { if (!venter) { venter = true; requestAnimationFrame(oppdater); } }
  window.addEventListener('scroll', planlegg, {passive: true});
  window.addEventListener('resize', planlegg);
  oppdater();
})();

// runde 5: innholdsfortegnelsen på personvernsida markerer avsnittet du leser (aria-current); bare lista ruller, aldri vinduet
(function () {
  var d = document, toc = d.querySelector('main .dokument-toc .toc');
  if (!toc) return;
  var lenker = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
  var maal = lenker.map(function (a) { return d.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); });
  if (!lenker.length || maal.some(function (m) { return !m; })) return;
  var aktiv = -1, venter = false;
  function oppdater() {
    venter = false;
    var linje = 160, i = 0;
    for (var k = 0; k < maal.length; k++) if (maal[k].getBoundingClientRect().top <= linje) i = k;
    if (i === aktiv) return;
    if (aktiv >= 0) lenker[aktiv].removeAttribute('aria-current');
    aktiv = i; lenker[i].setAttribute('aria-current', 'true');
    var boks = toc.closest('.dokument-toc');
    if (boks && boks.scrollHeight > boks.clientHeight + 2) {
      var r = lenker[i].getBoundingClientRect(), bb = boks.getBoundingClientRect();
      if (r.top < bb.top + 8) boks.scrollTop -= (bb.top + 8 - r.top);
      else if (r.bottom > bb.bottom - 8) boks.scrollTop += (r.bottom - bb.bottom + 8);
    }
  }
  function planlegg() { if (!venter) { venter = true; requestAnimationFrame(oppdater); } }
  window.addEventListener('scroll', planlegg, {passive: true});
  window.addEventListener('resize', planlegg);
  oppdater();
})();
