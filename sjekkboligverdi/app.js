/* sjekkboligverdi.no: meny, klebrig Vipps-knapp, skygge under toppen og kontaktskjemaet.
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
