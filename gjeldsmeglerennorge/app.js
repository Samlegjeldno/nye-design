/* gjeldsmeglerennorge.no: meny, kampanjestripa, skygge under toppen, den faste søknadsknappen på mobil, vinnervideoen og
   kontaktskjemaene. Søknadsknappene er rene lenker til /velg-soknad/; kopiens eget skript i <head> («start redirect to appfarm»)
   sender trykket videre til Appfarm, ikke dette skriptet. Sporingen ligger ordrett i sidens HTML, ikke her. */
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
