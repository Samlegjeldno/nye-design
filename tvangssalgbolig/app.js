/* tvangssalgbolig.com: menyen, innholdslista, knappen i toppen og Elementor-skjemaet.
   Søknadsknappene er rene lenker til /velg-soknad/; kopiens eget skript i <head> («start redirect to appfarm») sender dem videre. */
(function () {
  var d = document, w = window;
  // menyen på telefon: lukkes med Escape, med et trykk utenfor og når en lenke velges
  var meny = d.querySelector('.meny');
  if (meny) {
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && meny.open) { meny.open = false; meny.querySelector('summary').focus(); } });
    d.addEventListener('click', function (e) { if (meny.open && !meny.contains(e.target)) meny.open = false; });
    meny.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { meny.open = false; }); });
  }
  // knappen i toppen skjules på telefon mens en annen søknadsknapp er på skjermen (aldri to like knapper samtidig)
  // den klebrige knappen nederst (telefon): vises når ingen annen søknadsknapp er på skjermen og man har rullet forbi første skjerm
  var oppdater = function () {
    if (!klebrig) return;
    var vis = w.scrollY > w.innerHeight * 0.6 && !d.body.classList.contains('knapp-synlig');
    d.body.classList.toggle('klebrig-vis', vis);
  };
  w.addEventListener('scroll', function () { w.requestAnimationFrame(oppdater); }, {passive: true});
  var andre = d.querySelectorAll('main .knapp, main .frm_button_submit');
  var klebrig = d.querySelector('[data-klebrig]');
  if ('IntersectionObserver' in w && andre.length) {
    var synlige = new Set();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) synlige.add(e.target); else synlige.delete(e.target); });
      d.body.classList.toggle('knapp-synlig', synlige.size > 0);
      oppdater();
    }, {threshold: 0});
    andre.forEach(function (k) { io.observe(k); });
  }
  // innholdslista: lukket på telefon og nettbrett, åpen ved siden av teksten på PC; markerer kapittelet man leser
  var toc = d.querySelector('.innhold-d');
  if (toc) {
    var pc = w.matchMedia('(min-width:1024px)');
    var sett = function () { toc.open = pc.matches; };
    sett(); pc.addEventListener && pc.addEventListener('change', sett);
    toc.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { if (!pc.matches) toc.open = false; }); });
    var lenker = {};
    toc.querySelectorAll('a').forEach(function (a) { lenker[decodeURIComponent(a.hash.slice(1))] = a; });
    if ('IntersectionObserver' in w) {
      var io2 = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var a = lenker[e.target.id];
          if (!a) return;
          toc.querySelectorAll('a[aria-current]').forEach(function (x) { x.removeAttribute('aria-current'); });
          a.setAttribute('aria-current', 'true');
        });
      }, {rootMargin: '-20% 0px -70% 0px'});
      Object.keys(lenker).forEach(function (id) { var el = d.getElementById(id); if (el) io2.observe(el); });
    }
  }
  // Elementor-skjemaet på /stoppe-tvangssalg/: sender til samme adresse som WordPress (admin-ajax.php) og viser svaret
  d.querySelectorAll('form[data-elementor-skjema]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.reportValidity()) return;
      var data = new FormData(f); data.append('action', 'elementor_pro_forms_send_form');
      var ut = f.querySelector('.skjema-svar');
      if (!ut) { ut = d.createElement('p'); ut.className = 'skjema-svar'; ut.setAttribute('role', 'status'); f.appendChild(ut); }
      fetch('/wp-admin/admin-ajax.php', {method: 'POST', body: data, credentials: 'same-origin'})
        .then(function (r) { return r.json(); })
        .then(function (j) { ut.textContent = (j && j.data && j.data.message) || ''; })
        .catch(function () {});
    });
  });
})();
