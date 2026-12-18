/* restskatt.no: meny, den faste søknadsknappen på mobil og restskatt-kalkulatoren.
   Søknaden sendes av Formidables egne skript (jQuery + frm.min.js) og Pages Function i functions/, ikke her.
   Sporingen ligger ordrett i sidens HTML, ikke her. Kalkulatorens standardsvar står i HTML-en; skriptet regner bare på nytt
   når beløpet endres, med satsene i data-attributtene (kalk.py er fasit). */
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
    // menyen står før knappen i HTML-en: Tab fra knappen i åpen meny går til første lenke, Shift+Tab fra første lenke tilbake til knappen
    knapp.addEventListener('keydown', function (e) {
      if (e.key === 'Tab' && !e.shiftKey && knapp.getAttribute('aria-expanded') === 'true') { var f = meny.querySelector('a'); if (f) { e.preventDefault(); f.focus(); } }
    });
    meny.addEventListener('keydown', function (e) {
      if (e.key === 'Tab' && e.shiftKey && knapp.getAttribute('aria-expanded') === 'true' && e.target === meny.querySelector('a')) { e.preventDefault(); knapp.focus(); }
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

  // restskatt-kalkulatoren: samme regnestykke som kalk.py (rentetillegget av faktiske dager, avrundet til hele kroner før
  // forsinkelsesrenten regnes av kravet med rentetillegget; lånet som annuitet med nominell rente per måned)
  var hel = function (x) { return Math.floor(x + 0.5 + 1e-9); };
  var kr = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' kr'; };
  d.querySelectorAll('[data-kalk]').forEach(function (k) {
    var tall = function (a) { return parseFloat(k.getAttribute(a)); };
    var rt = tall('data-rt'), dager = tall('data-dager'), fr = tall('data-fr'), sent = tall('data-sent');
    var nom = tall('data-nom'), gebyr = tall('data-gebyr'), lanfra = tall('data-lanfra');
    var inn = k.querySelector('.kalk-inn'), tom = k.querySelector('.kalk-tom'), scen = k.querySelector('.scen'), lan = k.querySelector('.kalk-lan');
    var skyv = k.querySelector('.kalk-skyv');
    // glideren og feltet viser det samme beløpet (et beløp over gliderens tak står i feltet, glideren i enden)
    var tilSkyv = function (b) { if (skyv) skyv.value = Math.min(b, +skyv.max); };
    var ut = function (n, v) { var e = k.querySelector('[data-k="' + n + '"]'); if (e) e.textContent = v; };
    var regn = function () {
      var siffer = inn.value.replace(/[^\d]/g, '').slice(0, 9), b = siffer ? parseInt(siffer, 10) : 0;
      tilSkyv(b);
      if (!b) { tom.hidden = false; scen.hidden = true; lan.hidden = true; return; }
      tom.hidden = true; scen.hidden = false;
      var r = hel(b * rt * dager / 365), f = hel((b + r) * fr * sent / 365);
      ut('s1', kr(b)); ut('rt', kr(r)); ut('s2', kr(b + r)); ut('rt2', kr(r)); ut('s3', kr(b + r + f)); ut('r3', kr(r + f));
      lan.hidden = b < lanfra;
      if (b >= lanfra) {
        var m = nom / 12, p = b + gebyr;
        [1, 3, 5].forEach(function (a) { ut('l' + a, kr(hel(p * m / (1 - Math.pow(1 + m, -12 * a))))); });
      }
    };
    inn.addEventListener('input', function () {
      var pos = inn.value.length - inn.selectionStart;
      var siffer = inn.value.replace(/[^\d]/g, '').slice(0, 9);
      inn.value = siffer ? String(parseInt(siffer, 10)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : '';
      try { var ny = Math.max(0, inn.value.length - pos); inn.setSelectionRange(ny, ny); } catch (e) {}
      regn();
    });
    inn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); regn(); } });
    if (skyv) {
      skyv.addEventListener('input', function () {
        var b = parseInt(skyv.value, 10) || 0;
        inn.value = b ? String(b).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : '';
        regn();
      });
    }
  });
  // sitatene: utdraget er klippet til samme antall linjer. Runde 7: står sitatene side om side (eller over hverandre i samme liste),
  // klippes alle til én linje færre enn det korteste (høyst fem), så «Les mer» står på alle eller ingen; etter et klikk står
  // «Vis mindre», som lukker sitatet igjen. Et sitat alene klippes på fem linjer, med «Les mer» bare om teksten er klippet.
  var grupper = [];
  d.querySelectorAll('.sitater').forEach(function (g) { grupper.push(Array.prototype.slice.call(g.querySelectorAll('.sitat'))); });
  d.querySelectorAll('.sitat').forEach(function (s) { if (!s.closest('.sitater')) grupper.push([s]); });
  var klipp = function () {
    // runde 10: et sitat med utdraget kuttet ved setningsslutt (maler.kuttet) klippes ikke på linjer; resten vises med «Les mer»
    d.querySelectorAll('.sitat-kuttet').forEach(function (s) {
      var mer = s.querySelector('.sitat-mer'), t = s.querySelector('blockquote p');
      if (!mer || !t) return;
      s.classList.add('klar');
      t.style.setProperty('--linjer', 99);
      mer.hidden = !s.querySelector('.sitat-rest');
    });
    grupper.forEach(function (g) {
      g = g.filter(function (s) { return !s.classList.contains('sitat-kuttet'); });
      var linjer = g.map(function (s) {
        var t = s.querySelector('blockquote p');
        if (!t) return 0;
        s.classList.add('maal');
        var n = Math.round(t.scrollHeight / parseFloat(getComputedStyle(t).lineHeight));
        s.classList.remove('maal');
        return n;
      });
      var n = g.length > 1 ? Math.min(5, Math.min.apply(null, linjer) - 1) : 5;
      if (n < 2) n = 99;
      g.forEach(function (s, i) {
        var t = s.querySelector('blockquote p'), mer = s.querySelector('.sitat-mer');
        if (!t || !mer) return;
        t.style.setProperty('--linjer', n);
        mer.hidden = !(linjer[i] > n);
      });
    });
  };
  grupper.forEach(function (g) {
    g.forEach(function (s) {
      var mer = s.querySelector('.sitat-mer');
      if (!mer) return;
      mer.addEventListener('click', function () {
        var aapen = s.classList.toggle('aapen');
        mer.setAttribute('aria-expanded', aapen ? 'true' : 'false');
        mer.querySelector('.sm-mer').hidden = aapen;
        mer.querySelector('.sm-mindre').hidden = !aapen;
      });
    });
  });
  klipp();
  var bredde = window.innerWidth;
  window.addEventListener('resize', function () {
    if (window.innerWidth === bredde) return;
    bredde = window.innerWidth;
    klipp();
  });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(klipp);

  // innholdslista ved siden av dokumentet (personvern og vilkår): markøren følger kapittelet man leser
  var toc = d.querySelector('.dokument-toc');
  if (toc && 'IntersectionObserver' in window) {
    var lenker = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
    var maal = lenker.map(function (a) { return d.getElementById(a.getAttribute('href').slice(1)); });
    var synligeK = new Map();
    var merk = function () {
      var best = null;
      maal.forEach(function (m, i) { if (m && synligeK.get(m) && best === null) best = i; });
      if (best === null) return;
      lenker.forEach(function (a, i) { if (i === best) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    var o2 = new IntersectionObserver(function (oppf) {
      oppf.forEach(function (o) { synligeK.set(o.target, o.isIntersecting); });
      merk();
    }, {rootMargin: '-120px 0px -55% 0px'});
    maal.forEach(function (m) { if (m) o2.observe(m); });
  }
})();

// forsiden (kritikk 4): innholdslista står i et nedtrekk som er åpent i HTML-en, så lenkene alltid er der; på telefon lukkes det
document.querySelectorAll('.toc-nedtrekk details[open]').forEach(d => { if (matchMedia('(max-width: 759px)').matches) d.open = false; });
