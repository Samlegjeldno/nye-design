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
  var settGruppe = function (b, aapen) { b.setAttribute('aria-expanded', aapen ? 'true' : 'false'); if (!aapen) b.removeAttribute('data-peker'); };
  var lukkGrupper = function (unntak) { grupper.forEach(function (b) { if (b !== unntak) settGruppe(b, false); }); };
  var lukkFinn = function () {};          // settes av søket lenger ned (et nedtrekk og søkepanelet står aldri åpne samtidig)
  if (meny) meny.setAttribute('data-js', '');
  // runde 18 (Bendik 18.12.2026: «navigasjonen er klønete»): på PC åpner nedtrekket også når musepekeren går over punktet, med en kort
  // forsinkelse så det ikke blafrer, og lukkes når pekeren forlater det (ikke mens tastaturfokus står i lista). Et klikk mens det er åpnet
  // av pekeren lukker det ikke: klikket bekrefter. Berøring (pointerType touch/pen) og tastatur virker som før: klikk og Enter.
  var APNE_MS = 140, LUKKE_MS = 280;
  grupper.forEach(function (b) {
    var li = b.parentNode, tApne = 0, tLukke = 0;
    li.addEventListener('pointerenter', function (e) {
      if (!pc.matches || e.pointerType !== 'mouse') return;
      clearTimeout(tLukke);
      if (b.getAttribute('aria-expanded') === 'true') return;
      tApne = setTimeout(function () { lukkGrupper(b); lukkFinn(false); settGruppe(b, true); b.setAttribute('data-peker', ''); }, APNE_MS);
    });
    li.addEventListener('pointerleave', function (e) {
      if (!pc.matches || e.pointerType !== 'mouse') return;
      clearTimeout(tApne);
      tLukke = setTimeout(function () {
        var f = d.activeElement;
        if (f && li.contains(f) && f !== b && f.matches(':focus-visible')) return;
        settGruppe(b, false);
      }, LUKKE_MS);
    });
    b.addEventListener('click', function () {
      clearTimeout(tApne); clearTimeout(tLukke);
      var aapen = b.getAttribute('aria-expanded') === 'true';
      if (aapen && b.hasAttribute('data-peker')) { b.removeAttribute('data-peker'); return; }
      lukkGrupper(b); lukkFinn(false); settGruppe(b, !aapen);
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

  // runde 23: fotografiene i heroen bytter med en rolig krysstoning, 6 s per bilde og 1,5 s overgang (stilarket). Bare når leseren ikke
  // har bedt om redusert bevegelse, og først etter «load», så de andre bildene ikke konkurrerer med det første. Står stille når fanen er
  // skjult, og hopper over et bilde som ikke er lastet ennå. Bildeteksten følger bildet.
  var rot = d.querySelector('.hero-side.med-rotasjon');
  if (rot && window.matchMedia && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('load', function () {
      var alle = Array.prototype.slice.call(rot.querySelectorAll('img.hero-foto'));
      var smal = window.matchMedia('(max-width:1023px)');
      // runde 23b: bildene som er for mørke til telefonbåndet (.mork-mobil), er ikke med i rotasjonen der
      var bilder = alle.filter(function (b) { return !(smal.matches ? b.classList.contains('mork-mobil') : b.classList.contains('mork-pc')); });
      if (bilder.length < 2) return;
      var tekster = Array.prototype.slice.call(rot.querySelectorAll('.hero-bildetekst[data-i]'));
      var i = 0;
      bilder[0].classList.add('aktiv');
      rot.classList.add('rot-klar');
      var vis = function (n) {
        bilder[i].classList.remove('aktiv'); i = n; bilder[i].classList.add('aktiv');
        var di = bilder[i].getAttribute('data-i') || '0';
        tekster.forEach(function (t) { t.classList.toggle('vis', t.getAttribute('data-i') === di); });
      };
      setInterval(function () {
        if (d.hidden) return;
        for (var k = 1; k < bilder.length; k++) {
          var n = (i + k) % bilder.length;
          if (bilder[n].complete && bilder[n].naturalWidth) { vis(n); return; }
        }
      }, 6000);
    });
  }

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

  // runde 18: søket (Bendik 18.12.2026: «kanskje legge til noe søk eller filtre når man skal finne sin vei»). Ett felt som svarer mens man
  // skriver, fra tjenestene og fagartiklene. Indeksen er /sok.json (bygget lager den), og søket går her i nettleseren, uten noen tjeneste
  // utenfra. Det tåler æ, ø og å (også skrevet som ae, o og a) og enkle bøyninger («inkasso» treffer «inkassokrav», «betalingsanmerkninger»
  // treffer «betalingsanmerkning»). Tastatur: pil ned fra feltet går til svarene, pil opp og ned mellom dem, Enter åpner (i feltet: det
  // første svaret), Escape lukker. Antallet treff leses opp (aria-live). Tomt felt i toppen på PC: de ni tjenestene som snarveier.
  var finnAapne = d.querySelector('[data-finn-aapne]'), toppEl = d.querySelector('.topp');
  var indeks = null, henter = null;
  var STOPP = ' og i er en et ei av pa til for med som hva hvordan hvor jeg du det den de a kan har om meg min mitt mine seg ';
  var fold = function (t) {
    return (t || '').toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/å/g, 'a').replace(/aa/g, 'a')
      .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  };
  var stamme = function (t) {
    if (t.length < 6) return t;
    var hale = ['ene', 'ane', 'ers', 'ets', 'en', 'et', 'er', 'a', 'e', 's'];
    for (var i = 0; i < hale.length; i++) {
      var h = hale[i];
      if (t.slice(-h.length) === h && t.length - h.length >= 4) return t.slice(0, -h.length);
    }
    return t;
  };
  var hent = function () {
    if (indeks) return Promise.resolve(indeks);
    if (!henter) henter = fetch('/sok.json', {credentials: 'same-origin'}).then(function (r) { return r.json(); }).then(function (j) {
      indeks = j.map(function (x) { return {t: x[0], u: x[1], k: x[2], ft: ' ' + fold(x[0]), fx: ' ' + fold(x[0] + ' ' + x[3] + ' ' + x[1].replace(/[\/-]/g, ' '))}; });
      return indeks;
    }).catch(function () { henter = null; return []; });
    return henter;
  };
  var sok = function (q) {
    var ord = fold(q).split(' ').filter(Boolean);
    var vik = ord.filter(function (w) { return STOPP.indexOf(' ' + w + ' ') < 0; });
    if (vik.length) ord = vik;
    ord = ord.map(stamme);
    if (!ord.length || !indeks) return [];
    var ut = [];
    indeks.forEach(function (x) {
      var poeng = 0;
      for (var i = 0; i < ord.length; i++) {
        var w = ord[i], p = 0;
        if (x.ft.indexOf(' ' + w) >= 0) p = 12; else if (x.ft.indexOf(w) >= 0) p = 8;
        else if (x.fx.indexOf(' ' + w) >= 0) p = 4; else if (x.fx.indexOf(w) >= 0) p = 2;
        if (!p) return;
        poeng += p;
      }
      ut.push([poeng + (x.k === 0 ? 1.5 : 0), x]);
    });
    ut.sort(function (a, b) { return b[0] - a[0] || a[1].t.length - b[1].t.length; });
    return ut.slice(0, 8).map(function (y) { return y[1]; });
  };
  var DOK = '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.5 3.5h8L18 7v13.5H6.5z"/><path d="M14.5 3.5V7H18M9.5 11h5.5M9.5 14.5h5.5M9.5 18h3"/></svg>';
  var rad = function (x) {
    var li = d.createElement('li'), a = d.createElement('a');
    a.className = 'finn-lenke'; a.href = x.u;
    var tg = x.k === 0 && d.querySelector('#meny-tjenester a[href="' + x.u + '"] .mg-skive');
    if (tg) a.appendChild(tg.cloneNode(true));
    else { var m = d.createElement('span'); m.className = 'finn-merke'; m.setAttribute('aria-hidden', 'true'); m.innerHTML = DOK; a.appendChild(m); }
    var tx = d.createElement('span'); tx.className = 'finn-tekst';
    var t = d.createElement('span'); t.className = 'finn-tittel'; t.textContent = x.t;
    var k = d.createElement('span'); k.className = 'finn-type'; k.textContent = x.k === 0 ? 'Tjeneste' : 'Fagartikkel';
    tx.appendChild(t); tx.appendChild(k); a.appendChild(tx); li.appendChild(a);
    return li;
  };
  var tjenester = function () {
    return Array.prototype.map.call(d.querySelectorAll('#meny-tjenester a'), function (a) {
      return {t: a.querySelector('.mg-tekst').textContent, u: a.getAttribute('href'), k: 0};
    });
  };
  d.querySelectorAll('[data-finn]').forEach(function (boks) {
    var sted = boks.getAttribute('data-finn'), felt = boks.querySelector('.finn-felt'), liste = boks.querySelector('[data-finn-svar]');
    var ant = boks.querySelector('[data-finn-antall]'), skjema = boks.querySelector('form');
    boks.hidden = false;
    var vis = function () {
      var q = felt.value.trim();
      liste.innerHTML = ''; liste.classList.remove('finn-tom');
      if (!q) {
        if (sted === 'topp') { tjenester().forEach(function (x) { liste.appendChild(rad(x)); }); liste.classList.add('finn-tom'); }
        ant.textContent = '';
        return;
      }
      hent().then(function () {
        if (felt.value.trim() !== q) return;
        var svar = sok(q);
        liste.innerHTML = '';
        if (!svar.length) { var li = d.createElement('li'); li.className = 'finn-ingen'; li.textContent = 'Ingen treff'; liste.appendChild(li); }
        svar.forEach(function (x) { liste.appendChild(rad(x)); });
        ant.textContent = svar.length ? svar.length + ' treff' : 'Ingen treff';
      });
    };
    felt.addEventListener('input', vis);
    felt.addEventListener('focus', function () { hent(); if (sted === 'topp' && !felt.value.trim() && !liste.children.length) vis(); });
    skjema.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = liste.querySelector('.finn-lenke');
      if (felt.value.trim() && f) window.location.href = f.href;
    });
    var lenker = function () { return Array.prototype.slice.call(liste.querySelectorAll('.finn-lenke')); };
    var lukk = function () {
      if (sted === 'topp' && pc.matches) { lukkFinn(true); return; }
      if (sted === 'forside') { felt.value = ''; vis(); felt.focus(); return; }
      felt.focus();
    };
    felt.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { var l = lenker(); if (l.length) { e.preventDefault(); l[0].focus(); } }
      else if (e.key === 'Escape') {
        if (sted === 'topp' && !pc.matches) return;          // i menyen på telefon lukker Escape hele menyen (lenger ned)
        if (felt.value && sted !== 'topp') { e.preventDefault(); felt.value = ''; vis(); return; }
        e.preventDefault(); e.stopPropagation(); lukk();
      }
    });
    liste.addEventListener('keydown', function (e) {
      var l = lenker(), i = l.indexOf(d.activeElement);
      if (i < 0) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); if (i < l.length - 1) l[i + 1].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (i > 0) l[i - 1].focus(); else felt.focus(); }
      else if (e.key === 'Home') { e.preventDefault(); l[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); l[l.length - 1].focus(); }
      else if (e.key === 'Escape') {
        if (sted === 'topp' && !pc.matches) return;
        e.preventDefault(); e.stopPropagation();
        if (sted === 'forside') { felt.value = ''; vis(); felt.focus(); } else lukk();
      }
    });
    if (sted === 'forside') {
      // svarene ligger over snarveiene: de lukkes når fokus og pekeren er et annet sted
      d.addEventListener('click', function (e) { if (!boks.contains(e.target) && felt.value) { liste.innerHTML = ''; ant.textContent = ''; } });
      felt.addEventListener('focus', function () { if (felt.value.trim() && !liste.children.length) vis(); });
    }
  });
  // forstørrelsesglasset i toppen (PC): åpner panelet under toppen og setter fokus i feltet; klikk utenfor, Escape og fokus ut lukker
  var finnTopp = d.querySelector('[data-finn="topp"]');
  if (finnAapne && finnTopp && toppEl) {
    finnTopp.id = 'finn-panel';
    finnAapne.setAttribute('role', 'button'); finnAapne.setAttribute('aria-expanded', 'false'); finnAapne.setAttribute('aria-controls', 'finn-panel');
    var feltT = finnTopp.querySelector('.finn-felt');
    lukkFinn = function (fokus) {
      if (!toppEl.classList.contains('finn-aapen')) return;
      toppEl.classList.remove('finn-aapen'); finnAapne.setAttribute('aria-expanded', 'false');
      if (fokus) finnAapne.focus();
    };
    var aapneFinn = function () {
      lukkGrupper(null); toppEl.classList.add('finn-aapen'); finnAapne.setAttribute('aria-expanded', 'true');
      hent(); feltT.focus(); if (!feltT.value.trim()) feltT.dispatchEvent(new Event('input'));
    };
    finnAapne.addEventListener('click', function (e) {
      if (!pc.matches) return;
      e.preventDefault();
      if (toppEl.classList.contains('finn-aapen')) lukkFinn(true); else aapneFinn();
    });
    finnAapne.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); finnAapne.click(); } });
    d.addEventListener('click', function (e) {
      if (pc.matches && !finnTopp.contains(e.target) && !finnAapne.contains(e.target)) lukkFinn(false);
    });
    finnTopp.addEventListener('focusout', function (e) {
      if (pc.matches && e.relatedTarget && !finnTopp.contains(e.relatedTarget) && e.relatedTarget !== finnAapne) lukkFinn(false);
    });
  }

  // runde 18: filteret på /blogg/ etter tema (WordPress-kategoriene). Uten skript står knappene skjult og alle artiklene vises.
  var tf = d.querySelector('[data-tema-filter]');
  if (tf) {
    tf.hidden = false;
    var tKnapper = Array.prototype.slice.call(tf.querySelectorAll('.tema-knapp'));
    var tPoster = Array.prototype.slice.call(d.querySelectorAll('.poster-liste .post'));
    var tAnt = tf.querySelector('[data-tema-antall]'), tUtvalgt = d.querySelector('.poster-liste .post.utvalgt');
    tKnapper.forEach(function (k) {
      k.addEventListener('click', function () {
        var t = k.getAttribute('data-tema'), n = 0;
        tKnapper.forEach(function (x) { x.setAttribute('aria-pressed', x === k ? 'true' : 'false'); });
        tPoster.forEach(function (p) {
          var vis = !t || (' ' + p.getAttribute('data-tema') + ' ').indexOf(' ' + t + ' ') >= 0;
          p.hidden = !vis; if (vis) n++;
        });
        if (tUtvalgt) tUtvalgt.classList.toggle('utvalgt', !t);          // den store hovedsaken bare når alle står
        tAnt.textContent = n + ' treff';
      });
    });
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
