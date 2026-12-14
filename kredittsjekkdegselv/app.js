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
  var topp = d.querySelector('.topp'), heroPar = d.querySelector('main .hero .innlogging');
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

/* Innholdslista i høyre spalte på PC (designrunde 7, energirunden): fra 1100 px står den samme lista klebrig til høyre for teksten når
   lista i teksten er rullet forbi, med kapitlet man er i markert. Den skyves opp før sluttkortet (dekker aldri det eller bunnen), og viker
   mens en bred tabell eller et bredt kort passerer under den. Bare på sider med innholdsliste; under 1100 px skjer ingenting. */
(function () {
  var d = document, kilde = d.querySelector('main .guide-hode .toc, main .start-band .toc');
  if (!kilde || !('IntersectionObserver' in window) || !window.matchMedia) return;
  var mq = window.matchMedia('(min-width:1100px)');
  var lenker = Array.prototype.slice.call(kilde.querySelectorAll('a[href^="#"]'));
  var seksjoner = lenker.map(function (a) { return d.getElementById(a.getAttribute('href').slice(1)); });
  if (seksjoner.some(function (s) { return !s; })) return;
  var rail = d.createElement('nav');
  rail.className = 'rail';
  rail.setAttribute('aria-hidden', 'true');           // en kopi av lista i teksten; skjermlesere og tastatur bruker den
  var kopi = kilde.cloneNode(true);
  kopi.removeAttribute('aria-labelledby');
  Array.prototype.forEach.call(kopi.querySelectorAll('[id]'), function (e) { e.removeAttribute('id'); });
  Array.prototype.forEach.call(kopi.querySelectorAll('a'), function (a) { a.setAttribute('tabindex', '-1'); });
  rail.appendChild(kopi);
  d.body.appendChild(rail);
  var railLenker = Array.prototype.slice.call(kopi.querySelectorAll('a[href^="#"]'));
  var slutt = d.querySelector('main .slutt') || d.querySelector('.fot');
  var brede = Array.prototype.slice.call(d.querySelectorAll('main :is(.tabell,.faktorer,.ikonkort-merket,.tolister,.graf,.tallkort,.kalk-sek > .sek-inn,.intro-foto)'));
  var aktiv = -1, synlige = {}, venter = false, TOPP = 120;
  function marker(i) {
    if (i === aktiv) return; aktiv = i;
    railLenker.forEach(function (a, k) { a.classList.toggle('naa', k === i); });
    var a = railLenker[i], liste = kopi.querySelector('ol');
    if (a && liste.scrollHeight > liste.clientHeight + 1) liste.scrollTop = Math.max(0, a.offsetTop - liste.clientHeight / 2);
  }
  var io = new IntersectionObserver(function (oppf) {
    oppf.forEach(function (o) { synlige[seksjoner.indexOf(o.target)] = o.isIntersecting; });
    var i = -1; for (var k = 0; k < seksjoner.length; k++) if (synlige[k]) { i = k; break; }
    if (i < 0) {                                       // ingen seksjon krysser lesebåndet: den siste som har passert toppen
      for (k = 0; k < seksjoner.length; k++) if (seksjoner[k].getBoundingClientRect().top < window.innerHeight * 0.35) i = k;
    }
    if (i >= 0) marker(i);
  }, {rootMargin: '-34% 0px -60% 0px'});
  seksjoner.forEach(function (s) { io.observe(s); });
  function plasser() {
    venter = false;
    if (!mq.matches) { rail.classList.remove('synlig'); return; }
    var kol = seksjoner[0].querySelector('.sek-inn') || seksjoner[0];
    var x = kol.getBoundingClientRect().left;
    rail.style.left = Math.round(x + 640 + 80) + 'px';
    var etterLista = kilde.getBoundingClientRect().bottom < TOPP;
    var h = rail.offsetHeight, bunn = slutt ? slutt.getBoundingClientRect().top - 32 : Infinity;
    var skyv = Math.min(0, bunn - (TOPP + h));
    rail.style.transform = 'translateY(' + Math.round(skyv) + 'px)';
    var r0 = TOPP + skyv, r1 = r0 + h, under = false;
    for (var k = 0; k < brede.length; k++) {
      var b = brede[k].getBoundingClientRect();
      if (b.width > 680 && b.bottom > r0 - 16 && b.top < r1 + 16) { under = true; break; }
    }
    rail.classList.toggle('synlig', etterLista && r1 > TOPP + 40);
    rail.classList.toggle('viker', under);
  }
  function planlegg() { if (!venter) { venter = true; requestAnimationFrame(plasser); } }
  window.addEventListener('scroll', planlegg, {passive: true});
  window.addEventListener('resize', planlegg);
  if (mq.addEventListener) mq.addEventListener('change', planlegg);
  plasser();
})();
