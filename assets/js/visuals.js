/* =========================================================
   SILLAGE — Visuels produits générés en SVG
   Aucune image externe : chaque produit a son propre visuel,
   sans logo de marque. Pour utiliser de vraies photos,
   ajoutez un champ `image` au produit (voir app.js > media()).
   ========================================================= */
(function () {
  "use strict";

  var uidN = 0;
  function uid(p) { uidN += 1; return (p || "s") + uidN; }

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  var SERIF = "'Cormorant Garamond', Garamond, Georgia, serif";
  var MONO = "'Jost', 'Futura', system-ui, sans-serif";
  var SANS = "'Jost', 'Futura', system-ui, sans-serif";

  /* Palettes de sachets : [sachet, étiquette, encre, accent] */
  var BAGS = {
    "pures-origines": [
      ["#2F3B33", "#EDE6D8", "#1E2420", "#B0532F"],
      ["#6B2E24", "#F1E7DA", "#2B1714", "#C8893A"],
      ["#24343F", "#E9E5DC", "#18222A", "#C46A3E"],
      ["#5B4A2E", "#F0E9DB", "#2A2216", "#3F6B58"],
      ["#3D2A3A", "#EEE6DD", "#231822", "#C2763F"],
      ["#1F2A2A", "#E7E3D8", "#141B1B", "#B7863B"]
    ],
    "assemblages": [["#1C1816", "#D9C7A7", "#1C1816", "#9B2C25"], ["#7B3B26", "#F2E8D9", "#2A1A12", "#1C1816"]],
    "grands-crus": [["#121212", "#C9A86A", "#121212", "#C9A86A"], ["#0F1A1F", "#D6BE8A", "#0F1A1F", "#8C6B2F"]],
    "especes-rares": [["#46552F", "#EEE9D6", "#20271A", "#A4562E"], ["#6E5A2A", "#F1ECDD", "#2A2415", "#45603F"]],
    "fermentations": [["#5A1F3A", "#F2E4E2", "#2A0F1C", "#D06A3A"], ["#2B1F4A", "#ECE6EF", "#17112A", "#C9744A"]],
    "decafeines": [["#9AA89A", "#F4F2EC", "#26302A", "#3F5A4A"], ["#B9A68A", "#F6F2EA", "#2D261C", "#6B4F2F"]],
    "formats": [["#2D2A27", "#E8DFD0", "#2D2A27", "#B0532F"]]
  };
  var ROAST_COL = { claire: "#8C5A38", moyenne: "#5C3822", foncee: "#33201A" };

  function bagPalette(p) {
    var list = BAGS[p.cat] || BAGS["pures-origines"];
    return list[hash(p.id) % list.length];
  }

  /* Lignes topographiques (courbes de niveau) */
  function contours(seed, cx, cy, count, step, amp) {
    var r = rng(seed), out = "";
    var f1 = 2 + Math.floor(r() * 3), f2 = 3 + Math.floor(r() * 4), ph1 = r() * 6.28, ph2 = r() * 6.28;
    for (var k = 1; k <= count; k++) {
      var rad = k * step, pts = [], n = 48;
      for (var i = 0; i < n; i++) {
        var a = (i / n) * Math.PI * 2;
        var d = rad * (1 + amp * Math.sin(a * f1 + ph1 + k * 0.35) + amp * 0.6 * Math.cos(a * f2 + ph2 - k * 0.2));
        pts.push([cx + Math.cos(a) * d * 1.25, cy + Math.sin(a) * d]);
      }
      var d0 = "";
      for (var j = 0; j < n; j++) {
        var p0 = pts[j], p1 = pts[(j + 1) % n];
        var mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
        if (j === 0) d0 += "M" + mx.toFixed(1) + " " + my.toFixed(1);
        else d0 += "Q" + p0[0].toFixed(1) + " " + p0[1].toFixed(1) + " " + mx.toFixed(1) + " " + my.toFixed(1);
      }
      var p0b = pts[0], m0 = [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2];
      d0 += "Q" + p0b[0].toFixed(1) + " " + p0b[1].toFixed(1) + " " + m0[0].toFixed(1) + " " + m0[1].toFixed(1) + "Z";
      out += '<path d="' + d0 + '"/>';
    }
    return out;
  }

  function wrap(text, max) {
    var words = String(text).split(" "), lines = [], cur = "";
    words.forEach(function (w) {
      if ((cur + " " + w).trim().length > max && cur) { lines.push(cur); cur = w; }
      else cur = (cur + " " + w).trim();
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function shadow(cx, y, rx) {
    var id = uid("sh");
    return '<defs><radialGradient id="' + id + '"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>' +
      '<ellipse cx="' + cx + '" cy="' + y + '" rx="' + rx + '" ry="' + Math.round(rx * 0.12) + '" fill="url(#' + id + ')"/>';
  }

  function svgOpen(label) {
    return '<svg viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(label) + '" preserveAspectRatio="xMidYMid meet">';
  }

  /* ---------- Sachet de café ---------- */
  function bag(p, variantLabel) {
    var pal = bagPalette(p), bagC = pal[0], lab = pal[1], ink = pal[2], acc = pal[3];
    var g = uid("g"), cl = uid("c"), hl = uid("h");
    var eyebrow = (p.continent === "Assemblage" || p.cat === "assemblages") ? "ASSEMBLAGE" : (p.country || "").toUpperCase();
    if (eyebrow.length > 22) eyebrow = eyebrow.slice(0, 21) + "…";
    var title = p.short || p.name;
    var lines = wrap(title, 11);
    var size = lines.some(function (l) { return l.length > 9; }) ? 23 : 28;
    if (lines.length > 2) size = 21;
    var roastN = p.roast === "claire" ? 1 : p.roast === "moyenne" ? 2 : 3;
    var num = "N° " + String(hash(p.id) % 900 + 100);
    var weight = (variantLabel || (p.variants && p.variants[0] && p.variants[0].label) || "").toUpperCase();

    var s = svgOpen("Sachet " + p.name);
    s += shadow(200, 458, 150);
    s += '<defs>' +
      '<linearGradient id="' + g + '" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".18" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#fff" stop-opacity=".09"/><stop offset=".82" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>' +
      '<linearGradient id="' + hl + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<clipPath id="' + cl + '"><rect x="122" y="168" width="156" height="226" rx="2"/></clipPath></defs>';
    /* corps */
    s += '<path d="M104 92 L296 92 L306 440 Q306 452 294 452 L106 452 Q94 452 94 440 Z" fill="' + bagC + '"/>';
    s += '<path d="M104 92 L296 92 L306 440 Q306 452 294 452 L106 452 Q94 452 94 440 Z" fill="url(#' + g + ')"/>';
    s += '<path d="M104 92 L296 92 L306 440 Q306 452 294 452 L106 452 Q94 452 94 440 Z" fill="url(#' + hl + ')"/>';
    /* soudure haute */
    s += '<rect x="100" y="60" width="200" height="34" rx="3" fill="' + bagC + '"/><rect x="100" y="60" width="200" height="34" rx="3" fill="#000" opacity=".18"/>';
    var crimp = "";
    for (var x = 106; x < 296; x += 5) crimp += '<line x1="' + x + '" y1="64" x2="' + x + '" y2="90"/>';
    s += '<g stroke="#fff" stroke-opacity=".10" stroke-width="1">' + crimp + '</g>';
    s += '<line x1="104" y1="110" x2="296" y2="110" stroke="#000" stroke-opacity=".18" stroke-dasharray="2 3"/>';
    /* valve */
    s += '<circle cx="200" cy="138" r="11" fill="#000" opacity=".22"/><circle cx="200" cy="138" r="6" fill="none" stroke="#fff" stroke-opacity=".25"/>';
    /* étiquette */
    s += '<rect x="122" y="168" width="156" height="226" rx="2" fill="' + lab + '"/>';
    s += '<g clip-path="url(#' + cl + ')" fill="none" stroke="' + acc + '" stroke-opacity=".42" stroke-width="1">' + contours(hash(p.id), 200, 360, 9, 11, 0.16) + '</g>';
    s += '<text x="200" y="190" text-anchor="middle" font-family="' + SANS + '" font-weight="700" font-size="9" letter-spacing="4" fill="' + ink + '">SILLAGE</text>';
    s += '<line x1="138" y1="200" x2="262" y2="200" stroke="' + ink + '" stroke-opacity=".35"/>';
    s += '<text x="200" y="219" text-anchor="middle" font-family="' + MONO + '" font-size="8.5" letter-spacing="1.5" fill="' + ink + '" opacity=".8">' + esc(eyebrow) + '</text>';
    var ty = 252 - (lines.length - 1) * (size * 0.5);
    lines.forEach(function (l, i) {
      s += '<text x="200" y="' + (ty + i * size * 1.05).toFixed(1) + '" text-anchor="middle" font-family="' + SERIF + '" font-size="' + size + '" font-style="italic" fill="' + ink + '">' + esc(l) + '</text>';
    });
    var info = (p.process || "").split(/[,(]/)[0].trim();
    if (info.length > 26) info = info.slice(0, 25) + "…";
    s += '<text x="200" y="300" text-anchor="middle" font-family="' + MONO + '" font-size="7.5" letter-spacing="1" fill="' + ink + '" opacity=".75">' + esc(info.toUpperCase()) + '</text>';
    s += '<rect x="136" y="356" width="128" height="24" fill="' + lab + '"/>';
    s += '<text x="140" y="372" font-family="' + MONO + '" font-size="8" letter-spacing="1" fill="' + ink + '">' + esc(weight) + '</text>';
    for (var i = 0; i < 3; i++) {
      s += '<circle cx="' + (238 + i * 9) + '" cy="369" r="3" fill="' + (i < roastN ? ink : "none") + '" stroke="' + ink + '" stroke-width="1"/>';
    }
    s += '<text x="268" y="387" text-anchor="end" font-family="' + MONO + '" font-size="6.5" fill="' + ink + '" opacity=".55">' + num + '</text>';
    s += '</svg>';
    return s;
  }

  /* ---------- Grains de café ---------- */
  function beans(p) {
    var r = rng(hash(p.id + "beans"));
    var base = ROAST_COL[p.roast] || ROAST_COL.moyenne;
    var big = p.species === "liberica" || p.species === "excelsa" || /Pacamara|Maragogype/.test(p.variety || "");
    var s = svgOpen("Grains torréfiés de " + p.name);
    var list = [];
    for (var i = 0; i < 34; i++) list.push([30 + r() * 340, 40 + r() * 420, r() * 180, 0.75 + r() * 0.5]);
    list.sort(function (a, b) { return a[1] - b[1]; });
    list.forEach(function (b) {
      var rx = (big ? 34 : 26) * b[3], ry = (big ? 24 : 19) * b[3];
      var shade = Math.floor(r() * 26) - 13;
      s += '<g transform="translate(' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + ') rotate(' + b[2].toFixed(0) + ')">' +
        '<ellipse rx="' + (rx + 1.5).toFixed(1) + '" ry="' + (ry + 1.5).toFixed(1) + '" cy="3" fill="#000" opacity=".18"/>' +
        '<ellipse rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '" fill="' + tint(base, shade) + '"/>' +
        '<ellipse rx="' + (rx * 0.75).toFixed(1) + '" ry="' + (ry * 0.55).toFixed(1) + '" cy="' + (-ry * 0.25).toFixed(1) + '" fill="#fff" opacity=".07"/>' +
        '<path d="M' + (-rx * 0.85).toFixed(1) + ' 0 C ' + (-rx * 0.3).toFixed(1) + ' ' + (-ry * 0.35).toFixed(1) + ', ' + (rx * 0.3).toFixed(1) + ' ' + (ry * 0.35).toFixed(1) + ', ' + (rx * 0.85).toFixed(1) + ' 0" stroke="#1a0f0a" stroke-opacity=".75" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '</g>';
    });
    return s + '</svg>';
  }
  function tint(hex, d) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.max(0, Math.min(255, (n >> 16) + d)), g = Math.max(0, Math.min(255, ((n >> 8) & 255) + d)), b = Math.max(0, Math.min(255, (n & 255) + d));
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* ---------- Fiche d’origine ---------- */
  function originCard(p, fmtAlt) {
    var pal = bagPalette(p), acc = pal[3];
    var s = svgOpen("Fiche d’origine " + p.name);
    s += '<g fill="none" stroke="' + acc + '" stroke-opacity=".35" stroke-width="1">' + contours(hash(p.id + "o"), 210, 250, 16, 15, 0.14) + '</g>';
    var country = p.continent === "Assemblage" ? "Assemblage" : (p.country || "");
    var cl = wrap(country, 13);
    var fs = cl.some(function (l) { return l.length > 10; }) ? 36 : 46;
    cl.forEach(function (l, i) {
      s += '<text x="36" y="' + (96 + i * fs * 1.05) + '" font-family="' + SERIF + '" font-style="italic" font-size="' + fs + '" fill="currentColor">' + esc(l) + '</text>';
    });
    var rows = [
      ["RÉGION", p.region], ["ALTITUDE", p.alt ? fmtAlt(p.alt) : "—"], ["VARIÉTÉ", p.variety],
      ["PROCÉDÉ", p.process], ["SCORE SCA", p.score ? String(p.score).replace(".", ",") + " / 100" : "—"]
    ];
    var y = 330;
    rows.forEach(function (row) {
      var v = String(row[1] || "—");
      if (v.length > 34) v = v.slice(0, 33) + "…";
      s += '<text x="36" y="' + y + '" font-family="' + MONO + '" font-size="9" letter-spacing="1.4" fill="currentColor" opacity=".6">' + row[0] + '</text>';
      s += '<text x="140" y="' + y + '" font-family="' + MONO + '" font-size="10.5" fill="currentColor">' + esc(v) + '</text>';
      s += '<line x1="36" x2="364" y1="' + (y + 10) + '" y2="' + (y + 10) + '" stroke="currentColor" stroke-opacity=".15"/>';
      y += 28;
    });
    return s + '</svg>';
  }

  /* ---------- Accessoires & formats ---------- */
  var OPT_COLORS = {
    "Blanc": "#F3F0EA", "Sable": "#D7C3A3", "Noir": "#2A2523", "Noir mat": "#2A2523", "Ardoise": "#4A5157",
    "Olive": "#6B6E4A", "Inox brossé": "#B9BDBD"
  };
  function optColor(p, opt, fallback) {
    if (opt && OPT_COLORS[opt]) return OPT_COLORS[opt];
    if (p.options && OPT_COLORS[p.options.values[0]]) return OPT_COLORS[p.options.values[0]];
    return fallback;
  }

  function metal(id, light) {
    return '<linearGradient id="' + id + '" x1="0" x2="1"><stop offset="0" stop-color="' + (light ? "#8E9494" : "#7d8383") + '"/><stop offset=".35" stop-color="#E9ECEC"/><stop offset=".6" stop-color="#B7BCBC"/><stop offset="1" stop-color="#6F7575"/></linearGradient>';
  }
  function glassG(id) {
    return '<linearGradient id="' + id + '" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".25" stop-color="#fff" stop-opacity=".08"/><stop offset=".8" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient>';
  }
  var WOOD = "#7A4E2D", COFFEE = "#3A2116", KRAFT = "#C9A97C";

  var ART = {
    dripper: function (p, o) {
      var c = optColor(p, o, "#F3F0EA");
      return shadow(200, 432, 120) +
        '<rect x="150" y="330" width="100" height="98" rx="10" fill="' + c + '" opacity=".95"/>' +
        '<rect x="150" y="330" width="100" height="98" rx="10" fill="#000" opacity=".08"/>' +
        '<path d="M250 350 q36 6 30 40 q-6 26 -30 26" fill="none" stroke="' + c + '" stroke-width="10"/>' +
        '<path d="M100 170 L300 170 L238 318 L162 318 Z" fill="' + c + '"/>' +
        '<path d="M100 170 L300 170 L238 318 L162 318 Z" fill="#000" opacity=".06"/>' +
        '<path d="M150 182 L178 310 M200 182 L200 312 M250 182 L222 310" stroke="#000" stroke-opacity=".08" stroke-width="3"/>' +
        '<ellipse cx="200" cy="170" rx="100" ry="16" fill="' + c + '"/><ellipse cx="200" cy="170" rx="88" ry="11" fill="#000" opacity=".22"/>' +
        '<rect x="140" y="316" width="120" height="16" rx="4" fill="' + c + '"/><rect x="140" y="316" width="120" height="16" rx="4" fill="#000" opacity=".12"/>' +
        '<path d="M296 186 q40 8 26 56 q-8 18 -38 22" fill="none" stroke="' + c + '" stroke-width="14" stroke-linecap="round"/>';
    },
    carafe: function () {
      var gl = uid("gl");
      return '<defs>' + glassG(gl) + '</defs>' + shadow(200, 436, 120) +
        '<path d="M120 90 L280 90 L214 236 L214 250 L300 380 Q306 432 250 432 L150 432 Q94 432 100 380 L186 250 L186 236 Z" fill="#dfe8ea" opacity=".35" stroke="#7b8a8e" stroke-opacity=".5" stroke-width="2"/>' +
        '<path d="M120 336 L280 336 L300 380 Q306 432 250 432 L150 432 Q94 432 100 380 Z" fill="' + COFFEE + '" opacity=".92"/>' +
        '<path d="M120 90 L280 90 L214 236 L214 250 L300 380 Q306 432 250 432 L150 432 Q94 432 100 380 L186 250 L186 236 Z" fill="url(#' + gl + ')"/>' +
        '<path d="M168 212 L232 212 L240 270 L160 270 Z" fill="' + WOOD + '"/>' +
        '<path d="M160 242 L240 242" stroke="#d9c7a7" stroke-width="3"/><circle cx="246" cy="244" r="6" fill="#4a2f1b"/>';
    },
    piston: function (p, o) {
      var m = uid("m");
      var black = o === "Noir mat";
      var fill = black ? "#2A2523" : "url(#" + m + ")";
      return '<defs>' + metal(m) + '</defs>' + shadow(200, 436, 115) +
        '<rect x="194" y="78" width="12" height="90" fill="#9aa0a0"/><circle cx="200" cy="74" r="16" fill="' + (black ? "#2A2523" : "#3b3533") + '"/>' +
        '<rect x="132" y="158" width="136" height="26" rx="6" fill="' + fill + '"/>' +
        '<rect x="140" y="182" width="120" height="246" rx="14" fill="' + fill + '"/>' +
        '<path d="M140 202 L118 196 L118 214 L140 216" fill="' + fill + '"/>' +
        '<path d="M260 210 q52 0 52 60 q0 70 -52 72" fill="none" stroke="' + (black ? "#2A2523" : "#8e9494") + '" stroke-width="16" stroke-linecap="round"/>' +
        '<rect x="140" y="182" width="120" height="246" rx="14" fill="#fff" opacity="' + (black ? ".05" : "0") + '"/>';
    },
    moka: function () {
      var m = uid("m");
      return '<defs>' + metal(m) + '</defs>' + shadow(200, 436, 110) +
        '<path d="M140 320 L260 320 L272 430 L128 430 Z" fill="url(#' + m + ')"/>' +
        '<path d="M154 316 L246 316 L250 300 L150 300 Z" fill="#6f7575"/>' +
        '<path d="M150 300 L250 300 L262 180 L138 180 Z" fill="url(#' + m + ')"/>' +
        '<path d="M138 180 L118 166 L144 188 Z" fill="#8e9494"/>' +
        '<path d="M134 176 Q200 140 266 176 Z" fill="url(#' + m + ')"/><circle cx="200" cy="150" r="9" fill="#2a2523"/>' +
        '<path d="M262 196 L304 196 Q312 196 310 210 L298 290 Q296 300 286 300 L256 300" fill="none" stroke="#2a2523" stroke-width="16" stroke-linejoin="round"/>';
    },
    presse: function () {
      var gl = uid("gl");
      return '<defs>' + glassG(gl) + '</defs>' + shadow(200, 436, 110) +
        '<rect x="128" y="356" width="144" height="76" rx="12" fill="#e9e3d9"/><path d="M272 372 q32 4 28 30 q-4 18 -28 20" fill="none" stroke="#e9e3d9" stroke-width="10"/>' +
        '<rect x="150" y="190" width="100" height="160" rx="6" fill="#d8dde0" opacity=".55" stroke="#56606a" stroke-opacity=".5" stroke-width="2"/>' +
        '<rect x="152" y="270" width="96" height="78" fill="' + COFFEE + '" opacity=".9"/>' +
        '<rect x="150" y="190" width="100" height="160" rx="6" fill="url(#' + gl + ')"/>' +
        '<rect x="160" y="110" width="80" height="150" rx="6" fill="#3a3f44"/><rect x="146" y="100" width="108" height="16" rx="6" fill="#2a2e33"/>' +
        '<rect x="136" y="184" width="128" height="10" rx="4" fill="#2a2e33"/><rect x="146" y="346" width="108" height="14" rx="4" fill="#2a2e33"/>';
    },
    coldbrew: function () {
      var gl = uid("gl");
      var mesh = "";
      for (var y = 160; y < 400; y += 8) mesh += '<line x1="178" x2="222" y1="' + y + '" y2="' + y + '"/>';
      return '<defs>' + glassG(gl) + '</defs>' + shadow(200, 436, 110) +
        '<rect x="132" y="120" width="136" height="310" rx="22" fill="#dfe8ea" opacity=".35" stroke="#7b8a8e" stroke-opacity=".5" stroke-width="2"/>' +
        '<rect x="134" y="230" width="132" height="198" rx="20" fill="' + COFFEE + '" opacity=".85"/>' +
        '<rect x="176" y="150" width="48" height="250" rx="8" fill="#b9bdbd" opacity=".9"/><g stroke="#6f7575" stroke-opacity=".5">' + mesh + '</g>' +
        '<rect x="132" y="120" width="136" height="310" rx="22" fill="url(#' + gl + ')"/>' +
        '<rect x="140" y="96" width="120" height="30" rx="8" fill="#2a2523"/>';
    },
    grinder: function (p) {
      var compact = p.id === "moulin-compact";
      var m = uid("m"), top = compact ? 210 : 150, h = compact ? 210 : 270;
      return '<defs>' + metal(m) + '</defs>' + shadow(200, 436, 90) +
        '<rect x="160" y="' + top + '" width="80" height="' + h + '" rx="10" fill="' + (compact ? "#2f2b29" : "url(#" + m + ")") + '"/>' +
        '<rect x="160" y="' + (top + h * 0.55) + '" width="80" height="' + (h * 0.12) + '" fill="' + (compact ? "#4a4542" : WOOD) + '"/>' +
        '<rect x="156" y="' + (top - 14) + '" width="88" height="20" rx="6" fill="#2f2b29"/>' +
        '<rect x="196" y="' + (top - 34) + '" width="8" height="24" fill="#6f7575"/>' +
        '<path d="M200 ' + (top - 30) + ' L300 ' + (top - 54) + '" stroke="#3a3533" stroke-width="9" stroke-linecap="round"/>' +
        '<ellipse cx="304" cy="' + (top - 70) + '" rx="14" ry="20" fill="' + WOOD + '"/>';
    },
    scale: function () {
      return shadow(200, 430, 150) +
        '<rect x="80" y="352" width="240" height="72" rx="14" fill="#262220"/>' +
        '<rect x="88" y="342" width="224" height="24" rx="10" fill="#3a3533"/>' +
        '<rect x="112" y="384" width="176" height="28" rx="4" fill="#0f0d0c"/>' +
        '<text x="124" y="404" font-family="' + MONO + '" font-size="15" fill="#e9dcc6">18.0g</text>' +
        '<text x="278" y="404" text-anchor="end" font-family="' + MONO + '" font-size="15" fill="#e9dcc6">00:30</text>' +
        '<rect x="150" y="250" width="100" height="94" rx="10" fill="#efe9df"/><path d="M250 268 q30 4 26 30 q-4 22 -26 24" fill="none" stroke="#efe9df" stroke-width="10"/>';
    },
    kettle: function (p, o) {
      var c = optColor(p, o, "#2A2523");
      return shadow(200, 434, 140) +
        '<rect x="110" y="412" width="190" height="18" rx="8" fill="#1d1a19"/>' +
        '<path d="M128 240 L272 240 Q290 240 292 262 L300 400 Q300 412 288 412 L122 412 Q110 412 110 400 L118 262 Q120 240 128 240 Z" fill="' + c + '"/>' +
        '<path d="M128 240 L150 240 L140 412 L122 412 Q110 412 110 400 L118 262 Q120 240 128 240 Z" fill="#fff" opacity=".06"/>' +
        '<path d="M116 380 C 70 370, 70 300, 72 250 C 74 200, 50 180, 36 172" fill="none" stroke="' + c + '" stroke-width="12" stroke-linecap="round"/>' +
        '<path d="M136 236 Q200 206 264 236 Z" fill="' + c + '"/><circle cx="200" cy="214" r="9" fill="' + WOOD + '"/>' +
        '<path d="M290 262 L324 262 Q336 262 334 276 L326 360 Q324 372 312 372 L298 372" fill="none" stroke="' + WOOD + '" stroke-width="16" stroke-linejoin="round"/>' +
        '<text x="205" y="380" text-anchor="middle" font-family="' + MONO + '" font-size="11" fill="#e9dcc6" opacity=".8">93°</text>';
    },
    tamper: function () {
      var m = uid("m");
      return '<defs>' + metal(m) + '</defs>' + shadow(200, 432, 90) +
        '<rect x="128" y="368" width="144" height="60" rx="6" fill="url(#' + m + ')"/>' +
        '<rect x="188" y="330" width="24" height="44" fill="url(#' + m + ')"/>' +
        '<path d="M200 150 C 250 150, 252 220, 236 270 C 228 300, 222 320, 214 334 L186 334 C 178 320, 172 300, 164 270 C 148 220, 150 150, 200 150 Z" fill="' + WOOD + '"/>' +
        '<path d="M182 170 C 170 200, 172 240, 178 270" stroke="#fff" stroke-opacity=".15" stroke-width="6" fill="none" stroke-linecap="round"/>';
    },
    pitcher: function () {
      var m = uid("m");
      return '<defs>' + metal(m) + '</defs>' + shadow(200, 434, 110) +
        '<path d="M150 190 L262 190 L284 410 Q284 430 264 430 L140 430 Q120 430 120 410 L136 214 L112 176 Z" fill="url(#' + m + ')"/>' +
        '<path d="M262 220 q60 6 54 80 q-4 50 -40 56" fill="none" stroke="#9aa0a0" stroke-width="14" stroke-linecap="round"/>' +
        '<path d="M150 190 L262 190" stroke="#6f7575" stroke-width="3"/>';
    },
    shot: function () {
      var gl = uid("gl");
      return '<defs>' + glassG(gl) + '</defs>' + shadow(200, 432, 80) +
        '<path d="M150 230 L250 230 L242 428 L158 428 Z" fill="#dfe8ea" opacity=".35" stroke="#7b8a8e" stroke-opacity=".6" stroke-width="2"/>' +
        '<path d="M155 340 L245 340 L242 424 L158 424 Z" fill="' + COFFEE + '"/><path d="M155 330 L245 330 L245 342 L155 342 Z" fill="#c08a5a"/>' +
        '<path d="M150 230 L250 230 L242 428 L158 428 Z" fill="url(#' + gl + ')"/>' +
        '<g stroke="#56606a" stroke-width="2"><line x1="226" x2="244" y1="300" y2="300"/><line x1="230" x2="244" y1="350" y2="350"/></g>' +
        '<text x="222" y="296" text-anchor="end" font-family="' + MONO + '" font-size="10" fill="#56606a">60</text>';
    },
    cup: function (p, o, large) {
      var c = optColor(p, o, "#D7C3A3");
      var w = large ? 150 : 104, h = large ? 110 : 82, x = 200 - w / 2, y = 420 - h - 14;
      return shadow(200, 432, large ? 150 : 120) +
        '<ellipse cx="200" cy="420" rx="' + (w * 0.85) + '" ry="16" fill="' + c + '"/><ellipse cx="200" cy="418" rx="' + (w * 0.85) + '" ry="16" fill="#000" opacity=".08"/>' +
        '<path d="M' + (x + w) + ' ' + (y + 18) + ' q' + (large ? 46 : 34) + ' 4 ' + (large ? 40 : 30) + ' ' + (h * 0.45) + ' q-6 ' + (h * 0.3) + ' -' + (large ? 44 : 32) + ' ' + (h * 0.32) + '" fill="none" stroke="' + c + '" stroke-width="' + (large ? 13 : 10) + '"/>' +
        '<path d="M' + x + ' ' + y + ' L' + (x + w) + ' ' + y + ' Q' + (x + w) + ' ' + (y + h) + ' ' + (x + w * 0.72) + ' ' + (y + h) + ' L' + (x + w * 0.28) + ' ' + (y + h) + ' Q' + x + ' ' + (y + h) + ' ' + x + ' ' + y + ' Z" fill="' + c + '"/>' +
        '<path d="M' + x + ' ' + y + ' L' + (x + w * 0.2) + ' ' + y + ' Q' + (x + w * 0.16) + ' ' + (y + h) + ' ' + (x + w * 0.3) + ' ' + (y + h) + ' L' + (x + w * 0.28) + ' ' + (y + h) + ' Q' + x + ' ' + (y + h) + ' ' + x + ' ' + y + ' Z" fill="#fff" opacity=".12"/>' +
        '<ellipse cx="200" cy="' + y + '" rx="' + (w / 2) + '" ry="' + (large ? 14 : 10) + '" fill="' + c + '"/>' +
        '<ellipse cx="200" cy="' + (y + 1) + '" rx="' + (w / 2 - 6) + '" ry="' + (large ? 10 : 7) + '" fill="' + (large ? "#C79A6B" : "#5b321f") + '"/>' +
        (large ? '<path d="M186 ' + (y - 2) + ' q14 -8 28 0 q-14 10 -28 0 Z" fill="#f2e6d6"/>' : '');
    },
    cupLarge: function (p, o) { return ART.cup(p, o, true); },
    glass: function () {
      var gl = uid("gl");
      return '<defs>' + glassG(gl) + '</defs>' + shadow(200, 432, 110) +
        '<rect x="132" y="210" width="136" height="220" rx="24" fill="#dfe8ea" opacity=".3" stroke="#7b8a8e" stroke-opacity=".55" stroke-width="2"/>' +
        '<path d="M146 262 L254 262 L248 392 Q246 404 234 404 L166 404 Q154 404 152 392 Z" fill="' + COFFEE + '" opacity=".9"/>' +
        '<path d="M146 262 L254 262 L253 280 L147 280 Z" fill="#b98557"/>' +
        '<rect x="132" y="210" width="136" height="220" rx="24" fill="url(#' + gl + ')"/>';
    },
    tumbler: function (p, o) {
      var c = optColor(p, o, "#4A5157");
      return shadow(200, 434, 90) +
        '<path d="M148 190 L252 190 L242 420 Q242 430 232 430 L168 430 Q158 430 158 420 Z" fill="' + c + '"/>' +
        '<path d="M148 190 L170 190 L176 430 L168 430 Q158 430 158 420 Z" fill="#fff" opacity=".08"/>' +
        '<rect x="142" y="160" width="116" height="34" rx="8" fill="#1d1a19"/><rect x="186" y="150" width="28" height="14" rx="4" fill="#3a3533"/>';
    },
    canister: function (p, o) {
      var c = optColor(p, o, "#4A5157");
      return shadow(200, 434, 110) +
        '<rect x="130" y="200" width="140" height="230" rx="10" fill="' + c + '"/>' +
        '<rect x="130" y="200" width="30" height="230" rx="10" fill="#fff" opacity=".08"/>' +
        '<rect x="124" y="176" width="152" height="32" rx="8" fill="' + c + '"/><rect x="124" y="176" width="152" height="32" rx="8" fill="#000" opacity=".2"/>' +
        '<circle cx="200" cy="192" r="7" fill="#d9c7a7"/>' +
        '<rect x="160" y="300" width="80" height="40" rx="3" fill="#efe9df"/>' +
        '<text x="200" y="318" text-anchor="middle" font-family="' + MONO + '" font-size="8" fill="#2a2523">TORRÉFIÉ LE</text>' +
        '<text x="200" y="332" text-anchor="middle" font-family="' + MONO + '" font-size="9" fill="#2a2523">__ / __</text>';
    },
    filters: function () {
      var s = shadow(200, 432, 130);
      for (var i = 0; i < 5; i++) {
        var dx = (i - 2) * 16, dy = i * 6;
        s += '<path d="M' + (110 + dx) + ' ' + (190 + dy) + ' L' + (290 + dx) + ' ' + (190 + dy) + ' L' + (232 + dx) + ' ' + (410 + dy * 0.2) + ' L' + (168 + dx) + ' ' + (410 + dy * 0.2) + ' Z" fill="' + tint(KRAFT, -i * 6) + '" stroke="#8a6a44" stroke-opacity=".35"/>';
      }
      return s + '<path d="M200 214 L200 410" stroke="#8a6a44" stroke-opacity=".35"/>';
    },
    filtersSquare: function () {
      var s = shadow(200, 432, 130);
      for (var i = 0; i < 5; i++) {
        s += '<rect x="' + (110 + i * 8) + '" y="' + (190 + i * 10) + '" width="180" height="180" rx="4" transform="rotate(' + (i * 3 - 6) + ' 200 300)" fill="' + tint("#F4F1EC", -i * 5) + '" stroke="#b9b2a6"/>';
      }
      return s + '<path d="M150 260 L250 360" stroke="#b9b2a6"/>';
    },
    spoon: function () {
      return shadow(200, 434, 130) +
        '<rect x="96" y="356" width="200" height="14" rx="7" transform="rotate(-18 200 360)" fill="#B8913E"/>' +
        '<ellipse cx="294" cy="300" rx="44" ry="30" transform="rotate(-18 294 300)" fill="#C9A24C"/>' +
        '<ellipse cx="294" cy="300" rx="34" ry="21" transform="rotate(-18 294 300)" fill="#8f6c28" opacity=".6"/>' +
        '<ellipse cx="294" cy="296" rx="26" ry="14" transform="rotate(-18 294 300)" fill="' + COFFEE + '"/>';
    },
    box: function (p, o, dark) {
      var c = dark ? "#151515" : "#E6DCCB", ink = dark ? "#C9A86A" : "#2A2523";
      return shadow(200, 434, 160) +
        '<path d="M70 250 L330 250 L330 420 Q330 430 320 430 L80 430 Q70 430 70 420 Z" fill="' + c + '"/>' +
        '<path d="M60 220 L340 220 L340 262 L60 262 Z" fill="' + c + '"/><path d="M60 220 L340 220 L340 262 L60 262 Z" fill="#000" opacity=".12"/>' +
        '<rect x="70" y="262" width="260" height="8" fill="#000" opacity=".12"/>' +
        '<rect x="180" y="220" width="40" height="210" fill="' + (dark ? "#C9A86A" : "#9B2C25") + '" opacity=".9"/>' +
        '<rect x="110" y="300" width="60" height="80" fill="none" stroke="' + ink + '" stroke-opacity=".5"/>' +
        '<text x="140" y="336" text-anchor="middle" font-family="' + SANS + '" font-weight="700" font-size="7" letter-spacing="2" fill="' + ink + '">SILLAGE</text>' +
        '<text x="140" y="352" text-anchor="middle" font-family="' + SERIF + '" font-style="italic" font-size="11" fill="' + ink + '">coffret</text>';
    },
    boxDark: function (p, o) { return ART.box(p, o, true); },
    bundle: function (p) {
      var mini = function (x, y, sc, inner) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')">' + inner + '</g>'; };
      var dripper = ART.dripper({ options: { values: ["Blanc"] } }, "Blanc");
      var scale = ART.scale({});
      return mini(-50, 60, 0.75, scale) + mini(110, -30, 0.65, dripper) + mini(180, 60, 0.75, ART.filters({}));
    },
    bundle2: function () {
      var mini = function (x, y, sc, inner) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')">' + inner + '</g>'; };
      return mini(-40, 80, 0.72, ART.pitcher({})) + mini(120, 90, 0.72, ART.tamper({})) + mini(220, 110, 0.6, ART.shot({}));
    },
    giftcard: function (p, o) {
      var amount = o || (p.variants && p.variants[0].label) || "";
      return shadow(200, 420, 150) +
        '<g transform="rotate(-6 200 300)"><rect x="70" y="210" width="260" height="164" rx="14" fill="#1C1816"/>' +
        '<g fill="none" stroke="#C9A86A" stroke-opacity=".35">' + contours(77, 290, 330, 6, 14, 0.15) + '</g>' +
        '<text x="94" y="246" font-family="' + SANS + '" font-weight="700" font-size="9" letter-spacing="4" fill="#E9DCC6">SILLAGE</text>' +
        '<text x="94" y="300" font-family="' + SERIF + '" font-style="italic" font-size="26" fill="#E9DCC6">Carte cadeau</text>' +
        '<text x="94" y="350" font-family="' + MONO + '" font-size="18" fill="#C9A86A">' + esc(amount) + '</text></g>';
    },
    capsules: function (p) {
      var pal = bagPalette(p), s = shadow(200, 434, 160);
      s += '<rect x="90" y="150" width="220" height="150" rx="6" fill="' + pal[0] + '"/><rect x="90" y="150" width="220" height="150" rx="6" fill="#000" opacity=".1"/>' +
        '<rect x="120" y="176" width="160" height="96" fill="' + pal[1] + '"/>' +
        '<text x="200" y="200" text-anchor="middle" font-family="' + SANS + '" font-weight="700" font-size="8" letter-spacing="3" fill="' + pal[2] + '">SILLAGE</text>' +
        '<text x="200" y="232" text-anchor="middle" font-family="' + SERIF + '" font-style="italic" font-size="20" fill="' + pal[2] + '">' + esc((p.short || "").replace("Capsules ", "")) + '</text>' +
        '<text x="200" y="256" text-anchor="middle" font-family="' + MONO + '" font-size="7.5" letter-spacing="1" fill="' + pal[2] + '">CAPSULES COMPOSTABLES</text>';
      [[120, 360], [180, 380], [240, 360], [290, 390], [150, 400]].forEach(function (c, i) {
        s += '<g transform="translate(' + c[0] + ' ' + c[1] + ') rotate(' + (i * 17 - 20) + ')">' +
          '<path d="M-22 -16 L22 -16 L14 14 L-14 14 Z" fill="' + (i % 2 ? pal[0] : pal[3]) + '"/>' +
          '<ellipse cy="-16" rx="26" ry="6" fill="' + tint(i % 2 ? pal[0] : pal[3], 25) + '"/><ellipse cy="14" rx="14" ry="3" fill="#000" opacity=".25"/></g>';
      });
      return s;
    },
    pods: function () {
      var s = shadow(200, 432, 150);
      s += '<rect x="100" y="140" width="200" height="140" rx="4" fill="#E6DCCB"/><text x="200" y="200" text-anchor="middle" font-family="' + SANS + '" font-weight="700" font-size="8" letter-spacing="3" fill="#2A2523">SILLAGE</text>' +
        '<text x="200" y="232" text-anchor="middle" font-family="' + SERIF + '" font-style="italic" font-size="20" fill="#2A2523">Maison</text><text x="200" y="254" text-anchor="middle" font-family="' + MONO + '" font-size="7.5" fill="#2A2523">DOSETTES ESE 44 MM</text>';
      [[140, 350], [220, 370], [290, 340]].forEach(function (c) {
        s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="42" fill="#F3EEE6" stroke="#cfc4b2" stroke-dasharray="3 3"/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="28" fill="' + COFFEE + '" opacity=".85"/>';
      });
      return s;
    },
    dripbag: function () {
      var s = shadow(200, 432, 150);
      [[-60, -8, "#E6DCCB"], [0, 0, "#2F3B33"], [60, 8, "#6B2E24"]].forEach(function (b) {
        s += '<g transform="translate(' + (200 + b[0]) + ' 290) rotate(' + b[1] + ')"><rect x="-60" y="-120" width="120" height="240" rx="6" fill="' + b[2] + '"/>' +
          '<rect x="-60" y="-120" width="120" height="240" rx="6" fill="#000" opacity=".08"/><rect x="-40" y="-40" width="80" height="80" fill="#F4EFE6"/>' +
          '<text y="-6" text-anchor="middle" font-family="' + SANS + '" font-weight="700" font-size="6" letter-spacing="2" fill="#2A2523">SILLAGE</text>' +
          '<text y="14" text-anchor="middle" font-family="' + SERIF + '" font-style="italic" font-size="11" fill="#2A2523">drip</text></g>';
      });
      return s;
    },
    bottle: function () {
      var gl = uid("gl");
      return '<defs>' + glassG(gl) + '</defs>' + shadow(200, 434, 100) +
        '<path d="M176 110 L224 110 L224 170 Q270 190 270 240 L270 412 Q270 430 252 430 L148 430 Q130 430 130 412 L130 240 Q130 190 176 170 Z" fill="#2a160e"/>' +
        '<path d="M176 110 L224 110 L224 170 Q270 190 270 240 L270 412 Q270 430 252 430 L148 430 Q130 430 130 412 L130 240 Q130 190 176 170 Z" fill="url(#' + gl + ')"/>' +
        '<rect x="172" y="88" width="56" height="28" rx="4" fill="#C9A86A"/>' +
        '<rect x="146" y="270" width="108" height="110" fill="#EDE6D8"/><text x="200" y="296" text-anchor="middle" font-family="' + SANS + '" font-weight="700" font-size="7" letter-spacing="3" fill="#1C1816">SILLAGE</text>' +
        '<text x="200" y="330" text-anchor="middle" font-family="' + SERIF + '" font-style="italic" font-size="18" fill="#1C1816">Cold brew</text><text x="200" y="356" text-anchor="middle" font-family="' + MONO + '" font-size="7" fill="#1C1816">CONCENTRÉ · 500 ML</text>';
    },
    jar: function () {
      var gl = uid("gl");
      return '<defs>' + glassG(gl) + '</defs>' + shadow(200, 434, 110) +
        '<rect x="130" y="210" width="140" height="220" rx="18" fill="#4a2a18"/><rect x="130" y="210" width="140" height="220" rx="18" fill="url(#' + gl + ')"/>' +
        '<rect x="124" y="176" width="152" height="42" rx="8" fill="#1C1816"/>' +
        '<rect x="146" y="270" width="108" height="100" fill="#EDE6D8"/><text x="200" y="296" text-anchor="middle" font-family="' + SANS + '" font-weight="700" font-size="7" letter-spacing="3" fill="#1C1816">SILLAGE</text>' +
        '<text x="200" y="326" text-anchor="middle" font-family="' + SERIF + '" font-style="italic" font-size="16" fill="#1C1816">Instantané</text><text x="200" y="350" text-anchor="middle" font-family="' + MONO + '" font-size="7" fill="#1C1816">COLOMBIE HUILA</text>' +
        '<g transform="translate(300 380) rotate(30)"><rect x="-8" y="-46" width="16" height="92" rx="3" fill="#2F3B33"/></g>';
    }
  };

  function accessory(p, opt) {
    var fn = ART[p.art] || ART.box;
    return svgOpen(p.name) + fn(p, opt) + '</svg>';
  }

  function main(p, opt) {
    if (p.type === "cafe" && !p.art) return bag(p, opt);
    return accessory(p, opt);
  }


  /* =========================================================
     LOGO & PACKAGING
     Le logo : un grain de café dont la fente devient un sillage,
     prolongé par trois traits qui s’effacent, comme la trace
     d’un parfum ou l’onde derrière une barque.
     ========================================================= */
  function markPaths(ink, bg) {
    return '<g transform="rotate(-24)">' +
      '<path d="M0 -31 C 19 -31 26 -14 26 0 C 26 17 15 31 0 31 C -17 31 -26 16 -26 0 C -26 -15 -18 -31 0 -31 Z" fill="' + ink + '"/>' +
      '<path d="M-2 -27 C 9 -15 -11 -4 -2 6 C 6 14 -6 21 1 27" fill="none" stroke="' + bg + '" stroke-width="3.6" stroke-linecap="round"/>' +
      '</g>' +
      '<path d="M22 12 C 44 20 66 13 94 16" fill="none" stroke="' + ink + '" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M18 22 C 38 31 58 27 80 30" fill="none" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M12 31 C 30 40 46 38 64 41" fill="none" stroke="' + ink + '" stroke-width="1.8" stroke-linecap="round" opacity=".45"/>';
  }
  /* Logo seul (en-tête, pied de page) : hérite de la couleur du texte */
  function logoMark(cls) {
    return '<svg class="' + (cls || "mark") + '" viewBox="-60 -60 120 120" aria-hidden="true" focusable="false">' +
      '<circle r="56" fill="none" stroke="currentColor" stroke-width="3"/><circle r="47" fill="none" stroke="currentColor" stroke-width="1.2"/>' +
      '<g transform="translate(-22 -6) scale(.74)">' + markPaths("currentColor", "var(--bg)").replace('stroke="var(--bg)"', 'style="stroke:var(--bg)"') + '</g></svg>';
  }

  var PACK_COLORS = {
    "Afrique": "#9C4A2C", "Amérique centrale": "#2E5847", "Amérique du Sud": "#A06F24",
    "Asie & Pacifique": "#2C4565", "Caraïbes & îles": "#2A6662", "Assemblage": "#4E3324"
  };
  var CAT_COLORS = {
    "grands-crus": "#1E1B18", "especes-rares": "#56622B", "fermentations": "#652A47", "decafeines": "#4F5F6C", "assemblages": "#4E3324"
  };
  var CAT_LABEL = {
    "pures-origines": "Pure origine", "grands-crus": "Grand cru", "especes-rares": "Espèce rare",
    "fermentations": "Fermentation", "decafeines": "Décaféiné", "assemblages": "Assemblage"
  };
  var ROAST_TXT = { claire: "Claire", moyenne: "Moyenne", foncee: "Foncée" };

  function wakeLines(seed, w, y0, h) {
    var r = rng(seed), out = "";
    for (var i = 0; i < 7; i++) {
      var y = y0 + h * (0.15 + i * 0.12) + (r() - 0.5) * 10;
      var a = 18 + r() * 26, b = 10 + r() * 22;
      out += '<path d="M' + (-w) + ' ' + y.toFixed(1) + ' C ' + (-w * 0.35).toFixed(1) + ' ' + (y - a).toFixed(1) + ', ' + (w * 0.25).toFixed(1) + ' ' + (y + b).toFixed(1) + ', ' + w + ' ' + (y - 6).toFixed(1) + '" opacity="' + (0.34 - i * 0.035).toFixed(2) + '"/>';
    }
    return out;
  }

  function fitSize(text, maxW, maxSize, ratio) {
    return Math.max(46, Math.min(maxSize, Math.floor(maxW / (String(text).length * ratio))));
  }

  /* Sachet : vraie photo de sachet vierge + étiquette imprimée */
  function pack(p, weight, fmtAlt) {
    var id = uid("pk");
    var blend = p.continent === "Assemblage" || p.cat === "assemblages";
    var color = CAT_COLORS[p.cat] || PACK_COLORS[p.continent] || "#4E3324";
    var gold = p.cat === "grands-crus" ? "#C9A86A" : "#FFFFFF";
    var ink = "#1F1B17";
    var W = 300;
    var big = p.short || p.name;
    var eyebrow = blend ? "Assemblage maison" : p.country;
    var sub = blend ? p.country : String(p.region || "").split(",")[0];
    var bigLines = big.length > 15 ? wrap(big, 13) : [big];
    var longest = bigLines.reduce(function (a, b) { return a.length > b.length ? a : b; });
    var bigSize = fitSize(longest, 540, 104, 0.47);
    var roastN = p.roast === "claire" ? 1 : p.roast === "moyenne" ? 2 : 3;
    var proc = String(p.process || "").split(/[,(]/)[0].trim();
    if (proc.length > 20) proc = proc.slice(0, 19) + "…";
    var alt = p.alt ? fmtAlt(p.alt) : "Recette maison";
    var num = "N° " + String(hash(p.id) % 900 + 100);
    var two = bigLines.length > 1;

    var s = '<svg class="pack" viewBox="0 0 1200 1500" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" role="img" aria-label="Sachet ' + esc(p.name) + '" preserveAspectRatio="xMidYMid slice">';
    s += '<image href="assets/img/pack-base.jpg" xlink:href="assets/img/pack-base.jpg" x="0" y="0" width="1200" height="1500" preserveAspectRatio="xMidYMid slice"/>';
    s += '<defs><clipPath id="' + id + 'c"><rect x="' + (-W) + '" y="250" width="' + (2 * W) + '" height="372"/></clipPath>' +
      '<linearGradient id="' + id + 'l" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".05"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient></defs>';
    s += '<g transform="matrix(1 0 -0.046 1 530 168)" style="mix-blend-mode:multiply">';
    s += '<g transform="translate(-30 46) scale(1.05)">' + markPaths(ink, "#FFFFFF") + '</g>';
    s += '<text x="0" y="160" text-anchor="middle" font-family="' + SERIF + '" font-weight="600" font-size="62" letter-spacing="17" fill="' + ink + '">SILLAGE</text>';
    s += '<text x="0" y="198" text-anchor="middle" font-family="' + SANS + '" font-size="15" letter-spacing="6.5" fill="' + ink + '" opacity=".75">MAISON DE TORRÉFACTION</text>';
    s += '<rect x="' + (-W) + '" y="250" width="' + (2 * W) + '" height="372" fill="' + color + '"/>';
    s += '<g clip-path="url(#' + id + 'c)" fill="none" stroke="#FFFFFF" stroke-width="2">' + wakeLines(hash(p.id), W + 20, 250, 372) + '</g>';
    s += '<text x="0" y="314" text-anchor="middle" font-family="' + SANS + '" font-size="17" letter-spacing="7" fill="' + gold + '">' + esc((CAT_LABEL[p.cat] || "Café de spécialité").toUpperCase()) + '</text>';
    var ty = two ? 410 : 448;
    bigLines.forEach(function (l, i) {
      s += '<text x="0" y="' + (ty + i * bigSize * 0.98) + '" text-anchor="middle" font-family="' + SERIF + '" font-style="italic" font-weight="500" font-size="' + bigSize + '" fill="#FFFFFF">' + esc(l) + '</text>';
    });
    s += '<text x="0" y="' + (two ? 560 : 520) + '" text-anchor="middle" font-family="' + SANS + '" font-size="21" letter-spacing="4.5" fill="#FFFFFF" opacity=".92">' + esc(String(eyebrow).toUpperCase()) + '</text>';
    s += '<text x="0" y="' + (two ? 594 : 556) + '" text-anchor="middle" font-family="' + SERIF + '" font-style="italic" font-size="25" fill="#FFFFFF" opacity=".85">' + esc(sub) + '</text>';
    s += '<text x="0" y="690" text-anchor="middle" font-family="' + SERIF + '" font-style="italic" font-size="36" fill="' + ink + '">' + esc((p.notes || []).join(" · ")) + '</text>';
    s += '<line x1="' + (-W) + '" x2="' + W + '" y1="730" y2="730" stroke="' + ink + '" stroke-opacity=".35" stroke-width="1.5"/>';
    var cols = [["ALTITUDE", alt], ["PROCÉDÉ", proc], ["TORRÉFACTION", ROAST_TXT[p.roast] || ""]];
    cols.forEach(function (c, i) {
      var x = -W + i * 200;
      s += '<text x="' + x + '" y="772" font-family="' + SANS + '" font-size="14" letter-spacing="3.5" fill="' + ink + '" opacity=".6">' + c[0] + '</text>';
      s += '<text x="' + x + '" y="806" font-family="' + SANS + '" font-size="21" fill="' + ink + '">' + esc(c[1]) + '</text>';
    });
    for (var d = 0; d < 3; d++) {
      s += '<circle cx="' + (-W + 400 + 98 + d * 18) + '" cy="799" r="6" fill="' + (d < roastN ? ink : "none") + '" stroke="' + ink + '" stroke-width="1.6"/>';
    }
    s += '<line x1="' + (-W) + '" x2="' + W + '" y1="838" y2="838" stroke="' + ink + '" stroke-opacity=".35" stroke-width="1.5"/>';
    s += '<text x="' + (-W) + '" y="884" font-family="' + SERIF + '" font-weight="600" font-size="34" fill="' + ink + '">' + esc(String(weight || "")) + '</text>';
    s += '<text x="' + W + '" y="880" text-anchor="end" font-family="' + SANS + '" font-size="15" letter-spacing="3" fill="' + ink + '" opacity=".6">' + num + (p.score ? " · SCA " + String(p.score).replace(".", ",") : "") + '</text>';
    s += '</g>';
    s += '<rect x="70" y="90" width="860" height="1150" fill="url(#' + id + 'l)" style="mix-blend-mode:multiply" opacity=".9"/>';
    s += '</svg>';
    return s;
  }

  window.SILLAGE_VISUALS = {
    main: main, bag: bag, beans: beans, originCard: originCard, accessory: accessory, hash: hash,
    pack: pack, logoMark: logoMark
  };
})();
