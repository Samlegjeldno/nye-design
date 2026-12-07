(function () {
"use strict";
const PREFIKS = "/nye-design/kredittsjekkdegselv-kopi";
// Skjemaene på den speilede WordPress-siden. Laget av verktoy/migrering/skjemaer.py: ikke rediger her.
// Gjør det WordPress (Formidable) gjør etter en innsending: bygger adressen av feltene og sender brukeren videre.
const OPPSETT = {
 "melding": "Skjemaet er ikke i drift akkurat nå. Send oss en e-post på post@kredittsjekkdegselv.no.",
 "skjema": {
  "16": {
   "handling": "message",
   "url": "",
   "felt": {}
  },
  "2": {
   "handling": "redirect",
   "url": "/[if 10 equals=\"Ja\"]takk-zf/[/if 10][if 11 equals=\"Ja\"]takk-zf/[/if 11][if 12 equals=\"Nei\"]din-henvendelse/[/if 12][if 12 equals=\"Ja\"]din-henvendelse-inkasso/[/if 12]",
   "felt": {}
  },
  "3": {
   "handling": "message",
   "url": "",
   "felt": {}
  },
  "4": {
   "handling": "redirect",
   "url": "/god-kredittscore/[if 58 equals=\"Yes\"]har-betalingsanmerkning/[/if 58]",
   "felt": {}
  },
  "5": {
   "handling": "message",
   "url": "",
   "felt": {}
  },
  "6": {
   "handling": "redirect",
   "url": "/skjema-2/",
   "felt": {}
  },
  "7": {
   "handling": "redirect",
   "url": "/god-kredittscore/[if 138 equals=\"Yes\"]har-betalingsanmerkning/[/if 138]",
   "felt": {}
  },
  "8": {
   "handling": "redirect",
   "url": "[if 219 equals=\"Ja gjerne!\"]tilbud-zf/[/if 219][if 189 equals=\"Yes\"][if 219 equals=\"Nei, jeg ønsker ikke hjelp\"]har-betalingsanmerkning/[/if 219][/if 189][if 189 equals=\"No\"][if 190 equals=\"No\"][if 192 equals=\"No\"][if 193 equals=\"No\"]god-kredittscore/[/if 193][/if 192][/if 190][/if 189]",
   "felt": {}
  },
  "9": {
   "handling": "redirect",
   "url": "[if 256 equals=\"Nei\"]full-kontroll/[/if 256][if 256 equals=\"Ja\"]har-problemer/[/if 256] ",
   "felt": {}
  },
  "10": {
   "handling": "redirect",
   "url": "[if 273 equals=\"Nei\"]full-kontroll/[/if 273][if 273 equals=\"Ja\"]har-problemer/[/if 273] ",
   "felt": {}
  },
  "11": {
   "handling": "redirect",
   "url": "[if 292 equals=\"Nei\"]full-kontroll/[/if 292][if 292 equals=\"Ja\"]har-problemer/[/if 292] ",
   "felt": {}
  },
  "12": {
   "handling": "redirect",
   "url": "[if 322 equals=\"Nei\"]full-kontroll/[/if 322][if 322 equals=\"Ja\"]har-problemer/[/if 322][if 322 equals=\"Usikker\"]full-kontroll/[/if 322]  ",
   "felt": {}
  },
  "13": {
   "handling": "redirect",
   "url": "[if 369 equals=\"Nei\"]full-kontroll/[/if 369][if 369 equals=\"Ja\"]har-problemer/[/if 369][if 369 equals=\"Usikker\"]full-kontroll/[/if 369]  ",
   "felt": {}
  },
  "14": {
   "handling": "redirect",
   "url": "[if 401 equals=\"Nei\"]full-kontroll/[/if 401][if 401 equals=\"Ja\"]har-problemer/[/if 401][if 401 equals=\"Usikker\"]full-kontroll/[/if 401]  ",
   "felt": {}
  },
  "15": {
   "handling": "message",
   "url": "",
   "felt": {}
  },
  "18": {
   "handling": "redirect",
   "url": "https://tjenester.zenfinans.no/kredittsjekk?utm_source=Kredittsjekkdegselv.no+skjema&utm_medium=Kredittsjekkdegselv.no+skjema&utm_campaign=Kredittsjekkdegselv.no+skjema&utm_id=Kredittsjekkdegselv.no+skjema&utm_term=Kredittsjekkdegselv.no+skjema&utm_content=Kredittsjekkdegselv.no+skjema&red_email=[476 sanitize_url=1]&red_phone=[477 sanitize_url=1]",
   "felt": {
    "483": "[ip]",
    "484": "[get param=utm_source]",
    "485": "[get param=utm_medium]",
    "486": "[get param=utm_campaign]",
    "487": "[get param=utm_content]",
    "488": "[get param=utm_term]",
    "489": "[get param=affiliateId]",
    "490": "[get param=utm_id]",
    "491": "[server param=\"REQUEST_URI\"]"
   }
  },
  "17": {
   "handling": "message",
   "url": "",
   "felt": {}
  },
  "19": {
   "handling": "redirect",
   "url": "https://tjenester.zenfinans.no/kredittsjekk?utm_source=Kredittsjekkdegselv.no+skjema&utm_medium=Kredittsjekkdegselv.no+skjema&utm_campaign=Kredittsjekkdegselv.no+skjema&utm_id=Kredittsjekkdegselv.no+skjema&utm_term=Kredittsjekkdegselv.no+skjema&utm_content=Kredittsjekkdegselv.no+skjema&red_email=[493 sanitize_url=1]&red_phone=[494 sanitize_url=1]",
   "felt": {
    "500": "[ip]",
    "501": "[get param=utm_source]",
    "502": "[get param=utm_medium]",
    "503": "[get param=utm_campaign]",
    "504": "[get param=utm_content]",
    "505": "[get param=utm_term]",
    "506": "[get param=affiliateId]",
    "507": "[get param=utm_id]",
    "508": "[server param=\"REQUEST_URI\"]"
   }
  },
  "20": {
   "handling": "redirect",
   "url": "https://zen.appfarm.app/portal/landing/?idp=vipps&origin=kredittsjekkdegselv&click_id=[511 sanitize_url=1]&utm_source=[513 sanitize_url=1]&utm_medium=[514 sanitize_url=1]&utm_campaign=[515 sanitize_url=1]&utm_id=[519 sanitize_url=1]&utm_term=[517 sanitize_url=1]&utm_content=[516 sanitize_url=1]",
   "felt": {
    "523": "[auto_id start=1]",
    "512": "[ip]",
    "513": "[get param=utm_source]",
    "514": "[get param=utm_medium]",
    "515": "[get param=utm_campaign]",
    "516": "[get param=utm_content]",
    "517": "[get param=utm_term]",
    "518": "[get param=affiliateId]",
    "519": "[get param=utm_id]",
    "520": "[server param=\"REQUEST_URI\"]"
   }
  },
  "21": {
   "handling": "message",
   "url": "",
   "felt": {}
  },
  "22": {
   "handling": "redirect",
   "url": "https://zen.appfarm.app/portal/landing/?idp=bankid&origin=kredittsjekkdegselv&click_id=[528 sanitize_url=1]&utm_source=[530 sanitize_url=1]&utm_medium=[531 sanitize_url=1]&utm_campaign=[532 sanitize_url=1]&utm_id=[536 sanitize_url=1]&utm_term=[534 sanitize_url=1]&utm_content=[533 sanitize_url=1]",
   "felt": {
    "527": "[auto_id start=1]",
    "529": "[ip]",
    "530": "[get param=utm_source]",
    "531": "[get param=utm_medium]",
    "532": "[get param=utm_campaign]",
    "533": "[get param=utm_content]",
    "534": "[get param=utm_term]",
    "535": "[get param=affiliateId]",
    "536": "[get param=utm_id]",
    "537": "[server param=\"REQUEST_URI\"]"
   }
  },
  "23": {
   "handling": "message",
   "url": "",
   "felt": {}
  },
  "24": {
   "handling": "message",
   "url": "",
   "felt": {}
  },
  "25": {
   "handling": "redirect",
   "url": "https://zen.appfarm.app/soknad/landingsside/?idp=vipps&origin=kredittsjekkdegselv&click_id=[547 sanitize_url=1]&utm_source=[549 sanitize_url=1]&utm_medium=[550 sanitize_url=1]&utm_campaign=[551 sanitize_url=1]&utm_id=[555 sanitize_url=1]&utm_term=[553 sanitize_url=1]&utm_content=[552 sanitize_url=1]",
   "felt": {
    "546": "[auto_id start=1]",
    "548": "[ip]",
    "549": "[get param=utm_source]",
    "550": "[get param=utm_medium]",
    "551": "[get param=utm_campaign]",
    "552": "[get param=utm_content]",
    "553": "[get param=utm_term]",
    "554": "[get param=affiliateId]",
    "555": "[get param=utm_id]",
    "556": "[server param=\"REQUEST_URI\"]"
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
