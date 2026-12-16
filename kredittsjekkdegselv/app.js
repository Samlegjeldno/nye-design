/* kredittsjekkdegselv.no: meny, klebrig innloggingsknapp, kalkulatoren og kontaktskjemaet.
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

  // toppen på PC (fra 1100 px, stil.css): den følger med når man ruller (.flyter gir skyggen). «Søk nå» står fast i den
  // (Bendik 15.12.2026), så den skjules ikke lenger mens heroen er i vinduet.
  var topp = d.querySelector('.topp');
  if (topp) {
    var pc = window.matchMedia('(min-width: 1100px)');
    var flyt = function () { topp.classList.toggle('flyter', pc.matches && window.scrollY > 4); };
    window.addEventListener('scroll', flyt, {passive: true}); flyt();
    // Firefox ruller ikke et element med tastaturfokus fri av en fast topp (scroll-padding gjelder ikke der): gjør det her
    d.addEventListener('focusin', function (e) {
      if (!pc.matches || topp.contains(e.target) || !e.target.matches(':focus-visible')) return;
      var r = e.target.getBoundingClientRect(), t = topp.getBoundingClientRect();
      if (r.top < t.bottom + 8) window.scrollBy(0, r.top - t.bottom - 24);
    });
  }

  // klebrig innloggingsknapp (bare smal skjerm): vises når ingen andre innloggingsknapper og ikke bunnen er synlige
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
    d.querySelectorAll('main .innlogging, main .knapp-sok, footer.fot').forEach(function (el) { obs.observe(el); });   // heroens knapper, «Søk nå» i teksten, bunnen
    mq.addEventListener('change', oppdater);
    window.addEventListener('scroll', oppdater, {passive: true});
    // et element med tastaturfokus skal aldri gjemme seg bak den klebrige knappen (bare tastatur: et trykk skal aldri flytte siden)
    d.addEventListener('focusin', function (e) {
      if (kleb.hidden || kleb.contains(e.target) || !e.target.matches(':focus-visible')) return;
      var r = e.target.getBoundingClientRect(), k = kleb.getBoundingClientRect();
      if (r.bottom > k.top - 8) window.scrollBy(0, r.bottom - k.top + 24);
    });
  }

  // kalkulatoren «Hva skjer med lånekapasiteten din hvis du rydder opp?»: samme regnestykke og samme svartekster som før. Runde 13:
  // resultatet regnes mens man skriver eller drar i glidebryterne (og når siden lastes, med eksempelbeløpene); «Se effekten» regner og
  // flytter fokus til svaret. Glidebryterne er en snarvei for mus og berøring; feltene er det tastatur og skjermleser bruker.
  var kalk = d.querySelector('[data-kalk]');
  if (kalk) {
    var v = function (id) {
      var s = (d.getElementById(id).value || '').replace(/[\s ]/g, '').replace(',', '.');
      return parseFloat(s) || 0;
    };
    var kr = function (n) { return Math.round(n).toLocaleString('no-NO') + ' kr'; };
    var melding = kalk.querySelector('[data-kalk-melding]'), svar = kalk.querySelector('[data-kalk-svar]');
    var bar = function (navn, p) { var b = kalk.querySelector('[data-kalk-bar="' + navn + '"]'); if (b) b.style.transform = 'scaleX(' + Math.max(0, Math.min(1, p)).toFixed(4) + ')'; };
    var regn = function () {
      var inntekt = v('fk-inntekt');
      if (inntekt === 0) {
        melding.textContent = 'Fyll inn brutto årsinntekt.'; melding.hidden = false;
        d.getElementById('fk-naa').textContent = '–'; d.getElementById('fk-ny').textContent = '–'; d.getElementById('fk-diff').textContent = '';
        bar('naa', 0); bar('ny', 0); kalk.classList.remove('kalk-pluss'); return false;
      }
      melding.hidden = true;
      var forbrukslaan = v('fk-forbrukslaan'), kredittkort = v('fk-kredittkort'), stenge = v('fk-stenge'), betaler = v('fk-betaler');
      var maks = inntekt * 5;
      var naaKapasitet = Math.max(0, maks - forbrukslaan - kredittkort);
      var nyGjeld = Math.max(0, forbrukslaan - betaler);
      var nyKort = Math.max(0, kredittkort - stenge);
      var nyKapasitet = Math.max(0, maks - nyGjeld - nyKort);
      var diff = nyKapasitet - naaKapasitet;
      d.getElementById('fk-naa').textContent = kr(naaKapasitet);
      d.getElementById('fk-ny').textContent = kr(nyKapasitet);
      d.getElementById('fk-diff').textContent = diff > 0 ? '+ ' + kr(diff) + ' mer å låne' : 'Ingen endring';
      bar('naa', naaKapasitet / maks); bar('ny', nyKapasitet / maks);
      kalk.classList.toggle('kalk-pluss', diff > 0);
      return true;
    };
    var fmt = function (n) { return n ? Math.round(n).toLocaleString('no-NO') : ''; };
    var fyll = function (g) { var p = (g.value - g.min) / (g.max - g.min) * 100; g.style.setProperty('--p', p.toFixed(2) + '%'); };
    Array.prototype.forEach.call(kalk.querySelectorAll('[data-glider]'), function (g) {
      var felt = d.getElementById(g.getAttribute('data-glider'));
      fyll(g);
      g.addEventListener('input', function () { felt.value = fmt(+g.value); fyll(g); regn(); });
      felt.addEventListener('input', function () { g.value = Math.min(+g.max, v(felt.id)); fyll(g); regn(); });
    });
    kalk.querySelector('[data-kalk-knapp]').addEventListener('click', function () {
      if (!regn()) { d.getElementById('fk-inntekt').focus(); return; }
      svar.focus({preventScroll: true});
      if (svar.getBoundingClientRect().top > window.innerHeight * 0.6) svar.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center'});
    });
    regn();
  }

  // scorekortet på forsiden (bolk 3): en glider fra 1 til 100 som viser risikoen fra Creditsafes scoretabell på samme side. Ordene og
  // tallene hentes fra tabellen; navnet til glideren er tabellens egen bildetekst. Uten tabellen eller skript står kortet som pynt.
  var skala = d.querySelector('[data-skala]'), tab = d.querySelector('figure.tabell.skala');
  if (skala && tab) {
    var rader = Array.prototype.slice.call(tab.querySelectorAll('tbody tr')).map(function (tr) {
      var tall = (tr.querySelector('th').textContent || '').match(/(\d+)\D+(\d+)/);
      return tall ? {fra: +tall[1], til: +tall[2], tekst: tr.querySelector('td').textContent.trim()} : null;
    }).filter(Boolean);
    var cap = tab.querySelector('figcaption');
    if (rader.length && cap) {
      if (!cap.id) cap.id = 'skala-tittel';
      var gl = d.createElement('input');
      gl.type = 'range'; gl.min = '1'; gl.max = '100'; gl.value = '80'; gl.className = 'skala-glider';
      gl.setAttribute('aria-labelledby', cap.id);
      // runde 13: tallet og risikoen står allerede over glideren (skala-topp); uten den lages de som før
      var svarEl = skala.querySelector('.skala-svar'), tallEl, risEl;
      if (svarEl) { tallEl = svarEl.querySelector('.skala-tall-nå'); risEl = svarEl.querySelector('.skala-risiko'); }
      else {
        svarEl = d.createElement('p'); svarEl.className = 'skala-svar';
        tallEl = d.createElement('span'); tallEl.className = 'skala-tall-nå';
        risEl = d.createElement('span'); risEl.className = 'skala-risiko';
        svarEl.appendChild(tallEl); svarEl.appendChild(risEl); skala.appendChild(svarEl);
      }
      svarEl.setAttribute('aria-live', 'polite');
      var bar = skala.querySelector('.skala-bar');
      bar.parentNode.insertBefore(gl, bar);
      skala.removeAttribute('aria-hidden');
      var ender = skala.querySelector('.skala-ender'); if (ender) ender.setAttribute('aria-hidden', 'true');
      var logo = skala.querySelector('.skala-logo'); if (logo) logo.setAttribute('aria-hidden', 'true');
      skala.classList.add('aktiv');
      var vis = function () {
        var n = +gl.value, r = rader.filter(function (x) { return n >= Math.min(x.fra, x.til) && n <= Math.max(x.fra, x.til); })[0];
        tallEl.textContent = n; risEl.textContent = r ? r.tekst : '';
        skala.setAttribute('data-trinn', r ? String(5 - rader.indexOf(r)) : '');   // trinn 5 = Svært liten risiko (fargen fra tabellen)
        gl.setAttribute('aria-valuetext', n + (r ? ', ' + r.tekst : ''));
      };
      gl.addEventListener('input', vis); vis();
    }
  }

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



/* Kapittellinja (designrunde 8, erstatter høyrespalten): når innholdslista i teksten er rullet forbi, står en smal linje øverst med
   tallet og tittelen på kapitlet man leser og en fremdriftslinje. «Innhold» åpner hele lista i et panel. Samme på alle bredder; den
   forsvinner før sluttkortet. Bygges av lista som alt står på siden (ingen nye ord). */
(function () {
  var d = document, kilde = d.querySelector('main .guide-hode .toc, main .start-band .toc, main .dokument-toc .toc');
  if (!kilde) return;
  var lenker = Array.prototype.slice.call(kilde.querySelectorAll('a[href^="#"]'));
  var seks = lenker.map(function (a) { return d.getElementById(a.getAttribute('href').slice(1)); });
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
  if (navn) panel.setAttribute('aria-label', navn);
  panel.appendChild(kilde.querySelector('ol').cloneNode(true));
  d.body.appendChild(bar);
  var knapp = bar.querySelector('.kapbar-knapp'), nrEl = bar.querySelector('.kapbar-nr'), titEl = bar.querySelector('.kapbar-tittel'),
      panelLenker = Array.prototype.slice.call(panel.querySelectorAll('a'));
  var topp = d.querySelector('.topp'), slutt = d.querySelector('main .slutt') || d.querySelector('.fot');
  var aktiv = -1, venter = false;
  // posisjonen og fremdriften settes i et eget stilark, ikke som inline stil i markupen (riggen: ingen style-attributter)
  var ark = d.createElement('style'); d.head.appendChild(ark);
  ark.sheet.insertRule('.kapbar{}', 0); ark.sheet.insertRule('.kapbar-fremdrift > span{}', 1);
  var regBar = ark.sheet.cssRules[0].style, regFyll = ark.sheet.cssRules[1].style;
  function lukk() { bar.classList.remove('aapen'); knapp.setAttribute('aria-expanded', 'false'); }
  knapp.addEventListener('click', function () {
    var a = !bar.classList.contains('aapen'); bar.classList.toggle('aapen', a); knapp.setAttribute('aria-expanded', a ? 'true' : 'false');
  });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) lukk(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bar.classList.contains('aapen')) { lukk(); knapp.focus(); } });
  function oppdater() {
    venter = false;
    var tt = (topp && getComputedStyle(topp).position === 'sticky') ? Math.max(0, topp.getBoundingClientRect().bottom) : 0;
    regBar.setProperty('top', tt + 'px');
    var bunnBar = tt + bar.offsetHeight;
    var linje = window.innerHeight * 0.35, hode = function (s) { return (s.querySelector('.sek-hode h2, .sek-hode h3, .sek-hode .faq-tittel') || s).getBoundingClientRect().top; };
    // runde 9: linja kommer først når overskriften i første kapittel har passert, og bytter kapittel når overskriften passerer 35 % ned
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
    var p = Math.max(0, Math.min(1, (bunnBar - f) / Math.max(1, s - f)));
    regFyll.setProperty('transform', 'scaleX(' + p.toFixed(4) + ')');
  }
  function planlegg() { if (!venter) { venter = true; requestAnimationFrame(oppdater); } }
  window.addEventListener('scroll', planlegg, {passive: true});
  window.addEventListener('resize', planlegg);
  oppdater();
})();

// runde 12–13: produktflaten på forsiden tegnes inn når den kommer i bildet (måleren fylles, søylene vokser, tallene telles opp, kortet
// glir inn). Uten skript, uten IntersectionObserver eller med redusert bevegelse står den ferdig tegnet med tallene i HTML-en. Tallene
// står i bokser med fast bredde (tabelltall), så ingenting flytter seg mens de telles.
(function () {
  var el = document.querySelectorAll('[data-inn]');
  if (!el.length || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); };
  function tell(boks) {
    var t = Array.prototype.slice.call(boks.querySelectorAll('[data-tell]')), start = null, varighet = 1500;
    function steg(tid) {
      if (start === null) start = tid;
      var p = Math.min(1, (tid - start - 250) / varighet); p = p < 0 ? 0 : 1 - Math.pow(1 - p, 3);
      t.forEach(function (x) { var mal = +x.getAttribute('data-tell'); x.textContent = fmt(Math.round(mal * p / (mal > 999 ? 100 : 1)) * (mal > 999 ? 100 : 1)); });
      if (p < 1) requestAnimationFrame(steg);
    }
    requestAnimationFrame(steg);
  }
  var o = new IntersectionObserver(function (oppf) {
    oppf.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vist'); tell(e.target); o.unobserve(e.target); } });
  }, {threshold: 0.3});
  Array.prototype.forEach.call(el, function (x) {
    x.classList.add('anim');
    Array.prototype.forEach.call(x.querySelectorAll('[data-tell]'), function (t) { t.textContent = '0'; });
    o.observe(x);
  });
})();

// runde 13: «Kopier»-knappen ved e-posten i heroen på Kontakt. Vises bare der nettleseren kan kopiere; sier fra i en levende region.
(function () {
  var k = document.querySelectorAll('[data-kopier]');
  if (!k.length || !navigator.clipboard) return;
  Array.prototype.forEach.call(k, function (b) {
    var status = document.createElement('span'); status.className = 'hk-status'; status.setAttribute('role', 'status');
    b.parentNode.appendChild(status); b.hidden = false;
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(b.getAttribute('data-kopier')).then(function () {
        status.textContent = 'Kopiert'; b.classList.add('kopiert');
        setTimeout(function () { status.textContent = ''; b.classList.remove('kopiert'); }, 2200);
      });
    });
  });
})();

// runde 13: innholdsfortegnelsen på personvernsida markerer seksjonen man leser (aria-current), oppdatert ved rulling
(function () {
  var d = document, toc = d.querySelector('main .dokument-toc .toc');
  if (!toc) return;
  var lenker = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
  var maal = lenker.map(function (a) { return d.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); });
  if (!lenker.length || maal.some(function (m) { return !m; })) return;
  var aktiv = -1, venter = false;
  function oppdater() {
    venter = false;
    var linje = 140, i = 0;
    for (var k = 0; k < maal.length; k++) if (maal[k].getBoundingClientRect().top <= linje) i = k;
    if (i === aktiv) return;
    if (aktiv >= 0) lenker[aktiv].removeAttribute('aria-current');
    aktiv = i; lenker[i].setAttribute('aria-current', 'true');
    var boks = toc.closest('.dokument-toc');      // bare lista ruller, aldri vinduet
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

// runde 13: svak parallakse på produktflaten på PC (mobilen og kortene følger musen litt); ikke ved redusert bevegelse eller berøring
(function () {
  var f = document.querySelector('.intro-objekt.produkt');
  if (!f || !window.matchMedia('(hover: hover) and (pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var h = f.querySelector('.pr-holder'), kort = f.querySelectorAll('.pr-kort'), venter = false, px = 0, py = 0;
  f.classList.add('parallakse');
  function sett() { venter = false; [h].concat(Array.prototype.slice.call(kort)).forEach(function (e) { e.style.setProperty('--px', px.toFixed(3)); e.style.setProperty('--py', py.toFixed(3)); }); }
  f.addEventListener('pointermove', function (e) {
    var r = f.getBoundingClientRect(); px = (e.clientX - r.left) / r.width * 2 - 1; py = (e.clientY - r.top) / r.height * 2 - 1;
    if (!venter) { venter = true; requestAnimationFrame(sett); }
  });
  f.addEventListener('pointerleave', function () { px = 0; py = 0; if (!venter) { venter = true; requestAnimationFrame(sett); } });
})();
