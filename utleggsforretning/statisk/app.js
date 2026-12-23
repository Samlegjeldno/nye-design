/* utleggsforretning.no: meny, kapittelfaner som viser hvor man er, kalkulatoren for utleggstrekk og innsendingen av skjemaet.
   Satsene leses fra data-satser på .kalk (én konstant i generatoren). Uten skript står sidens eget eksempel i HTML-en. */
(function () {
  var mm = document.querySelector('.mobilmeny');
  if (mm) {
    mm.addEventListener('click', function (e) { if (e.target.closest('a')) mm.removeAttribute('open'); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mm.open) { mm.removeAttribute('open'); mm.querySelector('summary').focus(); }
    });
  }
  /* Skjemaet: Formidable-markupen står ordrett. Innsendingen gjør det frm.min.js gjorde i WordPress: sjekker de påkrevde
     feltene (feilteksten står i data-reqmsg), poster til /wp-admin/admin-ajax.php med action=frm_entries_create, og følger
     svaret (redirect eller en melding). functions/_middleware.js svarer på samme måte som i kopien. */
  var skjema = document.getElementById('form_testlfdzen774c734c84');
  if (skjema) skjema.addEventListener('submit', function (e) {
    e.preventDefault();
    [].forEach.call(skjema.querySelectorAll('.frm_error'), function (x) { x.remove(); });
    var forste = null;
    [].forEach.call(skjema.querySelectorAll('.frm_form_field'), function (felt) {
      var inn = felt.querySelectorAll('[aria-required="true"]');
      if (!inn.length) return;
      var ok = [].some.call(inn, function (i) { return (i.type === 'radio' || i.type === 'checkbox') ? i.checked : i.value.trim() !== ''; });
      [].forEach.call(inn, function (i) { i.setAttribute('aria-invalid', ok ? 'false' : 'true'); });
      if (!ok) {
        var m = document.createElement('div'); m.className = 'frm_error'; m.setAttribute('role', 'alert');
        m.textContent = inn[0].getAttribute('data-reqmsg') || ''; felt.appendChild(m);
        if (!forste) forste = inn[0];
      }
    });
    if (forste) { forste.focus(); return; }
    var knapp = skjema.querySelector('.frm_button_submit'); knapp.disabled = true;
    var data = new FormData(skjema); data.append('action', 'frm_entries_create');
    fetch('/wp-admin/admin-ajax.php', { method: 'POST', body: data, credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (svar) {
        if (svar && svar.redirect) { window.location.href = svar.redirect; return; }
        var boks = document.getElementById('frm_form_2_container');
        if (svar && svar.content && boks) { boks.innerHTML = svar.content; } else { knapp.disabled = false; }
      })
      .catch(function () { knapp.disabled = false; });
  });

  /* kapittelfanene */
  var faner = [].slice.call(document.querySelectorAll('.faner a'));
  var navn = document.querySelector('.fane-navn');
  var kap = faner.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var tikk = false;
  function oppdater() {
    tikk = false;
    var grense = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topp-h')) || 76) + 120, aktiv = 0;
    kap.forEach(function (el, i) { if (el && el.getBoundingClientRect().top - grense <= 0) aktiv = i; });
    faner.forEach(function (a, i) {
      a.classList.toggle('aktiv', i === aktiv);
      if (i === aktiv) { a.setAttribute('aria-current', 'location'); } else { a.removeAttribute('aria-current'); }
    });
    if (navn && faner[aktiv]) navn.textContent = faner[aktiv].getAttribute('data-navn');
  }
  if (faner.length) {
    window.addEventListener('scroll', function () { if (!tikk) { tikk = true; requestAnimationFrame(oppdater); } }, { passive: true });
    oppdater();
  }

  /* kalkulatoren */
  var k = document.querySelector('.kalk');
  if (!k) return;
  var satser = JSON.parse(k.getAttribute('data-satser'));
  var fmt = function (n) { return Math.round(n).toLocaleString('nb-NO').replace(/\s/g, ' '); };
  var par = [['k-lonn', 'k-lonn-r'], ['k-bolig', 'k-bolig-r']];
  var ut = {};
  ['lonn', 'liv', 'bolig', 'trekk'].forEach(function (n) { ut[n] = k.querySelector('[data-k="' + n + '"]'); });
  var bar = { liv: k.querySelector('.l-liv'), hus: k.querySelector('.l-hus'), trekk: k.querySelector('.l-trekk') };
  function fyll(r) { var p = (r.value - r.min) / (r.max - r.min) * 100; r.style.setProperty('--fyll', p + '%'); }
  function regn() {
    var tall = function (id) { return +String(document.getElementById(id).value).replace(/\D/g, '') || 0; };
    var lonn = tall('k-lonn');
    var bolig = tall('k-bolig');
    var hvem = k.querySelector('input[name="k-hvem"]:checked').value;
    var liv = satser[hvem];
    var trekk = Math.max(0, lonn - liv - bolig);
    ut.lonn.textContent = fmt(lonn); ut.liv.textContent = fmt(liv); ut.bolig.textContent = fmt(bolig); ut.trekk.textContent = fmt(trekk);
    var dekket = Math.min(liv, lonn), husDekket = Math.min(bolig, Math.max(0, lonn - liv));
    bar.liv.style.flexGrow = dekket; bar.hus.style.flexGrow = husDekket; bar.trekk.style.flexGrow = trekk;
  }
  par.forEach(function (p) {
    var tall = document.getElementById(p[0]), glid = document.getElementById(p[1]);
    glid.addEventListener('input', function () { tall.value = fmt(+glid.value); fyll(glid); regn(); });
    tall.addEventListener('input', function () { glid.value = String(tall.value).replace(/\D/g, '') || 0; fyll(glid); regn(); });
    tall.addEventListener('blur', function () { tall.value = fmt(+String(tall.value).replace(/\D/g, '') || 0); });
    fyll(glid);
  });
  k.querySelectorAll('input[name="k-hvem"]').forEach(function (r) { r.addEventListener('change', regn); });
  regn();
})();
