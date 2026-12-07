(function () {
"use strict";
const PREFIKS = "/nye-design/sjekkboligverdi-kopi";
// Skjemaene på den speilede WordPress-siden. Laget av verktoy/migrering/skjemaer.py: ikke rediger her.
// Gjør det WordPress (Formidable) gjør etter en innsending: bygger adressen av feltene og sender brukeren videre.
const OPPSETT = {
 "melding": "Skjemaet er ikke i drift akkurat nå. Send oss en e-post på hei@sjekkboligverdi.no.",
 "skjema": {
  "10": {
   "handling": "redirect",
   "url": "/skjema/?pass_entry=[key sanitize_url=1]",
   "felt": {
    "233": "[get param=at_gd]",
    "200": "[ip]",
    "201": "[get param=utm_source]",
    "202": "[get param=utm_medium]",
    "203": "[get param=utm_campaign]",
    "204": "[get param=utm_content]",
    "205": "[get param=utm_term]",
    "207": "[get param=affiliateId]",
    "208": "[get param=utm_id]",
    "209": "[server param=\"REQUEST_URI\"]"
   }
  },
  "11": {
   "handling": "redirect",
   "url": "https://www.tjenester.zenfinans.no/eiendomsverdi?utm_source=Sjekkboligverdi.no+skjema&utm_medium=Sjekkboligverdi.no+skjema&utm_campaign=Sjekkboligverdi.no+skjema&utm_id=Sjekkboligverdi.no+skjema&utm_term=Sjekkboligverdi.no+skjema&utm_content=Sjekkboligverdi.no+skjema",
   "felt": {
    "196": "[frm-field-value field_id=182 entry=pass_entry]",
    "197": "[frm-field-value field_id=178 entry=pass_entry]",
    "198": "[frm-field-value field_id=181 entry=pass_entry]"
   }
  },
  "12": {
   "handling": "message",
   "url": "",
   "felt": {
    "219": "[ip]",
    "220": "[get param=utm_source]",
    "221": "[get param=utm_medium]",
    "222": "[get param=utm_campaign]",
    "223": "[get param=utm_content]",
    "224": "[get param=utm_term]",
    "225": "[get param=affiliateId]",
    "226": "[get param=utm_id]",
    "227": "[server param=\"REQUEST_URI\"]"
   }
  },
  "13": {
   "handling": "redirect",
   "url": "https://www.tjenester.zenfinans.no/eiendomsverdi?at_gd=[234 sanitize_url=1]&clickID=[235 sanitize_url=1]&utm_source=Sjekkboligverdi.no+skjema&utm_medium=Sjekkboligverdi.no+skjema&utm_campaign=Sjekkboligverdi.no+skjema&utm_id=Sjekkboligverdi.no+skjema&utm_term=Sjekkboligverdi.no+skjema&utm_content=Sjekkboligverdi.no+skjema",
   "felt": {
    "234": "[get param=at_gd]"
   }
  },
  "14": {
   "handling": "redirect",
   "url": "https://zen.appfarm.app/portal/landing/?idp=vipps&origin=sjekkboligverdi&click_id=[238 sanitize_url=1]&utm_source=[240 sanitize_url=1]&utm_medium=[241 sanitize_url=1]&utm_campaign=[242 sanitize_url=1]&utm_id=[246 sanitize_url=1]&utm_term=[244 sanitize_url=1]&utm_content=[243 sanitize_url=1]",
   "felt": {
    "237": "[auto_id start=1]",
    "239": "[ip]",
    "240": "[get param=utm_source]",
    "241": "[get param=utm_medium]",
    "242": "[get param=utm_campaign]",
    "243": "[get param=utm_content]",
    "244": "[get param=utm_term]",
    "245": "[get param=affiliateId]",
    "246": "[get param=utm_id]",
    "247": "[server param=\"REQUEST_URI\"]"
   }
  },
  "15": {
   "handling": "redirect",
   "url": "https://zen.appfarm.app/soknad/landingsside/?idp=vipps&origin=sjekkboligverdi&click_id=[251 sanitize_url=1]&utm_source=[253 sanitize_url=1]&utm_medium=[254 sanitize_url=1]&utm_campaign=[255 sanitize_url=1]&utm_id=[259 sanitize_url=1]&utm_term=[257 sanitize_url=1]&utm_content=[256 sanitize_url=1]",
   "felt": {
    "250": "[auto_id start=1]",
    "252": "[ip]",
    "253": "[get param=utm_source]",
    "254": "[get param=utm_medium]",
    "255": "[get param=utm_campaign]",
    "256": "[get param=utm_content]",
    "257": "[get param=utm_term]",
    "258": "[get param=affiliateId]",
    "259": "[get param=utm_id]",
    "260": "[server param=\"REQUEST_URI\"]"
   }
  }
 }
};

const TEKST = { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" };
const JSON_ = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };

function phpUrlencode(v) {                       // som PHPs urlencode(), det Formidable bruker for sanitize_url=1
  return encodeURIComponent(v).replace(/%20/g, "+").replace(/[!'()*~]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase());
}

function nokkel() {
  const a = "abcdefghijklmnopqrstuvwxyz0123456789"; let s = "";
  for (const b of crypto.getRandomValues(new Uint8Array(8))) s += a[b % a.length];
  return s;
}

function bygg(mal, verdier, ekstra) {
  let s = mal, forrige;
  const IF = /\[if (\d+) equals="([^"]*)"\]((?:(?!\[if )[\s\S])*?)\[\/if \1\]/;
  do { forrige = s; s = s.replace(IF, (_, id, lik, inni) => ((verdier[id] || "") === lik ? inni : "")); } while (s !== forrige);
  s = s.replace(/\[(\d+)((?:\s+[a-z_]+=(?:"[^"]*"|\S+?))*)\s*\]/g, (_, id, att) => {
    const v = verdier[id] || "";
    return /sanitize_url=(1|"1"|true)/.test(att) ? phpUrlencode(v) : v;
  });
  s = s.replace(/\[key[^\]]*\]/g, ekstra.key).replace(/\[id[^\]]*\]/g, ekstra.id);
  return s.trim();
}

function verdierFra(data, skjema, sporring, ip) {
  const v = {};
  for (const [navn, verdi] of data.entries()) {
    const m = /^item_meta\[(\d+)\](\[\])?$/.exec(navn);
    if (!m) continue;
    if (m[2]) v[m[1]] = v[m[1]] ? v[m[1]] + ", " + verdi : String(verdi); else v[m[1]] = String(verdi);
  }
  for (const [id, std] of Object.entries(skjema.felt || {})) {
    if (typeof std !== "string") continue;
    const g = /^\s*\[get param=["']?([^\]"']+)["']?\]\s*$/.exec(std);
    if (g && !v[id] && sporring.get(g[1]) !== null) v[id] = sporring.get(g[1]);
    if (/^\s*\[ip\]\s*$/.test(std) && ip) v[id] = ip;
  }
  return v;
}

function absolutt(adr, opphav) {
  if (/^https?:\/\//i.test(adr)) return adr;
  return new URL(adr.replace(/^\/?/, "/"), opphav).toString();
}

function meldingHtml(tekst) {
  return '<div class="frm_forms"><div class="frm_message" role="status"><p>' + tekst + "</p></div></div>";
}

function formidable(data, request, ajax) {
  const url = new URL(request.url);
  const skjema = OPPSETT.skjema[String(data.get("form_id") || "")];
  let sporring = url.searchParams;
  if (ajax) { try { sporring = new URL(request.headers.get("referer") || "").searchParams; } catch (e) { sporring = new URLSearchParams(); } }
  if (!skjema || skjema.handling !== "redirect" || !skjema.url) {
    if (ajax) return new Response(JSON.stringify({ content: meldingHtml(OPPSETT.melding), errors: {}, pass: true }), { headers: TEKST });
    return new Response('<!doctype html><html lang="nb"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta name="robots" content="noindex"><title>Skjemaet</title><body style="font:18px/1.5 system-ui,sans-serif;max-width:560px;margin:15vh auto;padding:0 16px">'
      + "<p>" + OPPSETT.melding + '</p><p><a href="' + url.pathname + '">Tilbake</a></p></body></html>', { status: 200, headers: TEKST });
  }
  const ip = request.headers.get("cf-connecting-ip") || "";
  const til = absolutt(bygg(skjema.url, verdierFra(data, skjema, sporring, ip), { key: nokkel(), id: String(Date.now() % 1e7) }), url.origin);
  // Bare «redirect»: med content "" og errors {} faller frm.min.js gjennom til object.submit() etter
  // window.location, og den vanlige innsendingen vinner over videresendingen (målt 24.11.2026).
  if (ajax) return new Response(JSON.stringify({ redirect: til }), { headers: TEKST });
  return new Response(null, { status: 303, headers: { location: til, "cache-control": "no-store" } });
}


function tilAbs(adr) {
  if (/^https?:\/\//i.test(adr)) return adr;
  return location.origin + PREFIKS + adr.replace(/^\/?/, "/");
}
function haandter(form) {
  if (!(form instanceof HTMLFormElement)) return false;
  const fd = new FormData(form);
  if (!fd.get("form_id") || (fd.get("frm_action") !== "create" && !String(fd.get("action") || "").startsWith("frm_entries_"))) return false;
  const skjema = OPPSETT.skjema[String(fd.get("form_id"))];
  if (!skjema || skjema.handling !== "redirect" || !skjema.url) { alert(OPPSETT.melding); return true; }
  location.href = tilAbs(bygg(skjema.url, verdierFra(fd, skjema, new URLSearchParams(location.search), ""),
                              { key: nokkel(), id: String(Date.now() % 1e7) }));
  return true;
}
window.addEventListener("submit", function (e) {
  if (haandter(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
const opprinnelig = HTMLFormElement.prototype.submit;
HTMLFormElement.prototype.submit = function () { if (!haandter(this)) opprinnelig.call(this); };
})();
