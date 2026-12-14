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

  // toppen på PC (fra 1100 px, stil.css): den følger med når man ruller (.flyter gir skyggen), og knappeparet i den skjules mens
  // heroens knappepar står i vinduet (.skjul-par), så første skjerm har ett knappepar, ikke to. Sider uten knapper i heroen: paret står.
  var topp = d.querySelector('.topp'), heroPar = d.querySelector('main .hero .innlogging') ? d.querySelector('main .hero .hero-kort') : null;   // designrunde 8: heroen har én knapp som viser paret, så kortet er målet
  if (topp) {
    var pc = window.matchMedia('(min-width: 1100px)');
    var flyt = function () { topp.classList.toggle('flyter', pc.matches && window.scrollY > 4); };
    window.addEventListener('scroll', flyt, {passive: true}); flyt();
    var par = topp.querySelector('.topp-innlogging');
    if (heroPar && par && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (oppf) {
        oppf.forEach(function (o) { topp.classList.toggle('skjul-par', o.isIntersecting); });
      }, {rootMargin: '-80px 0px 0px 0px'}).observe(heroPar);
    } else {
      topp.classList.remove('skjul-par');       // bygget setter klassen bare der heroen har knapper; uten observatør står paret
    }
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
    d.querySelectorAll('main .innlogging, footer.fot').forEach(function (el) { obs.observe(el); });
    mq.addEventListener('change', oppdater);
    window.addEventListener('scroll', oppdater, {passive: true});
    // et element med tastaturfokus skal aldri gjemme seg bak den klebrige knappen (bare tastatur: et trykk skal aldri flytte siden)
    d.addEventListener('focusin', function (e) {
      if (kleb.hidden || kleb.contains(e.target) || !e.target.matches(':focus-visible')) return;
      var r = e.target.getBoundingClientRect(), k = kleb.getBoundingClientRect();
      if (r.bottom > k.top - 8) window.scrollBy(0, r.bottom - k.top + 24);
    });
  }

  // kalkulatoren «Hva skjer med lånekapasiteten din hvis du rydder opp?»: samme regnestykke og samme svartekster som i dag
  var kalk = d.querySelector('[data-kalk]');
  if (kalk) {
    var v = function (id) {
      var s = (d.getElementById(id).value || '').replace(/[\s ]/g, '').replace(',', '.');
      return parseFloat(s) || 0;
    };
    var kr = function (n) { return Math.round(n).toLocaleString('no-NO') + ' kr'; };
    kalk.querySelector('[data-kalk-knapp]').addEventListener('click', function () {
      var melding = kalk.querySelector('[data-kalk-melding]'), svar = kalk.querySelector('[data-kalk-svar]');
      var inntekt = v('fk-inntekt');
      if (inntekt === 0) {
        melding.textContent = 'Fyll inn brutto årsinntekt.';
        melding.hidden = false; svar.hidden = true; d.getElementById('fk-inntekt').focus(); return;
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
      svar.hidden = false;
    });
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


/* Heroens knapp (designrunde 8): «Kredittsjekk deg selv» viser valget Vipps/BankID på stedet, og fokus går til Vipps. Uten skript er
   valget synlig fra start (stil.css), så ingen står fast. Knappene i valget er de samme skjemaknappene som før. */
(function () {
  var cta = document.querySelector('[data-hero-cta]');
  if (!cta) return;
  var valg = document.getElementById(cta.getAttribute('aria-controls'));
  if (!valg) return;
  cta.addEventListener('click', function () {
    valg.classList.add('aapen');
    cta.setAttribute('aria-expanded', 'true');
    cta.classList.add('borte');
    var forste = valg.querySelector('button');
    if (forste) forste.focus({preventScroll: true});
  });
})();

/* Kapittellinja (designrunde 8, erstatter høyrespalten): når innholdslista i teksten er rullet forbi, står en smal linje øverst med
   tallet og tittelen på kapitlet man leser og en fremdriftslinje. «Innhold» åpner hele lista i et panel. Samme på alle bredder; den
   forsvinner før sluttkortet. Bygges av lista som alt står på siden (ingen nye ord). */
(function () {
  var d = document, kilde = d.querySelector('main .guide-hode .toc, main .start-band .toc');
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
      fyll = bar.querySelector('.kapbar-fremdrift span'), panelLenker = Array.prototype.slice.call(panel.querySelectorAll('a'));
  var topp = d.querySelector('.topp'), slutt = d.querySelector('main .slutt') || d.querySelector('.fot');
  var aktiv = -1, venter = false;
  function lukk() { bar.classList.remove('aapen'); knapp.setAttribute('aria-expanded', 'false'); }
  knapp.addEventListener('click', function () {
    var a = !bar.classList.contains('aapen'); bar.classList.toggle('aapen', a); knapp.setAttribute('aria-expanded', a ? 'true' : 'false');
  });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) lukk(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bar.classList.contains('aapen')) { lukk(); knapp.focus(); } });
  function oppdater() {
    venter = false;
    var tt = (topp && getComputedStyle(topp).position === 'sticky') ? Math.max(0, topp.getBoundingClientRect().bottom) : 0;
    bar.style.top = tt + 'px';
    var bunnBar = tt + bar.offsetHeight;
    var vis = kilde.getBoundingClientRect().bottom < tt && (!slutt || slutt.getBoundingClientRect().top > bunnBar + 40);
    bar.classList.toggle('synlig', vis);
    if (!vis) { lukk(); return; }
    var i = 0;
    for (var k = 0; k < seks.length; k++) if (seks[k].getBoundingClientRect().top <= bunnBar + 32) i = k;
    if (i !== aktiv) {
      aktiv = i;
      nrEl.textContent = (i + 1 < 10 ? '0' : '') + (i + 1);
      titEl.textContent = lenker[i].textContent.trim();
      panelLenker.forEach(function (a, k) { a.classList.toggle('naa', k === i); if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }
    var f = seks[0].getBoundingClientRect().top, s = (slutt ? slutt.getBoundingClientRect().top : d.body.getBoundingClientRect().bottom);
    var p = Math.max(0, Math.min(1, (bunnBar - f) / Math.max(1, s - f)));
    fyll.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }
  function planlegg() { if (!venter) { venter = true; requestAnimationFrame(oppdater); } }
  window.addEventListener('scroll', planlegg, {passive: true});
  window.addEventListener('resize', planlegg);
  oppdater();
})();
