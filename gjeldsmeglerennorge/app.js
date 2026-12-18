/* gjeldsmeglerennorge.no: meny, kampanjestripa, skygge under toppen, den faste søknadsknappen på mobil, vinnervideoen og
   kontaktskjemaene. Søknadsknappene er rene lenker til /velg-soknad/; kopiens eget skript i <head> («start redirect to appfarm»)
   sender trykket videre til Appfarm, ikke dette skriptet. Sporingen ligger ordrett i sidens HTML, ikke her. */
(function () {
  'use strict';
  var d = document;

  // menyens to nedtrekk (runde 17): «Tjenester» og «Fagartikler» er knapper som åpner hver sin liste. Én av gangen; Escape lukker og gir
  // fokus tilbake til knappen; klikk utenfor og fokus ut av punktet lukker (på PC). På telefon er de trekkspill i menyen.
  var meny = d.getElementById('meny'), knapp = d.querySelector('.meny-knapp');
  var pc = window.matchMedia('(min-width:1100px)');
  var grupper = Array.prototype.slice.call(d.querySelectorAll('.gruppe-knapp'));
  var settGruppe = function (b, aapen) { b.setAttribute('aria-expanded', aapen ? 'true' : 'false'); };
  var lukkGrupper = function (unntak) { grupper.forEach(function (b) { if (b !== unntak) settGruppe(b, false); }); };
  if (meny) meny.setAttribute('data-js', '');
  grupper.forEach(function (b) {
    var li = b.parentNode;
    b.addEventListener('click', function () {
      var aapen = b.getAttribute('aria-expanded') !== 'true';
      lukkGrupper(b); settGruppe(b, aapen);
    });
    li.addEventListener('keydown', function (e) {
      // på telefon lukker Escape hele menyen (lenger ned), ikke bare trekkspillet
      if (pc.matches && e.key === 'Escape' && b.getAttribute('aria-expanded') === 'true') { e.stopPropagation(); settGruppe(b, false); b.focus(); }
    });
    li.addEventListener('focusout', function (e) { if (pc.matches && e.relatedTarget && !li.contains(e.relatedTarget)) settGruppe(b, false); });
  });
  d.addEventListener('click', function (e) {
    if (!pc.matches) return;
    grupper.forEach(function (b) { if (!b.parentNode.contains(e.target)) settGruppe(b, false); });
  });

  // meny på smal skjerm: åpne, lukke, Escape, klikk utenfor, fokus tilbake til knappen. Når den åpnes, står «Tjenester» åpen.
  if (knapp && meny) {
    var sett = function (aapen) {
      knapp.setAttribute('aria-expanded', aapen ? 'true' : 'false');
      d.body.classList.toggle('meny-aapen', aapen);
      lukkGrupper(null);
      if (aapen && grupper[0]) settGruppe(grupper[0], true);
    };
    knapp.addEventListener('click', function () { sett(knapp.getAttribute('aria-expanded') !== 'true'); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && knapp.getAttribute('aria-expanded') === 'true') { sett(false); knapp.focus(); }
    });
    d.addEventListener('click', function (e) {
      if (knapp.getAttribute('aria-expanded') === 'true' && !meny.contains(e.target) && !knapp.contains(e.target)) sett(false);
    });
    meny.addEventListener('click', function (e) { if (e.target.closest('a')) sett(false); });
    // fra telefon til PC (vinduet gjøres bredere med menyen åpen): menyen lukkes, så siden ikke står låst
    var bytt = function () { if (pc.matches && knapp.getAttribute('aria-expanded') === 'true') sett(false); };
    if (pc.addEventListener) pc.addEventListener('change', bytt); else if (pc.addListener) pc.addListener(bytt);
  }

  // kampanjestripa kan lukkes (som i dag); fokus går til logoen
  var stripe = d.querySelector('[data-stripe]');
  if (stripe) {
    stripe.querySelector('.stripe-lukk').addEventListener('click', function () {
      stripe.hidden = true;
      var l = d.querySelector('.topp .logo'); if (l) l.focus();
    });
  }

  // toppen står fast: en skygge under den når siden er rullet
  var topp = d.querySelector('.topp');
  if (topp) {
    var skygge = function () { topp.classList.toggle('rullet', window.scrollY > 4); };
    window.addEventListener('scroll', skygge, {passive: true}); skygge();
    // Tab til noe som står delvis under den faste toppen: Firefox ruller ikke da (Chromium og Safari gjør det, med scroll-padding-top),
    // så fokusringen sto halvt skjult (punkt 7 i innholdslista, 01.12.2026). Bare tastaturfokus, og bare når noe faktisk er dekket.
    d.addEventListener('focusin', function (e) {
      var t = e.target; if (!t || !t.matches || !t.matches(':focus-visible') || topp.contains(t)) return;
      var r = t.getBoundingClientRect(), h = topp.getBoundingClientRect().bottom;
      if (r.top < h + 8 && r.bottom > 0) window.scrollBy(0, r.top - h - 16);
    });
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

  // vinnervideoen: stum i ringen (bare når leseren ikke har bedt om mindre bevegelse), med lyd i et vindu ved trykk
  d.querySelectorAll('[data-video]').forEach(function (b) {
    var liten = b.querySelector('video'), vindu = b.closest('.vinner').querySelector('dialog'), stor = vindu.querySelector('video');
    var lukk = vindu.querySelector('.vinner-lukk');
    var rolig = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!rolig.matches) { liten.preload = 'metadata'; var p = liten.play(); if (p && p.catch) p.catch(function () {}); }
    d.body.appendChild(vindu);
    b.addEventListener('click', function () {
      liten.pause();
      if (vindu.showModal) vindu.showModal(); else vindu.setAttribute('open', '');
      stor.currentTime = 0; stor.muted = false;
      var q = stor.play(); if (q && q.catch) q.catch(function () {});
    });
    lukk.addEventListener('click', function () { vindu.close(); });
    vindu.addEventListener('click', function (e) { if (e.target === vindu) vindu.close(); });
    vindu.addEventListener('close', function () { stor.pause(); if (!rolig.matches) { var r = liten.play(); if (r && r.catch) r.catch(function () {}); } b.focus(); });
  });

  // lesefremdriften på artiklene: CSS tar den med scroll(root) der det støttes; ellers settes --fremdrift her (passiv rulling)
  var lf = d.querySelector('.lesefremdrift');
  if (lf && !(window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()'))) {
    var fram = function () {
      var h = d.documentElement.scrollHeight - window.innerHeight;
      lf.style.setProperty('--fremdrift', h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)).toFixed(4) : '0');
    };
    window.addEventListener('scroll', fram, {passive: true}); window.addEventListener('resize', fram); fram();
  }

  // dokumentene (personvern og vilkår) og artiklene: innholdslista viser hvor du er (skiva står i petrol ved kapitlet du leser)
  var dtoc = d.querySelector('.dokument-toc') || d.querySelector('.toc-art') || d.querySelector('.toc-tj');
  if (dtoc && 'IntersectionObserver' in window) {
    var lenker = Array.prototype.slice.call(dtoc.querySelectorAll('a[href^="#"]'));
    var maal = lenker.map(function (a) { return d.getElementById(a.getAttribute('href').slice(1)); });
    // runde 14: punktene før det du leser er merket som lest (data-lest på li), så lista viser veien gjennom kapitlene
    var marker = function (i) { lenker.forEach(function (a, j) {
      if (j === i) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      if (j < i) a.parentNode.setAttribute('data-lest', ''); else a.parentNode.removeAttribute('data-lest'); }); };
    var synligeD = new Map();
    var io = new IntersectionObserver(function (oppf) {
      oppf.forEach(function (o) { synligeD.set(o.target, o.isIntersecting); });
      var i = -1; maal.forEach(function (m, j) { if (m && synligeD.get(m)) { if (i < 0) i = j; } });
      if (i >= 0) marker(i);
      // over første kapittel (tilbake i toppen): ingen markering, så lista ikke viser et kapittel du har forlatt
      else if (maal[0] && maal[0].getBoundingClientRect().top > window.innerHeight * 0.45) marker(-1);
    }, {rootMargin: '-100px 0px -55% 0px'});
    maal.forEach(function (m) { if (m) io.observe(m); });
  }

  // tjenestesidene (runde 13): innholdslista i venstrespalten følger med når man ruller. Er den høyere enn skjermen, står bunnen
  // av den på plass i stedet for toppen (begge ender nås, og lista har aldri egen rulling)
  var tjToc = d.querySelector('.lop-toc .toc');
  if (tjToc) {
    var tjTopp = function () {
      var h = tjToc.getBoundingClientRect().height;
      tjToc.style.setProperty('--toc-topp', Math.min(104, window.innerHeight - h - 16) + 'px');
    };
    window.addEventListener('resize', tjTopp); tjTopp();
  }

  // tall som teller opp når de kommer inn i bildet (om oss: «20» i ringen). Tallet står ferdig i HTML-en og på skjermen uten skript;
  // tellingen går bare når leseren ikke har bedt om mindre bevegelse, og ender alltid på tallet fra HTML-en
  var tellere = d.querySelectorAll('[data-tell]');
  if (tellere.length && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var tellIo = new IntersectionObserver(function (oppf) {
      oppf.forEach(function (o) {
        if (!o.isIntersecting) return;
        tellIo.unobserve(o.target);
        var el = o.target, slutt = el.getAttribute('data-tell'), maal = parseInt(slutt, 10), t0 = null;
        if (!(maal > 0)) return;
        var steg = function (t) {
          if (t0 === null) t0 = t;
          var x = Math.min(1, (t - t0) / 1200), e = 1 - Math.pow(1 - x, 3);
          el.textContent = x < 1 ? String(Math.round(maal * e)) : slutt;
          if (x < 1) window.requestAnimationFrame(steg);
        };
        window.requestAnimationFrame(steg);
      });
    }, {threshold: 0.6});
    tellere.forEach(function (el) { tellIo.observe(el); });
  }

  // dokumentenes innholdsliste: er den høyere enn skjermen, falmer den nederst (ingen linje kuttes midt i), til du har rullet til bunnen
  d.querySelectorAll('.dokument-toc').forEach(function (t) {
    var sjekk = function () { t.classList.toggle('ruller', t.scrollHeight > t.clientHeight + 4 && t.scrollTop + t.clientHeight < t.scrollHeight - 4); };
    t.addEventListener('scroll', sjekk, {passive: true}); window.addEventListener('resize', sjekk); sjekk();
  });

  // referansene på forsiden: teksten klippes etter fem linjer, og «Les mer» åpner resten. Uten skript står hele teksten.
  d.querySelectorAll('.sitat.klipp').forEach(function (s) {
    var b = s.querySelector('.sitat-mer'), p = s.querySelector('blockquote p');
    if (!b || !p) return;
    s.classList.add('kan-klippes');
    var flere = s.querySelectorAll('blockquote p').length > 1;
    if (!(flere || p.scrollHeight > p.clientHeight + 2)) { s.classList.remove('kan-klippes'); return; }
    b.hidden = false;
    b.addEventListener('click', function () {
      s.classList.add('aapen'); b.setAttribute('aria-expanded', 'true'); b.hidden = true;
      var q = s.querySelector('blockquote'); q.setAttribute('tabindex', '-1'); q.focus({preventScroll: true});
    });
  });

  // kontaktskjemaene: sender til samme adresse som WordPress-skjemaene i dag og viser svaret fra serveren
  var vis = function (skjema, t) { var ut = skjema.querySelector('.skjema-svar'); if (t && ut) { ut.textContent = t; ut.hidden = false; } };
  d.querySelectorAll('[data-cf7]').forEach(function (skjema) {
    skjema.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!skjema.reportValidity()) return;
      fetch('/wp-json/contact-form-7/v1/contact-forms/' + skjema.dataset.cf7 + '/feedback', {method: 'POST', body: new FormData(skjema), credentials: 'same-origin'})
        .then(function (r) { return r.json(); }).then(function (j) { vis(skjema, j && j.message); }).catch(function () {});
    });
  });
  d.querySelectorAll('[data-elementor-skjema]').forEach(function (skjema) {
    skjema.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!skjema.reportValidity()) return;
      var data = new FormData(skjema); data.append('action', 'elementor_pro_forms_send_form');
      fetch('/wp-admin/admin-ajax.php', {method: 'POST', body: data, credentials: 'same-origin'})
        .then(function (r) { return r.json(); }).then(function (j) { vis(skjema, j && j.data && j.data.message); }).catch(function () {});
    });
  });
})();
