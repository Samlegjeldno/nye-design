(function () {
"use strict";
const PREFIKS = "/nye-design/rentesjekk-kopi";
// Skjemaene på den speilede WordPress-siden. Laget av verktoy/migrering/skjemaer.py: ikke rediger her.
// Gjør det WordPress (Formidable) gjør etter en innsending: bygger adressen av feltene og sender brukeren videre.
const OPPSETT = {
 "melding": "Skjemaet er ikke i drift akkurat nå. Send oss en e-post på post@rentesjekk.no eller ring 40 00 19 56.",
 "skjema": {
  "6": {
   "handling": "redirect",
   "url": "https://rentesjekk.no/landing-quiz/",
   "felt": {
    "199": "[auto_id start=1]"
   }
  },
  "5": {
   "handling": "redirect",
   "url": "https://refinansiering.no/migration-soknad-1-5/?pass_entry=[key sanitize_url=1]",
   "felt": {
    "157": "[get param=mob]",
    "158": "[get param=epost]",
    "161": "[ip]",
    "162": "Rentesjekk.no [get param=utm_source]",
    "163": "[get param=utm_medium]",
    "164": "[get param=utm_campaign]",
    "165": "[get param=utm_content]",
    "166": "[get param=utm_term]",
    "167": "[get param=affiliateId]",
    "168": "[get param=utm_id]",
    "169": "[get param=coid]",
    "170": "[get param=at_gd]",
    "171": "[get param=ClickID]",
    "172": "[get param=afid]",
    "175": "[get param=ssn]",
    "176": "[get param=name]",
    "177": "[get param=surname]",
    "178": "[get param=zip]",
    "179": "[get param=address]",
    "180": "[get param=city]"
   }
  },
  "3": {
   "handling": "redirect",
   "url": "/takk/",
   "felt": {
    "43": "[get param=type]",
    "44": "[get param=refin]",
    "45": "[get param=belop]",
    "46": "[get param=mob]",
    "47": "[get param=epost]",
    "52": "[get param=first_name]",
    "53": "[get param=surname]",
    "54": "[get param=address]",
    "55": "[get param=zip]",
    "56": "[get param=city]",
    "83": "[frm-field-value field_id=320 entry=pass_entry][get param=ssn]",
    "115": "[112]",
    "117": "[get param=click_id]",
    "118": "[ip]",
    "119": "[get param=utm_source]",
    "120": "[get param=utm_medium]",
    "121": "[get param=utm_campaign]",
    "122": "[get param=utm_content]",
    "123": "[get param=utm_term]",
    "124": "[get param=affiliateId]",
    "125": "[frm-field-value field_id=194 entry=pass_entry][frm-field-value field_id=329 entry=pass_entry]",
    "126": "[get param=ASCLID]",
    "127": "[get param=ATGD]",
    "128": "[get param=OrionAFID]",
    "129": "[get param=OrionClickID]"
   }
  },
  "4": {
   "handling": "redirect",
   "url": "https://zenfinans.no/vipps/index.php?zf_origin=rentesjekk&click_id=[138 sanitize_url=1]&utm_source=[139 sanitize_url=1]&utm_medium=[140 sanitize_url=1]&utm_campaign=[141 sanitize_url=1]&utm_content=[142 sanitize_url=1]&utm_term=[143 sanitize_url=1]",
   "felt": {
    "139": "[get param=utm_source]",
    "140": "[get param=utm_medium]",
    "141": "[get param=utm_campaign]",
    "142": "[get param=utm_content]",
    "143": "[get param=utm_term]",
    "144": "[get param=utm_id]",
    "149": "[auto_id start=1]",
    "148": "[date][time]"
   }
  },
  "1": {
   "handling": "message",
   "url": "",
   "felt": {}
  },
  "7": {
   "handling": "message",
   "url": "",
   "felt": {}
  },
  "8": {
   "handling": "redirect",
   "url": "https://rentesjekk.no/landing-quiz-2/?pass_entry=[key sanitize_url=1]",
   "felt": {
    "212": "[auto_id start=1]"
   }
  },
  "9": {
   "handling": "redirect",
   "url": "https://rentesjekk.no/landing-quiz-2-gjerrigknark",
   "felt": {
    "220": "[frm-field-value field_id=211 entry=pass_entry]"
   }
  },
  "10": {
   "handling": "message",
   "url": "",
   "felt": {}
  },
  "11": {
   "handling": "redirect",
   "url": "https://zen.appfarm.app/soknad/landingsside?origin=rentesjekk&click_id=[231 sanitize_url=1]&utm_source=[232 sanitize_url=1]&utm_medium=[233 sanitize_url=1]&utm_campaign=[234 sanitize_url=1]&utm_content=[235 sanitize_url=1]&utm_term=[236 sanitize_url=1]&utm_id=[237 sanitize_url=1]&at_gd=[240 sanitize_url=1]&Click-ID=[254 sanitize_url=1]",
   "felt": {
    "239": "[server param=\"REQUEST_URI\"]",
    "230": "[ip]",
    "232": "[get param=utm_source]",
    "233": "[get param=utm_medium]",
    "234": "[get param=utm_campaign]",
    "235": "[get param=utm_content]",
    "236": "[get param=utm_term]",
    "237": "[get param=utm_id]",
    "240": "[get param=at_gd]",
    "254": "[get param=Click-ID]"
   }
  },
  "12": {
   "handling": "redirect",
   "url": "https://zen-test.appfarm.app/soknad/landingsside?origin=rentesjekk&click_id=[244 sanitize_url=1]&utm_source=[245 sanitize_url=1]&utm_medium=[246 sanitize_url=1]&utm_campaign=[247 sanitize_url=1]&utm_content=[248 sanitize_url=1]&utm_term=[249 sanitize_url=1]&utm_id=[250 sanitize_url=1]&at_gd=[251 sanitize_url=1]&enable_devtools=true",
   "felt": {
    "241": "[server param=\"REQUEST_URI\"]",
    "243": "[ip]",
    "245": "[get param=utm_source]",
    "246": "[get param=utm_medium]",
    "247": "[get param=utm_campaign]",
    "248": "[get param=utm_content]",
    "249": "[get param=utm_term]",
    "250": "[get param=utm_id]",
    "251": "[get param=at_gd]"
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
