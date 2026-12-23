/* personligkonkurs.com: menyen på smal skjerm, skygge under toppen når man har rullet, og ruta (hvor du er i guiden).
   Ingen tekst starter skjult, og alt virker uten skriptet: ruta i toppen er et vanlig <details> med lenker. */
(function () {
  var topp = document.querySelector(".topp");
  var knapp = document.querySelector(".meny-knapp");
  var meny = document.getElementById("meny");
  if (knapp && meny) {
    var settMeny = function (apen) {
      if (apen && topp) document.documentElement.style.setProperty("--topp-h", Math.round(topp.querySelector(".topp-inn").getBoundingClientRect().bottom) + "px");
      meny.classList.toggle("apen", apen);
      document.body.classList.toggle("meny-apen", apen);
      knapp.setAttribute("aria-expanded", apen ? "true" : "false");
      knapp.setAttribute("aria-label", apen ? "Lukk menyen" : "Meny");
    };
    knapp.addEventListener("click", function () { settMeny(!meny.classList.contains("apen")); });
    meny.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("a")) settMeny(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && meny.classList.contains("apen")) { settMeny(false); knapp.focus(); }
    });
  }
  var ruta = document.querySelector("[data-ruta]");
  var kapitler = Array.prototype.slice.call(document.querySelectorAll("[data-kap]"));
  var fyll = document.querySelector("[data-framdrift]");
  var nrEl = document.querySelector("[data-ruta-nr]");
  var tittelEl = document.querySelector("[data-ruta-tittel]");
  var lenker = Array.prototype.slice.call(document.querySelectorAll("[data-ruta-til]"));
  var tocLenker = Array.prototype.slice.call(document.querySelectorAll(".toc-liste a"));
  var forrige = -1;

  function oppdater() {
    var y = window.scrollY;
    if (topp) topp.classList.toggle("rullet", y > 8);
    if (!ruta || !kapitler.length) return;
    var linje = Math.max((topp ? topp.getBoundingClientRect().bottom : 0) + 24, window.innerHeight * 0.4);
    var her = -1;
    for (var i = 0; i < kapitler.length; i++) {
      if (kapitler[i].getBoundingClientRect().top <= linje) her = i;
    }
    var forste = kapitler[0].getBoundingClientRect().top + y;
    var siste = kapitler[kapitler.length - 1];
    var slutt = siste.getBoundingClientRect().bottom + y - window.innerHeight;
    var andel = Math.max(0, Math.min(1, (y - forste + 200) / Math.max(1, slutt - forste + 200)));
    document.body.classList.toggle("har-ruta", y > forste - 200);
    if (fyll) fyll.style.width = (andel * 100).toFixed(2) + "%";
    if (her !== forrige) {
      forrige = her;
      var id = her >= 0 ? kapitler[her].getAttribute("data-kap") : null;
      lenker.forEach(function (a, k) {
        var paa = a.getAttribute("data-ruta-til") === id;
        if (paa) { a.setAttribute("aria-current", "location"); if (nrEl) nrEl.textContent = String(k + 1); if (tittelEl) tittelEl.textContent = a.lastChild.textContent; }
        else a.removeAttribute("aria-current");
      });
      tocLenker.forEach(function (a) {
        if (id && a.getAttribute("href") === "#" + id) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
      });
    }
  }
  var venter = false;
  window.addEventListener("scroll", function () {
    if (venter) return; venter = true;
    window.requestAnimationFrame(function () { venter = false; oppdater(); });
  }, { passive: true });
  window.addEventListener("resize", oppdater);
  oppdater();
  if (ruta) {
    ruta.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a")) ruta.removeAttribute("open");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && ruta.hasAttribute("open")) { ruta.removeAttribute("open"); ruta.querySelector("summary").focus(); }
    });
  }
})();
