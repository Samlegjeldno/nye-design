/* restskatt.no: meny, den faste søknadsknappen på mobil og restskatt-kalkulatoren.
   Søknaden sendes av Formidables egne skript (jQuery + frm.min.js) og Pages Function i functions/, ikke her.
   Sporingen ligger ordrett i sidens HTML, ikke her. Kalkulatorens standardsvar står i HTML-en; skriptet regner bare på nytt
   når beløpet endres, med satsene i data-attributtene (kalk.py er fasit). */
(function () {
  'use strict';
  var d = document;
  d.documentElement.classList.add('js');

  // innholdsknappen (runde 16b): folder ut lista; Escape lukker og gir fokuset tilbake til knappen. På store skjermer følger en liten
  // knapp med i venstremargen (laget her, ikke i HTML-en) med nummeret på kapitlet du leser; den åpner den samme lista i et panel.
  Array.prototype.forEach.call(d.querySelectorAll('.toc-knapp'), function (nav) {
    var b = nav.querySelector('.tk-knapp'), liste = nav.querySelector('.tk-liste');
    if (!b || !liste) return;
    var sett = function (aapen) { b.setAttribute('aria-expanded', aapen ? 'true' : 'false'); nav.classList.toggle('apen', aapen); };
    b.addEventListener('click', function () { sett(b.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('apen')) { sett(false); b.focus(); } });
    var lenker = Array.prototype.slice.call(liste.querySelectorAll('a[href^="#"]'));
    var maal = lenker.map(function (a) { return d.getElementById(a.getAttribute('href').slice(1)); });
    if (!lenker.length || !('IntersectionObserver' in window)) return;
    var flyt = d.createElement('div'); flyt.className = 'tk-flyt';
    var fk = d.createElement('button'); fk.type = 'button'; fk.className = 'tk-flyt-knapp'; fk.setAttribute('aria-expanded', 'false');
    fk.setAttribute('aria-label', b.textContent.replace(/\d+/g, '').trim());
    fk.innerHTML = '<span class="toc-merke" aria-hidden="true">' + b.querySelector('.toc-merke').innerHTML + '</span><span class="tk-nr" aria-hidden="true"></span>';
    var pop = d.createElement('div'); pop.className = 'tk-pop'; pop.hidden = true;
    var kopi = liste.cloneNode(true); kopi.removeAttribute('id'); pop.appendChild(kopi);
    flyt.appendChild(fk); flyt.appendChild(pop); d.body.appendChild(flyt);
    var aapne = function (ja) { pop.hidden = !ja; fk.setAttribute('aria-expanded', ja ? 'true' : 'false'); if (ja) { var f = pop.querySelector('a'); if (f) f.focus(); } };
    fk.addEventListener('click', function () { aapne(pop.hidden); });
    flyt.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { aapne(false); fk.focus(); } });
    d.addEventListener('click', function (e) { if (!pop.hidden && !flyt.contains(e.target)) aapne(false); });
    kopi.addEventListener('click', function (e) { if (e.target.closest('a')) aapne(false); });
    var nr = fk.querySelector('.tk-nr'), n = lenker.length, naa = 0;
    var vis = function () { nr.textContent = String(naa + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
      Array.prototype.forEach.call(kopi.querySelectorAll('a'), function (a, i) { if (i === naa) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var i = maal.indexOf(e.target); if (i >= 0) { naa = i; vis(); } } });
    }, {rootMargin: '-20% 0px -70% 0px'});
    maal.forEach(function (m) { if (m) io.observe(m); });
    var synlig = new IntersectionObserver(function (es) { es.forEach(function (e) {
      var forbi = !e.isIntersecting && e.boundingClientRect.top < 0; flyt.classList.toggle('vis', forbi); if (!forbi) aapne(false); }); });
    synlig.observe(nav); vis();
  });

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

  // toppen (runde 11): gjennomsiktig over heroen, så engbildet går helt opp; en lys flate først når heroen er rullet forbi
  var hero = d.querySelector('.hero');
  if (hero && 'IntersectionObserver' in window) {
    d.body.classList.add('topp-styrt');
    var toppH = function () { var t = d.querySelector('.topp'); return t ? t.offsetHeight : 64; };
    new IntersectionObserver(function (oo) { oo.forEach(function (o) { d.body.classList.toggle('topp-flate', !o.isIntersecting); }); },
      {rootMargin: '-' + (toppH() + 1) + 'px 0px 0px 0px'}).observe(hero);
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
    grupper.forEach(function (g) {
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

// ── kritikk 5 og Bendik 18.12.2026 («få inn interaktivitet»). Alt innholdet står i HTML-en og virker uten JavaScript; dette legger bare
// til liv. Ingenting her sender søknadsskjemaet (alle knappene er type="button").
(function () {
  var d = document, rolig = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // kontonummeret i tilleggsforskuddet: kopier-knappen vises bare der utklippstavla finnes
  d.querySelectorAll('.kopier[data-kopier]').forEach(function (b) {
    if (!navigator.clipboard || !window.isSecureContext) return;
    b.hidden = false;
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(b.getAttribute('data-kopier')).then(function () {
        b.classList.add('kopiert');
        setTimeout(function () { b.classList.remove('kopiert'); }, 1600);
      });
    });
  });

  // tallene teller opp når de kommer inn i bildet (pynt, aria-hidden); sluttverdien er tallet i HTML-en
  var tall = d.querySelectorAll('.tallkort .tr-tall, .tallbokser .tr-tall, .regne .tell');
  // runde 15: ingen telling ved redusert bevegelse eller i automatiserte nettlesere (skjermbilder, målinger): sluttverdien står fra start
  if (!rolig && !navigator.webdriver && tall.length && 'IntersectionObserver' in window) {
    var tell = function (el) {
      var mal = el.textContent, m = mal.match(/\d[\d\s ]*(?:,\d+)?/);
      if (!m) return;
      var raa = m[0], des = (raa.split(',')[1] || '').length, verdi = parseFloat(raa.replace(/[\s ]/g, '').replace(',', '.'));
      var mellom = /[\s ]/.test(raa.split(',')[0]) ? ' ' : '';
      var fmt = function (v) {
        var s = v.toFixed(des).split('.'), h = s[0];
        if (mellom) h = h.replace(/\B(?=(\d{3})+(?!\d))/g, mellom);
        return mal.slice(0, m.index) + h + (des ? ',' + s[1] : '') + mal.slice(m.index + raa.length);
      };
      var t0 = null, varighet = 900;
      var steg = function (t) {
        if (t0 === null) t0 = t;
        var x = Math.min(1, (t - t0) / varighet), e = 1 - Math.pow(1 - x, 3);
        el.textContent = x < 1 ? fmt(verdi * e) : mal;
        if (x < 1) requestAnimationFrame(steg);
      };
      requestAnimationFrame(steg);
    };
    var io = new IntersectionObserver(function (ee) {
      ee.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); tell(e.target); } });
    }, {threshold: 0.6});
    tall.forEach(function (el) { io.observe(el); });
  }

  // betalingsfristene (runde 11): to segmentvelgere (beløpet og når skatteoppgjøret kom) og ett svar med fristen(e) i stort på en lime
  // flate. Den vanligste kombinasjonen er valgt fra start (første verdi i hver spalte: 1 000 kr eller mer, i juni eller tidligere).
  // Alt er tabellens egne ord (hodet og cellene), så det kommer ingen nye ord; tabellen står under som oversikt, med valgt rad
  // uthevet. Uten JavaScript står tabellen som før.
  d.querySelectorAll('.fristvelger-her').forEach(function (rot) {
    var tab = rot.querySelector('table');
    if (!tab) return;
    var hode = Array.prototype.map.call(tab.querySelectorAll('thead th'), function (x) { return x.textContent.trim(); });
    var rader = Array.prototype.slice.call(tab.querySelectorAll('tbody tr'));
    var celle = function (r, i) { var c = r.children[i]; return c ? c.textContent.replace(/\s+/g, ' ').trim() : ''; };
    if (hode.length < 3 || rader.length < 2) return;
    var verdier = [[], []];
    [0, 1].forEach(function (i) { rader.forEach(function (r) { var v = celle(r, i); if (v && verdier[i].indexOf(v) < 0) verdier[i].push(v); }); });
    if (verdier[0].length !== 2 || verdier[1].length !== 2) return;
    var valgt = [verdier[0][0], verdier[1][0]], boks = d.createElement('div'), knapper = [[], []];
    boks.className = 'fristvelger';
    var svar = d.createElement('div'); svar.className = 'fv-svar'; svar.setAttribute('aria-live', 'polite');
    var vis = function () {
      knapper.forEach(function (kk, i) { kk.forEach(function (b) { b.setAttribute('aria-pressed', b.textContent === valgt[i] ? 'true' : 'false'); }); });
      var rad = null;
      rader.forEach(function (r) {
        var treff = celle(r, 0) === valgt[0] && celle(r, 1) === valgt[1];
        r.classList.toggle('fv-treff', treff); r.classList.toggle('fv-ute', !treff);
        if (treff) rad = r;
      });
      svar.textContent = '';
      if (!rad) return;
      // fristcella: én linje per termin («1. termin 20. august 2026»); terminen står som etikett over datoen
      var c = rad.children[2], linjer = [], bit = '';
      Array.prototype.forEach.call((c.querySelector('.celle') || c).childNodes, function (n) {
        if (n.nodeName === 'BR') { linjer.push(bit); bit = ''; } else bit += n.textContent;
      });
      linjer.push(bit);
      linjer = linjer.map(function (x) { return x.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
      svar.classList.toggle('fv-to', linjer.length > 1);
      linjer.forEach(function (x) {
        var m = x.match(/^(\d+\. termin)\s+(.+)$/), l = d.createElement('p'); l.className = 'fv-frist';
        if (m) { var e = d.createElement('span'); e.className = 'fv-termin'; e.textContent = m[1]; l.appendChild(e); l.appendChild(d.createTextNode(' ')); }
        var t = d.createElement('span'); t.className = 'fv-dato'; t.textContent = m ? m[2] : x; l.appendChild(t);
        svar.appendChild(l);
      });
    };
    [0, 1].forEach(function (i) {
      var g = d.createElement('div'); g.className = 'fv-gruppe'; g.setAttribute('role', 'group');
      var navn = d.createElement('span'); navn.className = 'fv-navn'; navn.id = 'fv-' + i; navn.textContent = hode[i];
      g.setAttribute('aria-labelledby', navn.id);
      var valg = d.createElement('div'); valg.className = 'fv-valg';
      verdier[i].forEach(function (v) {
        var b = d.createElement('button'); b.type = 'button'; b.textContent = v;
        b.addEventListener('click', function () { valgt[i] = v; vis(); });
        knapper[i].push(b); valg.appendChild(b);
      });
      g.appendChild(navn); g.appendChild(valg); boks.appendChild(g);
    });
    // runde 16 (Bendik 22.12.2026): tabellens merknad om beløp under 100 kroner hører til beløpsvalget; den flyttes rett under
    // knappene for «Beløp» (samme element, samme ord). Uten JavaScript står den under tabellen som før.
    var note = rot.querySelector('.tabell-note');
    if (note) { note.classList.add('fv-merk'); boks.insertBefore(note, boks.children[1] || null); }
    boks.appendChild(svar);
    tab.closest('.tabell').parentNode.insertBefore(boks, tab.closest('.tabell'));
    rot.classList.add('fv-aktiv');
    vis();
  });
})();
