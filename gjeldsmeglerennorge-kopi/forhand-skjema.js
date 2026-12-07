(function () {
"use strict";
const PREFIKS = "/nye-design/gjeldsmeglerennorge-kopi";
// Skjemaene på den speilede WordPress-siden. Laget av verktoy/migrering/skjemaer.py: ikke rediger her.
// Gjør det WordPress (Formidable) gjør etter en innsending: bygger adressen av feltene og sender brukeren videre.
const OPPSETT = {
 "melding": "Skjemaet er ikke i drift akkurat nå. Send oss en e-post på post@gjeldsmeglerennorge.no eller ring 40 00 19 56.",
 "skjema": {
  "11": {
   "handling": "message",
   "url": "",
   "felt": {}
  },
  "5": {
   "handling": "redirect",
   "url": "https://gjeldsmeglerennorge.no/soknad-1-5/?pass_entry=[key sanitize_url=1]",
   "felt": {
    "159": "[get param=mob]",
    "160": "[get param=epost]",
    "163": "[ip]",
    "164": "[get param=utm_source]",
    "165": "[get param=utm_medium]",
    "166": "[get param=utm_campaign]",
    "167": "[get param=utm_content]",
    "168": "[get param=utm_term]",
    "169": "[get param=affiliateId]",
    "170": "[get param=utm_id]",
    "171": "[get param=coid]",
    "172": "[get param=at_gd]",
    "173": "[get param=ClickID]",
    "174": "[get param=afid]",
    "175": "[server param=\"REQUEST_URI\"]"
   }
  },
  "6": {
   "handling": "redirect",
   "url": "https://zenfinans.no/bankid_sandbox/indexnew.php?form_id=[id sanitize_url=1]&bolig=[254 sanitize_url=1]&step=formtwo&lanesoknad=ws76w&ssn_field_key=onwih2&gr_field_key=rjbhn2&pass_entry=[key sanitize_url=1]&zf_origin=gjeldsmeglerennorge",
   "felt": {
    "183": "[frm-field-value field_id=152 entry=pass_entry][frm-field-value field_id=291 entry=pass_entry][frm-field-value field_id=7 entry=pass_entry][frm-field-value field_id=360 entry=pass_entry][frm-field-value field_id=361 entry=pass_entry][frm-field-value field_id=412 entry=pass_entry][frm-field-value field_id=413 entry=pass_entry][frm-field-value field_id=578 entry=pass_entry][frm-field-value field_id=579 entry=pass_entry][get param=type]",
    "184": "[frm-field-value field_id=155 entry=pass_entry][frm-field-value field_id=292 entry=pass_entry][frm-field-value field_id=9 entry=pass_entry][frm-field-value field_id=354 entry=pass_entry][frm-field-value field_id=596 entry=pass_entry][get param=refin]",
    "185": "[frm-field-value field_id=156 entry=pass_entry][frm-field-value field_id=293 entry=pass_entry][frm-field-value field_id=64 entry=pass_entry][frm-field-value field_id=355 entry=pass_entry][frm-field-value field_id=411 entry=pass_entry][frm-field-value field_id=577 entry=pass_entry][get param=belop]",
    "186": "[frm-field-value field_id=159 entry=pass_entry][frm-field-value field_id=294 entry=pass_entry][frm-field-value field_id=62 entry=pass_entry][frm-field-value field_id=210 entry=pass_entry][frm-field-value field_id=408 entry=pass_entry][frm-field-value field_id=574 entry=pass_entry][get param=mob]",
    "187": "[frm-field-value field_id=160 entry=pass_entry][frm-field-value field_id=295 entry=pass_entry][frm-field-value field_id=68 entry=pass_entry][frm-field-value field_id=211 entry=pass_entry][frm-field-value field_id=409 entry=pass_entry][frm-field-value field_id=575 entry=pass_entry][get param=epost]",
    "192": "[frm-field-value field_id=313 entry=pass_entry]",
    "193": "[frm-field-value field_id=314 entry=pass_entry]",
    "230": "[frm-field-value field_id=320 entry=pass_entry]",
    "264": "[237]",
    "266": "[frm-field-value field_id=162 entry=pass_entry][frm-field-value field_id=298 entry=pass_entry][frm-field-value field_id=364 entry=pass_entry][frm-field-value field_id=381 entry=pass_entry][frm-field-value field_id=414 entry=pass_entry][frm-field-value field_id=580 entry=pass_entry]",
    "267": "[ip]",
    "268": "[frm-field-value field_id=164 entry=pass_entry][frm-field-value field_id=299 entry=pass_entry][frm-field-value field_id=383 entry=pass_entry][frm-field-value field_id=366 entry=pass_entry][frm-field-value field_id=416 entry=pass_entry][frm-field-value field_id=582 entry=pass_entry]",
    "269": "[frm-field-value field_id=165 entry=pass_entry][frm-field-value field_id=300 entry=pass_entry][frm-field-value field_id=367 entry=pass_entry][frm-field-value field_id=384 entry=pass_entry][frm-field-value field_id=417 entry=pass_entry][frm-field-value field_id=583 entry=pass_entry]",
    "270": "[frm-field-value field_id=166 entry=pass_entry][frm-field-value field_id=301 entry=pass_entry][frm-field-value field_id=368 entry=pass_entry][frm-field-value field_id=385 entry=pass_entry][frm-field-value field_id=418 entry=pass_entry][frm-field-value field_id=584 entry=pass_entry]",
    "271": "[frm-field-value field_id=167 entry=pass_entry][frm-field-value field_id=302 entry=pass_entry][frm-field-value field_id=369 entry=pass_entry][frm-field-value field_id=386 entry=pass_entry][frm-field-value field_id=419 entry=pass_entry][frm-field-value field_id=585 entry=pass_entry]",
    "272": "[frm-field-value field_id=168 entry=pass_entry][frm-field-value field_id=303 entry=pass_entry][frm-field-value field_id=370 entry=pass_entry][frm-field-value field_id=387 entry=pass_entry][frm-field-value field_id=420 entry=pass_entry][frm-field-value field_id=586 entry=pass_entry]",
    "273": "[frm-field-value field_id=169 entry=pass_entry][frm-field-value field_id=304 entry=pass_entry][frm-field-value field_id=388 entry=pass_entry][frm-field-value field_id=371 entry=pass_entry][frm-field-value field_id=421 entry=pass_entry][frm-field-value field_id=587 entry=pass_entry]",
    "274": "[frm-field-value field_id=170 entry=pass_entry][frm-field-value field_id=305 entry=pass_entry]",
    "275": "[frm-field-value field_id=171 entry=pass_entry][frm-field-value field_id=306 entry=pass_entry][frm-field-value field_id=397 entry=pass_entry][frm-field-value field_id=400 entry=pass_entry][frm-field-value field_id=423 entry=pass_entry][frm-field-value field_id=589 entry=pass_entry]",
    "276": "[frm-field-value field_id=172 entry=pass_entry][frm-field-value field_id=307 entry=pass_entry][frm-field-value field_id=433 entry=pass_entry][frm-field-value field_id=590 entry=pass_entry]",
    "277": "[frm-field-value field_id=173 entry=pass_entry][frm-field-value field_id=308 entry=pass_entry][frm-field-value field_id=608 entry=pass_entry]",
    "278": "[frm-field-value field_id=174 entry=pass_entry][frm-field-value field_id=309 entry=pass_entry][frm-field-value field_id=609 entry=pass_entry]",
    "280": "[frm-field-value field_id=176 entry=pass_entry][frm-field-value field_id=311 entry=pass_entry][frm-field-value field_id=399 entry=pass_entry][frm-field-value field_id=402 entry=pass_entry][frm-field-value field_id=425 entry=pass_entry][frm-field-value field_id=592 entry=pass_entry]",
    "281": "[frm-field-value field_id=176 entry=pass_entry][frm-field-value field_id=311 entry=pass_entry]",
    "282": "[frm-field-value field_id=177 entry=pass_entry]",
    "283": "[frm-field-value field_id=178 entry=pass_entry]"
   }
  },
  "7": {
   "handling": "redirect",
   "url": "https://zenfinans.no/bankid_sandbox/indexnew.php?form_id=[id sanitize_url=1]&ssn_field_key=ulcyx&gr_field_key=g910k&step=formone&leadskjema=wfjqh&pass_entry=[key sanitize_url=1]&fornavn_field_key=kp84v&etternavn_field_key=ui77h&zf_origin=gjeldsmeglerennorge",
   "felt": {
    "290": "[get param=pass_entry]",
    "291": "[frm-field-value field_id=153 entry=pass_entry][frm-field-value field_id=154 entry=pass_entry]",
    "292": "[frm-field-value field_id=155 entry=pass_entry]",
    "293": "[frm-field-value field_id=156 entry=pass_entry][frm-field-value field_id=879 entry=pass_entry]",
    "294": "[frm-field-value field_id=159 entry=pass_entry][frm-field-value field_id=856 entry=pass_entry]",
    "295": "[frm-field-value field_id=160 entry=pass_entry][frm-field-value field_id=857 entry=pass_entry]",
    "298": "[frm-field-value field_id=162 entry=pass_entry]",
    "299": "[frm-field-value field_id=164 entry=pass_entry]",
    "300": "[frm-field-value field_id=165 entry=pass_entry]",
    "301": "[frm-field-value field_id=166 entry=pass_entry]",
    "302": "[frm-field-value field_id=167 entry=pass_entry]",
    "303": "[frm-field-value field_id=168 entry=pass_entry]",
    "304": "[frm-field-value field_id=169 entry=pass_entry]",
    "305": "[frm-field-value field_id=170 entry=pass_entry]",
    "306": "[frm-field-value field_id=171 entry=pass_entry]",
    "307": "[frm-field-value field_id=172 entry=pass_entry]",
    "308": "[frm-field-value field_id=173 entry=pass_entry]",
    "309": "[frm-field-value field_id=174 entry=pass_entry]",
    "310": "[frm-field-value field_id=175 entry=pass_entry]",
    "311": "[frm-field-value field_id=176 entry=pass_entry]",
    "312": "[frm-field-value field_id=180 entry=pass_entry]"
   }
  },
  "2": {
   "handling": "redirect",
   "url": "https://gjeldsmeglerennorge.no/soknad-1-5/?pass_entry=[key sanitize_url=1]",
   "felt": {
    "14": "[get param=mob]",
    "15": "[get param=epost]",
    "18": "[ip]",
    "19": "[get param=utm_source]",
    "20": "[get param=utm_medium]",
    "21": "[get param=utm_campaign]",
    "22": "[get param=utm_content]",
    "23": "[get param=utm_term]",
    "24": "[get param=affiliateId]",
    "25": "[get param=utm_id]",
    "26": "[get param=coid]",
    "27": "[get param=at_gd]",
    "28": "[get param=ClickID]",
    "29": "[get param=afid]",
    "30": "[server param=\"REQUEST_URI\"]",
    "32": "[get param=ssn]",
    "33": "[get param=name]",
    "34": "[get param=surname]",
    "35": "[get param=zip]",
    "36": "[get param=address]",
    "37": "[get param=city]"
   }
  },
  "3": {
   "handling": "redirect",
   "url": "/takk/",
   "felt": {
    "46": "[frm-field-value field_id=178 entry=pass_entry][frm-field-value field_id=315 entry=pass_entry][frm-field-value field_id=7 entry=pass_entry][frm-field-value field_id=360 entry=pass_entry][frm-field-value field_id=361 entry=pass_entry][frm-field-value field_id=412 entry=pass_entry][frm-field-value field_id=413 entry=pass_entry][frm-field-value field_id=578 entry=pass_entry][frm-field-value field_id=579 entry=pass_entry][get param=type]",
    "47": "[frm-field-value field_id=180 entry=pass_entry][frm-field-value field_id=316 entry=pass_entry][frm-field-value field_id=9 entry=pass_entry][frm-field-value field_id=354 entry=pass_entry][frm-field-value field_id=596 entry=pass_entry][get param=refin]",
    "48": "[frm-field-value field_id=181 entry=pass_entry][frm-field-value field_id=317 entry=pass_entry][frm-field-value field_id=64 entry=pass_entry][frm-field-value field_id=355 entry=pass_entry][frm-field-value field_id=411 entry=pass_entry][frm-field-value field_id=577 entry=pass_entry][get param=belop]",
    "49": "[frm-field-value field_id=183 entry=pass_entry][frm-field-value field_id=318 entry=pass_entry][frm-field-value field_id=62 entry=pass_entry][frm-field-value field_id=210 entry=pass_entry][frm-field-value field_id=408 entry=pass_entry][frm-field-value field_id=574 entry=pass_entry][get param=mob]",
    "50": "[frm-field-value field_id=184 entry=pass_entry][frm-field-value field_id=319 entry=pass_entry][frm-field-value field_id=68 entry=pass_entry][frm-field-value field_id=211 entry=pass_entry][frm-field-value field_id=409 entry=pass_entry][frm-field-value field_id=575 entry=pass_entry][get param=epost]",
    "55": "[frm-field-value field_id=337 entry=pass_entry][get param=first_name]",
    "56": "[frm-field-value field_id=338 entry=pass_entry][get param=surname]",
    "57": "[get param=address]",
    "58": "[get param=zip]",
    "59": "[get param=city]",
    "86": "[frm-field-value field_id=320 entry=pass_entry][get param=ssn]",
    "118": "[115]",
    "120": "[frm-field-value field_id=186 entry=pass_entry][frm-field-value field_id=322 entry=pass_entry][frm-field-value field_id=364 entry=pass_entry][frm-field-value field_id=381 entry=pass_entry][frm-field-value field_id=414 entry=pass_entry][frm-field-value field_id=580 entry=pass_entry][get param=click_id]",
    "121": "[ip]",
    "122": "[frm-field-value field_id=188 entry=pass_entry][frm-field-value field_id=323 entry=pass_entry][frm-field-value field_id=383 entry=pass_entry][frm-field-value field_id=366 entry=pass_entry][frm-field-value field_id=416 entry=pass_entry][frm-field-value field_id=582 entry=pass_entry][get param=utm_source]",
    "123": "[frm-field-value field_id=189 entry=pass_entry][frm-field-value field_id=324 entry=pass_entry][frm-field-value field_id=367 entry=pass_entry][frm-field-value field_id=384 entry=pass_entry][frm-field-value field_id=417 entry=pass_entry][frm-field-value field_id=583 entry=pass_entry][get param=utm_medium]",
    "124": "[frm-field-value field_id=190 entry=pass_entry][frm-field-value field_id=325 entry=pass_entry][frm-field-value field_id=368 entry=pass_entry][frm-field-value field_id=385 entry=pass_entry][frm-field-value field_id=418 entry=pass_entry][frm-field-value field_id=584 entry=pass_entry][get param=utm_campaign]",
    "125": "[frm-field-value field_id=191 entry=pass_entry][frm-field-value field_id=326 entry=pass_entry][frm-field-value field_id=369 entry=pass_entry][frm-field-value field_id=386 entry=pass_entry][frm-field-value field_id=419 entry=pass_entry][frm-field-value field_id=585 entry=pass_entry][get param=utm_content]",
    "126": "[frm-field-value field_id=192 entry=pass_entry][frm-field-value field_id=327 entry=pass_entry][frm-field-value field_id=370 entry=pass_entry][frm-field-value field_id=387 entry=pass_entry][frm-field-value field_id=420 entry=pass_entry][frm-field-value field_id=586 entry=pass_entry][get param=utm_term]",
    "127": "[frm-field-value field_id=193 entry=pass_entry][frm-field-value field_id=328 entry=pass_entry][frm-field-value field_id=388 entry=pass_entry][frm-field-value field_id=371 entry=pass_entry][frm-field-value field_id=421 entry=pass_entry][frm-field-value field_id=587 entry=pass_entry][get param=affiliateId]",
    "128": "[frm-field-value field_id=194 entry=pass_entry][frm-field-value field_id=329 entry=pass_entry]",
    "129": "[frm-field-value field_id=195 entry=pass_entry][frm-field-value field_id=330 entry=pass_entry][frm-field-value field_id=397 entry=pass_entry][frm-field-value field_id=400 entry=pass_entry][frm-field-value field_id=423 entry=pass_entry][frm-field-value field_id=589 entry=pass_entry][get param=ASCLID]",
    "130": "[frm-field-value field_id=196 entry=pass_entry][frm-field-value field_id=331 entry=pass_entry][frm-field-value field_id=433 entry=pass_entry][frm-field-value field_id=590 entry=pass_entry][get param=ATGD]",
    "131": "[frm-field-value field_id=197 entry=pass_entry][frm-field-value field_id=332 entry=pass_entry][frm-field-value field_id=608 entry=pass_entry][get param=OrionAFID]",
    "132": "[frm-field-value field_id=198 entry=pass_entry][frm-field-value field_id=323 entry=pass_entry][frm-field-value field_id=609 entry=pass_entry][get param=OrionClickID]",
    "134": "[frm-field-value field_id=200 entry=pass_entry][frm-field-value field_id=325 entry=pass_entry][frm-field-value field_id=399 entry=pass_entry][frm-field-value field_id=402 entry=pass_entry][frm-field-value field_id=425 entry=pass_entry][frm-field-value field_id=592 entry=pass_entry]",
    "135": "[frm-field-value field_id=200 entry=pass_entry][frm-field-value field_id=325 entry=pass_entry]",
    "136": "[frm-field-value field_id=320 entry=pass_entry]",
    "137": "[frm-field-value field_id=321 entry=pass_entry]"
   }
  },
  "4": {
   "handling": "redirect",
   "url": "https://zenfinans.no/vipps/index.php?zf_origin=gjeldsmeglerennorge&click_id=[141 sanitize_url=1]&utm_source=[142 sanitize_url=1]&utm_medium=[143 sanitize_url=1]&utm_campaign=[144 sanitize_url=1]&utm_content=[145 sanitize_url=1]&utm_term=[146 sanitize_url=1]",
   "felt": {
    "142": "[get param=utm_source]",
    "143": "[get param=utm_medium]",
    "144": "[get param=utm_campaign]",
    "145": "[get param=utm_content]",
    "146": "[get param=utm_term]",
    "147": "[get param=utm_id]",
    "148": "[auto_id start=1]"
   }
  },
  "1": {
   "handling": "message",
   "url": "",
   "felt": {}
  },
  "8": {
   "handling": "redirect",
   "url": "https://zenfinans-test.appfarm.app/soknad/landingsside?origin=gjeldsmeglerennorge&click_id=[322 sanitize_url=1]&utm_source=[323 sanitize_url=1]&utm_medium=[324 sanitize_url=1]&utm_campaign=[325 sanitize_url=1]&utm_content=[326 sanitize_url=1]&utm_term=[327 sanitize_url=1]&utm_id=[328 sanitize_url=1]",
   "felt": {
    "320": "[auto_id start=1]",
    "321": "[ip]",
    "323": "[get param=utm_source]",
    "324": "[get param=utm_medium]",
    "325": "[get param=utm_campaign]",
    "326": "[get param=utm_content]",
    "327": "[get param=utm_term]",
    "328": "[get param=utm_id]"
   }
  },
  "10": {
   "handling": "redirect",
   "url": "https://zen.appfarm.app/soknad/landingsside?origin=gjeldsmeglerennorge&click_id=[341 sanitize_url=1]&utm_source=[342 sanitize_url=1]&utm_medium=[343 sanitize_url=1]&utm_campaign=[344 sanitize_url=1]&utm_content=[345 sanitize_url=1]&utm_term=[346 sanitize_url=1]&utm_id=[347 sanitize_url=1]&at_gd=[348 sanitize_url=1]",
   "felt": {
    "339": "[auto_id start=1]",
    "340": "[ip]",
    "342": "[get param=utm_source]",
    "343": "[get param=utm_medium]",
    "344": "[get param=utm_campaign]",
    "345": "[get param=utm_content]",
    "346": "[get param=utm_term]",
    "347": "[get param=utm_id]",
    "348": "[get param=at_gd]"
   }
  },
  "12": {
   "handling": "message",
   "url": "",
   "felt": {}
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
