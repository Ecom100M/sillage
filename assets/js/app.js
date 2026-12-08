/* =========================================================
   SILLAGE — Application
   Site monopage sans dépendance : routage par ancre (#),
   catalogue filtrable, fiches produits, panier persistant,
   tunnel de commande.
   ========================================================= */
(function () {
  "use strict";

  const D = window.SILLAGE_DATA;
  const V = window.SILLAGE_VISUALS;
  const PRODUCTS = D.PRODUCTS;
  const BY_ID = Object.create(null);
  PRODUCTS.forEach((p) => { BY_ID[p.id] = p; });
  const CAT = Object.create(null);
  D.CATEGORIES.forEach((c) => { CAT[c.id] = c; });
  const COFFEES = PRODUCTS.filter((p) => p.type === "cafe");
  const COFFEE_CATS = D.CATEGORIES.filter((c) => c.kind === "cafe");
  /* Identité légale de l'éditeur (micro-entreprise). */
  const LEGAL = {
    brand: "Sillage",
    owner: "Quentin Amaro, entrepreneur individuel (EI)",
    ownerShort: "Quentin Amaro EI",
    address: "16 rue Sœur Bouvier, 69005 Lyon, France",
    rcs: "RCS [ville et numéro à compléter]",
    siren: "[à compléter]",
    siret: "[à compléter]",
    vat: "TVA non applicable, art. 293 B du CGI",
    email: "bonjour@sillage-cafe.com",
    phone: "06 21 43 99 13", phoneIntl: "+33621439913",
    host: "GitHub, Inc. (service GitHub Pages), 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis · Téléphone : +1 877 448 4820 · github.com",
    mediator: "[médiateur à compléter : nom, adresse et site internet].",
    updated: "8 décembre 2026"
  };
  const FREE_CENTS = D.FREE_SHIPPING * 100;
  const CONTINENTS = { "Afrique": "Afrique", "Amérique centrale": "Amérique centrale", "Amérique du Sud": "Amérique du Sud", "Asie & Pacifique": "Asie & Pacifique", "Caraïbes & îles": "Caraïbes & îles", "Assemblage": "Assemblages" };
  const METHOD_LABELS = {};
  Object.keys(D.METHODS).forEach((k) => { METHOD_LABELS[k] = D.METHODS[k].name; });
  const SHIPPING = {
    colissimo: { name: "Colissimo à domicile", eta: "48 h après expédition", price: 490, freeOk: true },
    relais: { name: "Point relais", eta: "3 à 4 jours ouvrés", price: 390, freeOk: true },
    express: { name: "Express Chronopost", eta: "Livré le lendemain avant 13 h", price: 990, freeOk: false, reduced: 590 }
  };

  /* ---------- Utilitaires ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const cents = (x) => Math.round(Number(x) * 100);
  const money = (c) => (c / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
  const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const nf = (n) => Number(n).toLocaleString("fr-FR");
  const fmtAlt = (a) => (a ? nf(a[0]) + " – " + nf(a[1]) + " m" : "—");
  const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const tile = (p) => "tile-" + ((V.hash(p.id) % 6) + 1);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  const store = {
    get(k, fb) { try { const v = window.localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } },
    set(k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage indisponible : on continue en mémoire */ } }
  };

  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    bag: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    menu: '<path d="M3 7h18M3 12h18M3 17h18"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    flame: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 1.5 1 2 2 3 3 .5-2 0-4 0-6Z"/>',
    repeat: '<path d="M4 9a7 7 0 0 1 12-3l2 2M20 15a7 7 0 0 1-12 3l-2-2"/><path d="M18 4v4h-4M6 20v-4h4"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    gift: '<rect x="3" y="8" width="18" height="13" rx="1"/><path d="M3 12h18M12 8v13M12 8S10 3 7.5 4.5 9 8 12 8Zm0 0s2-5 4.5-3.5S15 8 12 8Z"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    leaf: '<path d="M5 19C5 10 11 5 20 4c0 9-5 15-14 15Zm0 0 7-7"/>',
    back: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    check: '<path d="m5 12 5 5L20 7"/>'
  };
  const icon = (n) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || "") + "</svg>";

  function nextRoast() {
    const d = new Date();
    for (let i = 0; i < 8; i++) {
      const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
      const wd = t.getDay();
      if ((wd === 2 || wd === 5) && (i > 0 || d.getHours() < 9)) {
        return t.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
      }
    }
    return "mardi";
  }

  /* ---------- Produits : aides d’affichage ---------- */
  function shortProcess(p) { return (p.process || "").split(/[,(]/)[0].trim(); }
  function eyebrow(p) {
    if (p.type === "acc") {
      const c = CAT[p.cat];
      const s = c && c.subs.find((x) => x.id === p.sub);
      return s ? s.name : c ? c.name : "";
    }
    if (p.cat === "assemblages") return "Assemblage · " + D.ROASTS[p.roast];
    if (p.cat === "formats") return CAT.formats.subs.find((s) => s.id === p.sub).name;
    return p.country + " · " + shortProcess(p);
  }
  function notesLine(p) {
    if (p.type === "cafe") return p.notes.join(" · ");
    if (p.contents) return p.contents.length + " éléments · " + (p.specs && p.specs[0] ? p.specs[0][1] : "");
    return (p.specs || []).slice(0, 2).map((s) => s[1]).join(" · ");
  }
  const IMG = "assets/img/";
  const OPT_IMG = {
    "dripper-ceramique": { "Sable": "opt-dripper-sable", "Noir": "opt-dripper-noir" },
    "cafetiere-piston": { "Noir mat": "opt-piston-noir" },
    "bouilloire-col-cygne": { "Inox": "opt-bouilloire-inox" },
    "tasses-espresso": { "Sable": "opt-tasses-sable", "Ardoise": "opt-tasses-ardoise" }
  };
  const BEANS = { claire: 6, moyenne: 13, foncee: 5 };
  function photo(name, alt, eager) {
    return `<img src="${IMG}${name}.jpg" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  }
  function beansName(p) {
    const g = BEANS[p.roast] ? p.roast : "moyenne";
    return "beans-" + g + "-" + ((V.hash(p.id + "b") % BEANS[g]) + 1);
  }
  const BRANDED = new Set(["coffret-decouverte", "coffret-grands-crus", "carte-cadeau", "boite-conservation"]);
  function isBranded(p) { return p.type === "cafe" || BRANDED.has(p.id); }
  function mainArt(p, variantIdx, opt, eager) {
    if (isBranded(p)) return photo("pack/" + p.id, p.name, eager);
    const o = opt || (p.options ? p.options.values[0] : "");
    const alt = OPT_IMG[p.id] && OPT_IMG[p.id][o];
    return photo(alt || p.id, p.name + (alt ? " — " + o : ""), eager);
  }
  function altArt(p) {
    if (p.type === "cafe") return photo(beansName(p), "Grains de café — " + p.name);
    const keys = OPT_IMG[p.id] ? Object.keys(OPT_IMG[p.id]) : [];
    return keys.length ? photo(OPT_IMG[p.id][keys[0]], p.name + " — " + keys[0]) : "";
  }
  function hasAlt(p) { return p.type === "cafe" || !!OPT_IMG[p.id]; }
  function unitCents(p, v, sub) {
    const base = cents(p.variants[v].price);
    return sub ? Math.round(base * (1 - D.SUB_DISCOUNT)) : base;
  }
  function canSubscribe(p) { return p.type === "cafe" || !!p.subscribable; }

  function card(p) {
    const v0 = p.variants[0];
    const multi = p.variants.length > 1;
    const tagCls = "tag";
    return `<article class="card${hasAlt(p) ? " has-alt" : ""}" data-alt="${p.id}">
      <a class="card-media ${tile(p)}" href="#produit-${p.id}" tabindex="-1" aria-hidden="true">
        ${p.badge ? `<span class="${tagCls}">${esc(p.badge)}</span>` : ""}
        <div class="img a">${mainArt(p, 0)}</div>
        <div class="img b"></div>
      </a>
      <div class="card-body">
        <p class="card-eyebrow">${esc(eyebrow(p))}</p>
        <h3><a href="#produit-${p.id}">${esc(p.name)}</a></h3>
        <p class="card-notes">${esc(notesLine(p))}</p>
        <div class="card-foot">
          <span class="price">${multi ? "dès " : ""}${money(cents(v0.price))}${p.compareAt ? `<s>${money(cents(p.compareAt))}</s>` : ""}</span>
          <button class="quick-add" type="button" data-action="quick-add" data-id="${p.id}" aria-label="Ajouter ${esc(p.name)} au panier">Ajouter</button>
        </div>
      </div>
    </article>`;
  }
  function meter(n) { let s = ""; for (let i = 1; i <= 5; i++) s += `<i class="${i <= n ? "on" : ""}"></i>`; return s; }

  /* =========================================================
     PANIER
     ========================================================= */
  const state = {
    cart: sanitizeCart(store.get("sillage-cart", null)),
    ship: "colissimo",
    lastOrder: null,
    searchQ: "",
    preset: null
  };
  function sanitizeCart(c) {
    const out = { items: [], promo: "", gift: false };
    if (!c || !Array.isArray(c.items)) return out;
    c.items.forEach((it) => {
      const p = BY_ID[it.id];
      if (!p || !p.variants[it.v]) return;
      const q = clamp(parseInt(it.q, 10) || 1, 1, 99);
      out.items.push({ key: it.key || lineKey(it), id: it.id, v: it.v, g: p.grind ? (it.g || "grains") : "", s: canSubscribe(p) ? (Number(it.s) || 0) : 0, o: it.o || "", q: q });
    });
    out.promo = D.PROMOS[c.promo] ? c.promo : "";
    out.gift = !!c.gift;
    return out;
  }
  function lineKey(it) { return [it.id, it.v, it.g || "", it.s || 0, it.o || ""].join("|"); }
  function saveCart() { store.set("sillage-cart", state.cart); }

  function addToCart(o) {
    const p = BY_ID[o.id];
    if (!p) return;
    const it = { id: p.id, v: o.v || 0, g: p.grind ? (o.g || "grains") : "", s: canSubscribe(p) ? (o.s || 0) : 0, o: o.o || (p.options ? p.options.values[0] : ""), q: clamp(o.q || 1, 1, 99) };
    it.key = lineKey(it);
    const ex = state.cart.items.find((x) => x.key === it.key);
    if (ex) ex.q = clamp(ex.q + it.q, 1, 99);
    else state.cart.items.push(it);
    saveCart();
    cartChanged(true);
  }
  function setQty(key, q) {
    const it = state.cart.items.find((x) => x.key === key);
    if (!it) return;
    if (q <= 0) state.cart.items = state.cart.items.filter((x) => x.key !== key);
    else it.q = clamp(q, 1, 99);
    saveCart();
    cartChanged(false);
  }
  function totals(shipMethod) {
    let sub = 0, count = 0;
    state.cart.items.forEach((it) => {
      const p = BY_ID[it.id];
      sub += unitCents(p, it.v, it.s) * it.q;
      count += it.q;
    });
    const promo = D.PROMOS[state.cart.promo];
    const discount = promo ? Math.round(sub * promo.rate) : 0;
    const after = sub - discount;
    const free = after >= FREE_CENTS;
    const gift = state.cart.gift && count > 0 ? 390 : 0;
    let ship = null;
    if (shipMethod && count > 0) {
      const m = SHIPPING[shipMethod];
      ship = free ? (m.freeOk ? 0 : m.reduced) : m.price;
    }
    return { sub, discount, after, free, gift, ship, count, remaining: Math.max(0, FREE_CENTS - after), total: after + gift + (ship || 0), promo };
  }
  function lineMeta(it) {
    const p = BY_ID[it.id];
    const parts = [];
    if (p.variants.length > 1 || p.type === "cafe") parts.push(p.variants[it.v].label);
    if (it.g) parts.push("Mouture : " + D.GRINDS.find((g) => g.id === it.g).name);
    if (it.o) parts.push(p.options ? p.options.label + " : " + it.o : it.o);
    if (it.s) parts.push("Abonnement · toutes les " + it.s + " semaines (−10 %)");
    return parts;
  }
  function linesHTML() {
    return state.cart.items.map((it) => {
      const p = BY_ID[it.id];
      const unit = unitCents(p, it.v, it.s);
      return `<div class="line-item">
        <a class="thumb ${tile(p)}" href="#produit-${p.id}" aria-hidden="true" tabindex="-1">${mainArt(p, it.v, it.o)}</a>
        <div>
          <h4><a href="#produit-${p.id}">${esc(p.name)}</a></h4>
          <div class="meta">${lineMeta(it).map((m) => `<span>${esc(m)}</span>`).join("")}</div>
          <div class="qty qty--sm">
            <button type="button" data-action="line-qty" data-key="${esc(it.key)}" data-d="-1" aria-label="Retirer un exemplaire de ${esc(p.name)}">−</button>
            <input type="number" min="1" max="99" value="${it.q}" data-line="${esc(it.key)}" aria-label="Quantité de ${esc(p.name)}">
            <button type="button" data-action="line-qty" data-key="${esc(it.key)}" data-d="1" aria-label="Ajouter un exemplaire de ${esc(p.name)}">+</button>
          </div>
        </div>
        <div class="right">
          <span class="price">${money(unit * it.q)}</span>
          <button class="remove" type="button" data-action="line-remove" data-key="${esc(it.key)}">Retirer</button>
        </div>
      </div>`;
    }).join("");
  }
  function shipBarHTML(t) {
    const pct = clamp(Math.round((t.after / FREE_CENTS) * 100), 0, 100);
    const txt = t.free ? `${icon("check")} <strong>La livraison vous est offerte.</strong>` : `Plus que <strong>${money(t.remaining)}</strong> pour profiter de la livraison offerte.`;
    return `<div class="ship-bar"><p>${txt}</p><div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Progression vers la livraison offerte"><div class="fill" style="width:${pct}%"></div></div></div>`;
  }
  function totalsHTML(t, withShip) {
    let shipTxt;
    if (withShip) shipTxt = t.ship === 0 ? "Offerte" : money(t.ship);
    else shipTxt = t.free ? "Offerte" : "Calculée à l’étape suivante";
    return `<div class="totals">
      <div><span>Sous-total</span><span class="price">${money(t.sub)}</span></div>
      ${t.discount ? `<div class="disc"><span>${esc(t.promo.label)} <button class="remove" type="button" data-action="remove-promo">retirer</button></span><span class="price">−${money(t.discount)}</span></div>` : ""}
      ${t.gift ? `<div><span>Emballage cadeau</span><span class="price">${money(t.gift)}</span></div>` : ""}
      <div><span>Livraison</span><span class="price">${shipTxt}</span></div>
      <div class="grand"><span>${withShip ? "Total" : "Total estimé"}</span><span class="price">${money(t.total)}</span></div>
      <p class="vat-note">TVA non applicable, art. 293 B du CGI</p>
    </div>`;
  }
  function upsellHTML() {
    const inCart = new Set(state.cart.items.map((i) => i.id));
    const methods = new Set();
    state.cart.items.forEach((i) => { const p = BY_ID[i.id]; (p.methods || []).forEach((m) => methods.add(m)); });
    const ids = [];
    methods.forEach((m) => (D.PAIRINGS[m] || []).forEach((id) => ids.push(id)));
    ["filtres-coniques", "boite-conservation", "drip-bags-decouverte", "cuillere-doseuse", "capsules-velours", "tasses-espresso"].forEach((id) => ids.push(id));
    const picks = [];
    ids.forEach((id) => {
      const p = BY_ID[id];
      if (p && !inCart.has(id) && !picks.includes(p) && cents(p.variants[0].price) <= 4500) picks.push(p);
    });
    if (!picks.length) return "";
    return `<div class="upsell"><h3>Complétez votre rituel</h3>${picks.slice(0, 3).map((p) => `
      <div class="upsell-item">
        <a class="thumb ${tile(p)}" href="#produit-${p.id}" tabindex="-1" aria-hidden="true">${mainArt(p, 0)}</a>
        <div><a href="#produit-${p.id}"><strong>${esc(p.name)}</strong></a><span class="price">${money(cents(p.variants[0].price))}</span></div>
        <button class="quick-add" type="button" data-action="quick-add" data-id="${p.id}" data-stay="1" aria-label="Ajouter ${esc(p.name)} au panier">${icon("plus")}</button>
      </div>`).join("")}</div>`;
  }
  function renderDrawer() {
    const t = totals();
    const el = $("#cart-drawer");
    const empty = !state.cart.items.length;
    el.innerHTML = `
      <div class="drawer-head"><h2 id="cart-title">Panier <span class="mono" style="font-size:1rem">(${t.count})</span></h2>
        <button class="icon-btn" type="button" data-action="close" aria-label="Fermer le panier">${icon("close")}</button></div>
      <div class="drawer-body">
        ${empty ? `<div class="empty"><p class="display" style="font-size:1.6rem">Votre panier est vide.</p><p class="lead">Laissez-vous guider : trois questions suffisent pour trouver votre café.</p><a class="btn" href="#trouver-mon-cafe">Trouver mon café</a><a class="link" href="#boutique">Voir tous les cafés</a></div>`
        : shipBarHTML(t) + linesHTML() + upsellHTML()}
      </div>
      ${empty ? "" : `<div class="drawer-foot">
        <label class="toggle-line"><input type="checkbox" id="gift-drawer" data-gift ${state.cart.gift ? "checked" : ""}> ${icon("gift").replace('aria-hidden="true"', 'aria-hidden="true" style="width:18px;height:18px"')} Emballage cadeau avec message (+3,90 €)</label>
        ${totalsHTML(t, false)}
        <a class="btn btn--accent btn--block" href="#commande">Commander · ${money(t.total)}</a>
        <a class="link" href="#panier" style="justify-self:center">Voir le panier détaillé</a>
      </div>`}`;
  }
  function updateBadge(bump) {
    const n = totals().count;
    $$("[data-cart-count]").forEach((b) => {
      b.textContent = n;
      b.hidden = n === 0;
      if (bump) { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
    });
    const btn = $("#cart-btn");
    if (btn) btn.setAttribute("aria-label", "Panier, " + n + " article" + (n > 1 ? "s" : ""));
  }
  function cartChanged(bump) {
    renderDrawer();
    updateBadge(bump);
    const cp = $("#cart-page");
    if (cp) cp.innerHTML = cartPageInner();
    const cs = $("#checkout-summary");
    if (cs) {
      if (!state.cart.items.length) route();
      else {
        cs.innerHTML = checkoutSummaryInner();
        const so = $("#ship-opts");
        if (so) so.innerHTML = "<legend>Livraison</legend>" + shipOptsHTML();
      }
    }
  }

  /* =========================================================
     SURCOUCHES (tiroirs, recherche, filtres mobiles)
     ========================================================= */
  let openEl = null, lastFocus = null;
  function openOverlay(el, focusSel) {
    if (openEl && openEl !== el) closeOverlays(true);
    lastFocus = document.activeElement;
    openEl = el;
    if (el.closest("#main")) $("#main").classList.remove("route-enter");
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
    $("#scrim").classList.add("open");
    document.documentElement.classList.add("locked");
    const f = (focusSel && $(focusSel, el)) || $("button, a[href], input, select", el);
    if (f) setTimeout(() => f.focus({ preventScroll: true }), 60);
  }
  function closeOverlays(keepFocus) {
    $$(".drawer.open, .search-panel.open, .filters.open").forEach((el) => {
      el.classList.remove("open");
      if (el.hasAttribute("aria-hidden")) el.setAttribute("aria-hidden", "true");
    });
    $("#scrim").classList.remove("open");
    document.documentElement.classList.remove("locked");
    if (!keepFocus && openEl && lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    openEl = null;
  }
  function openCart() { renderDrawer(); openOverlay($("#cart-drawer")); }
  function trapTab(e) {
    if (!openEl || e.key !== "Tab") return;
    const f = $$('a[href], button:not([disabled]), input:not([disabled]), select, textarea, summary, [tabindex]:not([tabindex="-1"])', openEl).filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  let toastTimer = null;
  function toast(msg, actionLabel, action) {
    const z = $("#toasts");
    z.innerHTML = `<div class="toast" role="status"><span>${msg}</span>${actionLabel ? `<button type="button" data-action="${action}">${esc(actionLabel)}</button>` : ""}</div>`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { z.innerHTML = ""; }, 4200);
  }

  /* ---------- Recherche ---------- */
  function searchProducts(q) {
    const tokens = norm(q).split(/\s+/).filter(Boolean);
    if (!tokens.length) return [];
    return PRODUCTS.filter((p) => {
      const hay = norm([p.name, p.country, p.region, p.variety, p.process, (p.notes || []).join(" "), CAT[p.cat].name, p.desc, p.species && D.SPECIES[p.species], D.FAMILIES[p.family]].join(" "));
      return tokens.every((t) => hay.includes(t));
    });
  }
  function renderSearchResults() {
    const q = $("#search-input").value;
    const box = $("#search-results");
    if (!q.trim()) {
      box.innerHTML = `<p class="eyebrow">Recherches fréquentes</p><div class="chips">${["Éthiopie", "Espresso", "Décaféiné", "Geisha", "Nature", "Moulin", "Capsules", "Coffret"].map((s) => `<button class="chip" type="button" data-action="search-suggest" data-v="${esc(s)}">${esc(s)}</button>`).join("")}</div>`;
      return;
    }
    const res = searchProducts(q);
    if (!res.length) {
      box.innerHTML = `<p>Aucun résultat pour « ${esc(q)} ». Essayez un pays, un arôme (chocolat, fruits rouges…) ou une méthode.</p>`;
      return;
    }
    box.innerHTML = `<p class="eyebrow">${res.length} résultat${res.length > 1 ? "s" : ""}</p>` + res.slice(0, 6).map((p) => `
      <a class="search-hit" href="#produit-${p.id}">
        <span class="thumb ${tile(p)}">${mainArt(p, 0)}</span>
        <span><strong>${esc(p.name)}</strong><small>${esc(eyebrow(p))} · ${esc(notesLine(p))}</small></span>
        <span class="price">${money(cents(p.variants[0].price))}</span>
      </a>`).join("") + (res.length > 6 ? `<button class="btn btn--ghost btn--sm" type="button" data-action="search-all" style="justify-self:start">Voir les ${res.length} résultats</button>` : "");
  }

  /* =========================================================
     EN-TÊTE, MENUS, PIED DE PAGE
     ========================================================= */
  function megaCafes() {
    const po = CAT["pures-origines"], as = CAT.assemblages, fo = CAT.formats;
    const li = (href, txt) => `<li><a href="${href}">${esc(txt)}</a></li>`;
    return `<div class="mega" role="region" aria-label="Menu des cafés"><div class="wrap">
      <div><h4>Pures origines</h4><ul>${li("#categorie-pures-origines", "Toutes les origines")}${po.subs.map((s) => li("#categorie-pures-origines--" + s.id, s.name)).join("")}</ul></div>
      <div><h4>Assemblages</h4><ul>${li("#categorie-assemblages", "Tous les assemblages")}${as.subs.map((s) => li("#categorie-assemblages--" + s.id, s.name)).join("")}</ul></div>
      <div><h4>Spécialités</h4><ul>${["grands-crus", "especes-rares", "fermentations", "decafeines"].map((c) => li("#categorie-" + c, CAT[c].name)).join("")}</ul></div>
      <div><h4>Formats</h4><ul>${li("#categorie-formats", "Tous les formats")}${fo.subs.map((s) => li("#categorie-formats--" + s.id, s.name)).join("")}</ul></div>
      <a class="mega-feature" href="#trouver-mon-cafe">${photo("pack/brand-mega", "Trois cafés Sillage")}<span>Trouvez votre café en trois questions<small>Faire le test</small></span></a>
    </div></div>`;
  }
  function megaAcc() {
    const ac = CAT.accessoires;
    const li = (href, txt) => `<li><a href="${href}">${esc(txt)}</a></li>`;
    const byS = (s) => PRODUCTS.filter((p) => p.cat === "accessoires" && p.sub === s).slice(0, 4);
    return `<div class="mega" role="region" aria-label="Menu des accessoires"><div class="wrap">
      ${ac.subs.slice(0, 3).map((s) => `<div><h4>${esc(s.name)}</h4><ul>${byS(s.id).map((p) => li("#produit-" + p.id, p.name)).join("")}${li("#categorie-accessoires--" + s.id, "Tout voir →")}</ul></div>`).join("")}
      <div><h4>Service & cadeaux</h4><ul>${li("#categorie-accessoires--service", "Tasses & service")}${li("#categorie-accessoires--conservation", "Conservation & consommables")}${li("#categorie-coffrets", "Coffrets & rituels")}${li("#produit-carte-cadeau", "Carte cadeau")}</ul></div>
      <a class="mega-feature" href="#produit-rituel-filtre">${photo("rituel-filtre", "Café filtre préparé sur une balance")}<span>Le coffret Rituel filtre<small>Découvrir · −16,80 €</small></span></a>
    </div></div>`;
  }
  function renderChrome() {
    $("#announce").innerHTML = `<div class="wrap"><span>Livraison offerte dès ${D.FREE_SHIPPING} € · Prochaine torréfaction : ${esc(nextRoast())}</span><span>Abonnement −10 %, sans engagement</span><span>Code BIENVENUE10 : −10 % sur la première commande</span></div>`;
    $("#header").innerHTML = `<div class="wrap">
      <button class="icon-btn menu-btn" type="button" data-action="open-menu" aria-label="Ouvrir le menu">${icon("menu")}</button>
      <a class="logo" href="#accueil" aria-label="Sillage, accueil">${V.logoMark("mark")}<span class="logo-text">SILLAGE<small>TORRÉFACTEUR</small></span></a>
      <nav class="nav" aria-label="Navigation principale">
        <div class="nav-item"><a class="nav-link" data-nav="cafes" href="#boutique">Cafés ${icon("chevron")}</a>${megaCafes()}</div>
        <div class="nav-item"><a class="nav-link" data-nav="accessoires" href="#categorie-accessoires">Accessoires ${icon("chevron")}</a>${megaAcc()}</div>
        <div class="nav-item"><a class="nav-link" data-nav="coffrets" href="#categorie-coffrets">Coffrets</a></div>
        <div class="nav-item"><a class="nav-link" data-nav="abonnement" href="#abonnement">Abonnement</a></div>
        <div class="nav-item"><a class="nav-link" data-nav="guide" href="#guide">Le guide</a></div>
      </nav>
      <div class="header-tools">
        <button class="icon-btn" type="button" data-action="open-search" aria-label="Rechercher">${icon("search")}</button>
        <button class="icon-btn" type="button" data-action="open-cart" id="cart-btn" aria-label="Panier">${icon("bag")}<span class="badge-count" data-cart-count hidden>0</span></button>
      </div></div>`;
    const sub = (c) => CAT[c].subs.map((s) => `<li><a href="#categorie-${c}--${s.id}">${esc(s.name)}</a></li>`).join("");
    $("#menu-drawer").innerHTML = `<div class="drawer-head"><span class="logo" style="justify-self:start">${V.logoMark("mark")}<span class="logo-text">SILLAGE</span></span><button class="icon-btn" type="button" data-action="close" aria-label="Fermer le menu">${icon("close")}</button></div>
      <div class="drawer-body"><nav class="mobile-nav" aria-label="Navigation mobile">
        <details><summary>Cafés</summary><ul><li><a href="#boutique">Tous les cafés</a></li>${COFFEE_CATS.map((c) => `<li><a href="#categorie-${c.id}">${esc(c.name)}</a></li>`).join("")}</ul></details>
        <details><summary>Accessoires</summary><ul><li><a href="#categorie-accessoires">Tous les accessoires</a></li>${sub("accessoires")}</ul></details>
        <a href="#categorie-coffrets">Coffrets & cadeaux</a>
        <a href="#abonnement">Abonnement</a>
        <a href="#trouver-mon-cafe">Trouver mon café</a>
        <a href="#guide">Le guide du café</a>
        <a href="#maison">La maison</a>
      </nav></div>
      <div class="drawer-foot"><a class="link" href="#contact">Contact</a><a class="link" href="#faq">Questions fréquentes</a></div>`;
    $("#footer").innerHTML = `<div class="wrap">
      <div class="footer-motto"><p class="footer-motto-big">Laisser une trace.</p><p class="footer-motto-sub">Chaque tasse garde le souvenir de son origine.</p></div>
      <div class="footer-top">
        <div class="footer-brand"><a class="logo" href="#accueil" aria-label="Sillage, accueil">${V.logoMark("mark")}<span class="logo-text">SILLAGE<small>TORRÉFACTEUR</small></span></a><p>Cafés de spécialité de toutes origines, torréfiés à Lyon en petits lots, et les objets de leur rituel.</p></div>
        <div><h4>La carte</h4><ul>${COFFEE_CATS.filter((c) => c.id !== "formats").map((c) => `<li><a href="#categorie-${c.id}">${esc(c.name)}</a></li>`).join("")}<li><a href="#categorie-coffrets">Coffrets</a></li><li><a href="#categorie-accessoires">Accessoires</a></li></ul></div>
        <div><h4>Informations</h4><ul><li><a href="#maison">Notre démarche</a></li><li><a href="#boutique">Tout le catalogue</a></li><li><a href="#mentions">Mentions légales</a></li><li><a href="#cgv">Conditions générales de vente</a></li><li><a href="#confidentialite">Confidentialité et cookies</a></li></ul></div>
        <div><h4>Service client</h4><ul><li><a href="#livraison">Livraison</a></li><li><a href="#retours">Retours et échanges</a></li><li><a href="#retractation">Formulaire de rétractation</a></li><li><a href="#faq">Questions fréquentes</a></li><li><a href="#contact">Contact</a></li><li><a href="mailto:${LEGAL.email}">${LEGAL.email}</a></li><li><a href="tel:${LEGAL.phoneIntl}">${LEGAL.phone}</a></li></ul></div>
      </div>
      <div class="footer-bottom">
        <div class="footer-legal"><span>© ${new Date().getFullYear()} Sillage, maison de torréfaction</span><span>${LEGAL.owner} · ${LEGAL.address}</span><span>SIRET ${LEGAL.siret} · ${LEGAL.rcs} · ${LEGAL.vat}</span></div>
        <ul class="pay-chips" aria-label="Moyens de paiement acceptés"><li>Visa</li><li>Mastercard</li><li>CB</li><li>Apple Pay</li></ul>
      </div>
    </div>`;
    syncThemeIcon();
  }

  /* ---------- Thème ---------- */
  function effectiveDark() {
    const t = document.documentElement.getAttribute("data-theme");
    if (t) return t === "dark";
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function syncThemeIcon() {
    const b = $("#theme-btn");
    if (!b) return;
    const dark = effectiveDark();
    b.innerHTML = icon(dark ? "sun" : "moon");
    b.setAttribute("aria-label", dark ? "Passer en thème clair" : "Passer en thème sombre");
  }
  function toggleTheme() {
    const next = effectiveDark() ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    store.set("sillage-theme", next);
    syncThemeIcon();
  }

  /* =========================================================
     VUES
     ========================================================= */
  function crumbs(list) {
    return `<nav class="crumbs" aria-label="Fil d’Ariane">${list.map((c, i) => (i < list.length - 1 ? `<a href="${c[1]}">${esc(c[0])}</a><span aria-hidden="true">/</span>` : `<span aria-current="page">${esc(c[0])}</span>`)).join("")}</nav>`;
  }

  /* ---------- Accueil ---------- */
  const CAT_ART = {
    "pures-origines": "ethiopie-yirgacheffe", "assemblages": "assemblage-velours", "grands-crus": "panama-geisha",
    "especes-rares": "liberica-philippines", "fermentations": "colombie-anaerobie", "decafeines": "colombie-deca-canne",
    "formats": "capsules-velours", "accessoires": "moulin-precision", "coffrets": "coffret-decouverte"
  };
  const CAT_LINE = {
    "pures-origines": "Un terroir, une signature", "assemblages": "Nos recettes d’équilibre", "grands-crus": "Micro-lots et cafés mythiques",
    "especes-rares": "Liberica, excelsa, stenophylla", "fermentations": "Anaérobie, macération…", "decafeines": "Sans solvant chimique",
    "formats": "Capsules, drip bags, cold brew", "accessoires": "Moudre, peser, préparer", "coffrets": "À offrir, ou à s’offrir"
  };
  const CAT_PHOTO = {
    "pures-origines": "pack/brand-origines", "assemblages": "pack/brand-assemblages", "grands-crus": "pack/brand-grands-crus",
    "especes-rares": "pack/brand-especes", "fermentations": "pack/brand-fermentations", "decafeines": "pack/brand-decafeines",
    "formats": "pack/brand-formats", "accessoires": "pack/brand-accessoires", "coffrets": "pack/brand-coffrets"
  };
  function catTiles() {
    return D.CATEGORIES.map((c) => `<a class="cat-tile" href="#categorie-${c.id}">
        <span class="media">${photo(CAT_PHOTO[c.id], c.name)}</span>
        <span class="txt"><h3>${esc(c.name)}</h3><p>${esc(CAT_LINE[c.id])}</p></span>
      </a>`).join("");
  }

  const ALT_CONTINENTS = ["Afrique", "Amérique centrale", "Amérique du Sud", "Asie & Pacifique", "Caraïbes & îles"];
  let altTab = "Afrique";
  function altListHTML() {
    const list = COFFEES.filter((p) => p.alt && p.continent === altTab && (p.cat === "pures-origines" || p.cat === "grands-crus" || p.cat === "especes-rares")).sort((a, b) => b.alt[1] - a.alt[1]);
    const MAX = 2500;
    return list.map((p) => {
      const l = (p.alt[0] / MAX) * 100, w = Math.max(1.5, ((p.alt[1] - p.alt[0]) / MAX) * 100);
      return `<a class="alt-row" href="#produit-${p.id}"><span><strong>${esc(p.name)}</strong><small>${esc(p.notes.join(" · "))}</small></span>
        <span class="alt-track" aria-hidden="true"><span class="alt-range" style="left:${l.toFixed(1)}%;width:${w.toFixed(1)}%"></span></span>
        <span class="alt-val">${fmtAlt(p.alt)}</span></a>`;
    }).join("");
  }
  function altBoard() {
    return `<div class="alt-board">
      <div class="chips" role="group" aria-label="Choisir un continent">${ALT_CONTINENTS.map((c) => `<button class="chip" type="button" data-action="alt-tab" data-v="${esc(c)}" aria-pressed="${c === altTab}">${esc(c)}</button>`).join("")}</div>
      <div class="alt-scale" aria-hidden="true"><span class="first">Origine</span><span class="ticks"><span>0 m</span><span>500</span><span>1 000</span><span>1 500</span><span>2 000</span><span>2 500 m</span></span><span class="ghost alt-val">0 000 – 0 000 m</span></div>
      <div class="alt-list" id="alt-list">${altListHTML()}</div>
    </div>`;
  }

  const RITUALS = {
    filtre: { name: "Filtre", title: "Le filtre, pour la clarté", text: "La méthode qui révèle le mieux les nuances d’un café : fleurs, fruits, acidité. Comptez quatre minutes, une balance et une bouilloire à bec fin.",
      steps: ["Rincez le filtre à l’eau chaude, jetez l’eau.", "Versez 15 g de café moulu moyen-fin.", "Faites gonfler avec 40 g d’eau à 93 °C pendant 30 s.", "Versez lentement jusqu’à 250 g, en cercles. Fin vers 3 min."],
      items: ["dripper-ceramique", "balance-precision", "filtres-coniques", "assemblage-aube"], bundle: "rituel-filtre", img: "ed-pour" },
    espresso: { name: "Espresso", title: "L’espresso, pour l’intensité", text: "Une extraction courte et concentrée sous pression. Le café doit être moulu fin et frais, le tassage régulier.",
      steps: ["Dosez 18 g de café moulu fin dans le porte-filtre.", "Tassez à plat, d’une pression ferme.", "Extrayez 36 g de boisson en 27 à 30 secondes.", "Goûtez puis ajustez la mouture : plus fin si c’est acide, plus gros si c’est amer."],
      items: ["tasseur-inox", "verre-doseur", "tasses-espresso", "assemblage-velours"], bundle: "rituel-espresso", img: "ed-espresso" },
    piston: { name: "Piston", title: "Le piston, pour la rondeur", text: "Une infusion complète qui donne un café ample et texturé. La méthode la plus simple pour bien faire à plusieurs.",
      steps: ["Versez 30 g de café moulu gros.", "Ajoutez 500 g d’eau à 95 °C et remuez.", "Attendez 4 minutes, cassez la croûte et retirez l’écume.", "Pressez doucement et servez aussitôt."],
      items: ["cafetiere-piston", "moulin-compact", "verres-double-paroi", "colombie-huila"], img: "cafetiere-piston" },
    cold: { name: "Cold brew", title: "Le cold brew, pour la fraîcheur", text: "Une infusion à froid pendant la nuit. Le café est doux, peu acide, naturellement sucré, et se garde une semaine.",
      steps: ["Versez 100 g de café moulu très gros.", "Ajoutez 1 L d’eau froide filtrée.", "Laissez infuser 16 à 18 h au réfrigérateur.", "Filtrez, servez sur glaçons, nature ou avec du lait."],
      items: ["kit-cold-brew", "verres-double-paroi", "colombie-anaerobie", "cold-brew-concentre"], img: "ed-cold" }
  };
  let ritualTab = "filtre";
  function ritualHTML() {
    const r = RITUALS[ritualTab];
    const items = r.items.map((id) => BY_ID[id]).filter(Boolean);
    return `<div class="ritual">
      <figure class="ritual-photo">${photo(r.img, r.title)}</figure>
      <div class="ritual-copy">
        <h3 class="display" style="font-size:2.2rem">${esc(r.title)}</h3>
        <p class="lead">${esc(r.text)}</p>
        <ol class="ritual-steps">${r.steps.map((s) => `<li><span>${esc(s)}</span></li>`).join("")}</ol>
        <div class="mini-list">${items.map((p) => `<div class="upsell-item">
          <a class="thumb" href="#produit-${p.id}" tabindex="-1" aria-hidden="true">${mainArt(p, 0)}</a>
          <div><a href="#produit-${p.id}"><strong>${esc(p.name)}</strong></a><span class="price">${money(cents(p.variants[0].price))}</span></div>
          <button class="quick-add" type="button" data-action="quick-add" data-id="${p.id}" data-stay="1" aria-label="Ajouter ${esc(p.name)} au panier">${icon("plus")}</button>
        </div>`).join("")}</div>
        ${r.bundle ? `<a class="btn" href="#produit-${r.bundle}">Le coffret complet · ${money(cents(BY_ID[r.bundle].price))}</a>` : `<a class="link" href="#guide">Lire le guide des méthodes</a>`}
      </div>
    </div>`;
  }

  function viewHome() {
    const hero = ["ethiopie-yirgacheffe", "assemblage-velours", "panama-geisha"].map((id) => BY_ID[id]);
    const best = COFFEES.filter((p) => p.badge === "Best-seller" && !p.art).concat(COFFEES.filter((p) => p.cat === "grands-crus")).slice(0, 8);
    return {
      title: "Café de spécialité torréfié artisanalement",
      html: `
      <section class="hero"><div class="hero-split">
        <div class="hero-copy">
          <p class="hero-kicker">Maison de torréfaction</p>
          <h1>Chaque origine laisse un sillage.</h1>
          <p class="lead">${COFFEES.length} cafés de spécialité choisis à la parcelle, torréfiés en petits lots deux fois par semaine et expédiés dans les 24 heures.</p>
          <div class="hero-ctas"><a class="btn" href="#boutique">Découvrir les cafés</a><a class="btn btn--ghost" href="#trouver-mon-cafe">Trouver mon café</a></div>
          <p class="hero-note-inline">Prochaine torréfaction <strong>${esc(nextRoast())}</strong></p>
        </div>
        <div class="hero-media">${photo("pack/brand-hero", "La gamme Sillage présentée sur des socles en marbre noir", true)}</div>
      </div></section>

      <section class="perks" aria-label="Nos engagements de service"><div class="wrap">
        <div class="perk">${icon("flame")}<div><strong>Torréfié à la commande</strong><span>Mardi et vendredi</span></div></div>
        <div class="perk">${icon("truck")}<div><strong>Livraison offerte</strong><span>Dès ${D.FREE_SHIPPING} € d’achat</span></div></div>
        <div class="perk">${icon("repeat")}<div><strong>Abonnement −10 %</strong><span>Sans engagement</span></div></div>
        <div class="perk">${icon("lock")}<div><strong>Paiement sécurisé</strong><span>Carte, Apple Pay, PayPal</span></div></div>
      </div></section>

      <section class="section"><div class="wrap">
        <div class="section-head"><div><h2>Le catalogue</h2><p class="lead">Origines, assemblages, raretés, décaféinés : chaque café est rangé par famille pour que vous trouviez le vôtre.</p></div><a class="link" href="#guide">Comprendre les types de café</a></div>
        <div class="cat-grid">${catTiles()}</div>
      </div></section>

      <section class="section band"><div class="wrap">
        <div class="section-head"><div><h2>Les incontournables</h2></div><a class="link" href="#boutique">Tous les cafés</a></div>
        <div class="grid">${best.map(card).join("")}</div>
      </div></section>

      <section class="section"><div class="wrap"><div class="quiz"><div class="quiz-photo">${photo("pack/brand-quiz", "Deux cafés Sillage")}</div><div class="inner" id="quiz">${quizHTML()}</div></div></div></section>

      <section class="section"><div class="wrap">
        <div class="section-head"><div><h2>Une méthode, le bon matériel</h2></div>
          <div class="chips" role="group" aria-label="Choisir une méthode">${Object.keys(RITUALS).map((k) => `<button class="chip" type="button" data-action="ritual-tab" data-v="${k}" aria-pressed="${k === ritualTab}">${esc(RITUALS[k].name)}</button>`).join("")}</div></div>
        <div id="ritual">${ritualHTML()}</div>
      </div></section>

      <section class="section band"><div class="wrap split">
        <div class="split-photo">${photo("pack/brand-abonnement", "Trois cafés Sillage en abonnement")}</div>
        <div style="display:grid;gap:1.4rem"><p class="eyebrow">Abonnement</p><h2>Ne tombez plus jamais à court.</h2>
          <p class="lead">Choisissez votre café, votre mouture et votre rythme : toutes les 2, 4 ou 6 semaines. Vous recevez un café torréfié quelques jours plus tôt, avec 10 % de remise sur chaque envoi. Vous modifiez, suspendez ou arrêtez quand vous voulez.</p>
          <div class="hero-ctas"><a class="btn" href="#abonnement">Découvrir l’abonnement</a></div></div>
      </div></section>

      <section class="section"><div class="wrap">
        <div class="section-head"><div><h2>Du caféier à la tasse</h2></div></div>
        <div class="values">
          <div class="value"><h3>Traçabilité à la parcelle</h3><p>Pour chaque café, nous indiquons la région, l’altitude, la variété et le procédé. Nous privilégions les lots achetés directement aux coopératives et aux fermes.</p></div>
          <div class="value"><h3>Un prix juste au producteur</h3><p>Nos cafés sont achetés au-dessus des cours du marché, en fonction de leur qualité en tasse. C’est la condition d’une filière durable.</p></div>
          <div class="value"><h3>Petits lots, profils dédiés</h3><p>Chaque origine a sa courbe de torréfaction. Claire pour révéler le fruit, plus poussée pour le corps et le chocolat.</p></div>
          <div class="value"><h3>Fraîcheur sans plastique inutile</h3><p>Sachets à valve recyclables, capsules compostables, coffrets en carton recyclé.</p></div>
        </div>
      </div></section>

      ${newsletterHTML()}`,
      after() { /* rien */ }
    };
  }

  function newsletterHTML() {
    return `<section class="section band"><div class="wrap newsletter">
      <div style="display:grid;gap:1rem"><p class="eyebrow">La lettre de torréfaction</p><h2>−10 % sur votre première commande</h2><p class="lead">Une lettre par mois : nouveaux arrivages, éditions limitées et conseils de préparation. Jamais de spam.</p></div>
      <div id="nl-box"><form class="nl-form" data-form="newsletter" novalidate>
        <label class="sr-only" for="nl-email">Adresse e-mail</label>
        <input class="input" id="nl-email" name="email" type="email" autocomplete="email" placeholder="votre@email.fr" required>
        <button class="btn" type="submit">Recevoir mon code</button>
        <p class="msg err" id="nl-msg" role="alert" style="flex-basis:100%"></p>
        <p class="nl-legal">Désinscription en un clic. Vos données ne sont jamais partagées. <a href="#confidentialite">Confidentialité</a></p>
      </form></div>
    </div></section>`;
  }

  /* ---------- Quiz « Trouver mon café » ---------- */
  const QUIZ = [
    { k: "method", q: "Comment préparez-vous votre café ?", opts: [
      ["espresso", "Machine espresso", "Court, intense, avec crème"], ["filtre", "Filtre ou dripper", "Clair et aromatique"],
      ["piston", "Cafetière à piston", "Ample et texturé"], ["italienne", "Cafetière italienne", "Corsé, à l’ancienne"],
      ["lait", "Avec du lait", "Cappuccino, latte, flat white"], ["capsule", "Machine à capsules", "Pratique au quotidien"]] },
    { k: "family", q: "Quels arômes vous attirent ?", opts: [
      ["fruite", "Fruité", "Fruits rouges, agrumes, fruits tropicaux"], ["floral", "Floral", "Jasmin, bergamote, fleur d’oranger"],
      ["chocolat", "Chocolaté & gourmand", "Cacao, noisette, caramel"], ["epice", "Épicé & boisé", "Épices, bois, tabac doux"],
      ["equilibre", "Équilibré & doux", "Rond, sans excès, pour tous"]] },
    { k: "int", q: "Quelle intensité recherchez-vous ?", opts: [
      ["douce", "Douce", "Léger et délicat"], ["moyenne", "Moyenne", "Ni trop, ni trop peu"], ["corsee", "Corsée", "Puissant et profond"],
      ["deca", "Sans caféine", "Tout le goût, le soir aussi"]] }
  ];
  const quiz = { step: 0, a: {} };
  function quizResults() {
    const m = quiz.a.method, f = quiz.a.family, i = quiz.a.int;
    const target = { douce: 2, moyenne: 3, corsee: 4.5, deca: 3 }[i];
    const pool = COFFEES.filter((p) => (m === "capsule" ? p.sub === "capsules" : p.sub !== "capsules"));
    return pool.map((p) => {
      let s = (p.methods.includes(m) ? 6 : -8) + (p.family === f ? 5 : 0) - Math.abs(p.int - target) * 1.5;
      if (i === "deca") s += p.proc === "deca" ? 10 : -20;
      else if (p.proc === "deca") s -= 3;
      if (p.badge === "Best-seller") s += 0.6;
      if (p.rare) s -= 0.8;
      return { p, s };
    }).sort((a, b) => b.s - a.s).slice(0, 3).map((x) => x.p);
  }
  function quizHTML() {
    const steps = `<div class="quiz-steps" aria-hidden="true">${QUIZ.map((_, i) => `<i class="${i <= quiz.step ? "on" : ""}"></i>`).join("")}</div>`;
    const head = `<div style="display:grid;gap:1rem"><p class="eyebrow">Trouver mon café</p><h2>Votre café idéal, en trois questions.</h2>${steps}</div>`;
    if (quiz.step >= QUIZ.length) {
      const res = quizResults();
      const m = quiz.a.method;
      return `${head}<div class="quiz-q" aria-live="polite"><h3>Nos recommandations</h3>
        <div class="quiz-results">${res.map((p) => `<a class="quiz-result" href="#produit-${p.id}"><span class="media">${mainArt(p, 0)}</span><span class="t"><strong>${esc(p.name)}</strong><small>${esc(p.notes.join(" · "))}</small><span class="price">${money(cents(p.variants[0].price))}</span></span></a>`).join("")}</div>
        <div class="hero-ctas"><button class="btn" type="button" data-action="shop" data-k="method" data-v="${esc(m)}">Tous les cafés « ${esc(METHOD_LABELS[m])} »</button><button class="link" type="button" data-action="quiz-restart">Recommencer</button></div></div>`;
    }
    const q = QUIZ[quiz.step];
    return `${head}<div class="quiz-q" aria-live="polite">
      <p class="eyebrow">Question ${quiz.step + 1} sur ${QUIZ.length}</p><h3>${esc(q.q)}</h3>
      <div class="quiz-opts">${q.opts.map((o) => `<button class="quiz-opt" type="button" data-action="quiz" data-k="${q.k}" data-v="${o[0]}"><strong>${esc(o[1])}</strong><small>${esc(o[2])}</small></button>`).join("")}</div>
      ${quiz.step > 0 ? `<button class="link" type="button" data-action="quiz-back" style="justify-self:start">Question précédente</button>` : ""}
    </div>`;
  }
  function renderQuiz() { const el = $("#quiz"); if (el) el.innerHTML = quizHTML(); }

  /* ---------- Catalogue ---------- */
  const FACETS_CAFE = [
    { k: "family", label: "Profil aromatique", opts: D.FAMILIES, get: (p) => [p.family] },
    { k: "method", label: "Méthode de préparation", opts: METHOD_LABELS, get: (p) => p.methods || [] },
    { k: "proc", label: "Procédé", opts: D.PROCESSES, get: (p) => [p.proc] },
    { k: "roast", label: "Torréfaction", opts: D.ROASTS, get: (p) => [p.roast] },
    { k: "continent", label: "Origine", opts: CONTINENTS, get: (p) => [p.continent] },
    { k: "species", label: "Espèce", opts: D.SPECIES, get: (p) => [p.species] }
  ];
  const FACETS_ACC = [
    { k: "method", label: "Pour quelle méthode", opts: METHOD_LABELS, get: (p) => p.methods || [] }
  ];
  const cat = { key: "", cat: null, sub: null, f: {}, max: null, sort: "pertinence", base: [], facets: [] };
  function resetFilters() { cat.f = {}; cat.max = null; cat.sort = "pertinence"; }
  function selected(k) { return cat.f[k] || (cat.f[k] = new Set()); }
  function matches(p, exceptK) {
    for (const fc of cat.facets) {
      if (fc.k === exceptK) continue;
      const s = cat.f[fc.k];
      if (s && s.size && !fc.get(p).some((v) => s.has(v))) return false;
    }
    if (cat.max != null && exceptK !== "__price" && cents(p.variants[0].price) > cat.max * 100) return false;
    return true;
  }
  function sorted(list) {
    const l = list.slice();
    const price = (p) => p.variants[0].price;
    switch (cat.sort) {
      case "prix-asc": l.sort((a, b) => price(a) - price(b)); break;
      case "prix-desc": l.sort((a, b) => price(b) - price(a)); break;
      case "nom": l.sort((a, b) => a.name.localeCompare(b.name, "fr")); break;
      case "intensite": l.sort((a, b) => (b.int || 0) - (a.int || 0)); break;
      default: l.sort((a, b) => (b.badge === "Best-seller") - (a.badge === "Best-seller") || PRODUCTS.indexOf(a) - PRODUCTS.indexOf(b));
    }
    return l;
  }
  function priceBounds() {
    const ps = cat.base.map((p) => p.variants[0].price);
    return { min: Math.floor(Math.min.apply(null, ps)), max: Math.ceil(Math.max.apply(null, ps)) };
  }
  function filtersHTML(resultCount) {
    let html = `<div class="filters-drawer-only" style="justify-content:space-between;align-items:center"><h2 style="font-size:1.6rem">Filtres</h2><button class="icon-btn" type="button" data-action="close" aria-label="Fermer les filtres">${icon("close")}</button></div>`;
    cat.facets.forEach((fc) => {
      const counts = {};
      cat.base.forEach((p) => { if (matches(p, fc.k)) fc.get(p).forEach((v) => { counts[v] = (counts[v] || 0) + 1; }); });
      const present = Object.keys(fc.opts).filter((v) => cat.base.some((p) => fc.get(p).includes(v)));
      if (present.length < 2) return;
      const sel = selected(fc.k);
      html += `<fieldset class="fgroup" style="border-left:0;border-right:0;border-bottom:0;margin:0;padding-inline:0"><h3>${esc(fc.label)}</h3>` + present.map((v) => {
        const n = counts[v] || 0, id = "f-" + fc.k + "-" + slug(v), on = sel.has(v);
        return `<label class="check${!n && !on ? " disabled" : ""}" for="${id}"><input type="checkbox" id="${id}" data-filter="${fc.k}" value="${esc(v)}" ${on ? "checked" : ""} ${!n && !on ? "disabled" : ""}> ${esc(fc.opts[v])}<span class="n">${n}</span></label>`;
      }).join("") + `</fieldset>`;
    });
    const b = priceBounds();
    if (b.max - b.min >= 5) {
      const val = cat.max == null ? b.max : clamp(cat.max, b.min, b.max);
      html += `<div class="fgroup"><h3>Prix maximum</h3><div class="range-row"><label for="f-price" class="sr-only">Prix maximum</label><input type="range" id="f-price" min="${b.min}" max="${b.max}" step="1" value="${val}" data-price><span class="mono" style="font-size:var(--s-sm)" id="f-price-val">Jusqu’à ${val} €</span></div></div>`;
    }
    html += `<div class="fgroup"><button class="btn btn--accent btn--block filters-drawer-only" type="button" data-action="close">Voir ${resultCount} produit${resultCount > 1 ? "s" : ""}</button><button class="link" type="button" data-action="clear-filters">Effacer les filtres</button></div>`;
    return html;
  }
  function activeChips() {
    const chips = [];
    cat.facets.forEach((fc) => (cat.f[fc.k] ? Array.from(cat.f[fc.k]) : []).forEach((v) => chips.push(`<button class="chip active" type="button" data-action="unfilter" data-k="${fc.k}" data-v="${esc(v)}">${esc(fc.opts[v])} ${icon("close").replace("<svg", '<svg style="width:12px;height:12px"')}</button>`)));
    if (cat.max != null) chips.push(`<button class="chip active" type="button" data-action="unfilter" data-k="__price">Jusqu’à ${cat.max} € ${icon("close").replace("<svg", '<svg style="width:12px;height:12px"')}</button>`);
    return chips.length ? `<div class="chips" style="margin-bottom:1.5rem">${chips.join("")}</div>` : "";
  }
  function renderResults(focusId) {
    const list = sorted(cat.base.filter((p) => matches(p)));
    const grid = $("#grid");
    if (!grid) return;
    $("#active-chips").innerHTML = activeChips();
    $("#count").textContent = list.length + " produit" + (list.length > 1 ? "s" : "");
    grid.innerHTML = list.length ? list.map(card).join("") : `<div class="empty" style="grid-column:1/-1"><p class="display" style="font-size:1.6rem">Aucun produit ne correspond.</p><p class="lead">Retirez un filtre ou élargissez votre recherche.</p><button class="btn" type="button" data-action="clear-filters">Effacer les filtres</button></div>`;
    $("#filters").innerHTML = filtersHTML(list.length);
    if (focusId) { const el = document.getElementById(focusId); if (el) el.focus({ preventScroll: true }); }
  }
  function viewCatalog(catId, subId) {
    const c = catId ? CAT[catId] : null;
    const key = catId || "all";
    if (cat.key !== key) { resetFilters(); cat.key = key; }
    if (state.preset) { resetFilters(); selected(state.preset.k).add(state.preset.v); state.preset = null; }
    cat.cat = catId; cat.sub = c && c.subs.some((s) => s.id === subId) ? subId : null;
    const isAcc = c && c.kind === "acc";
    cat.facets = isAcc ? FACETS_ACC : FACETS_CAFE;
    cat.base = c ? PRODUCTS.filter((p) => p.cat === catId && (!cat.sub || p.sub === cat.sub)) : COFFEES.slice();
    Object.keys(cat.f).forEach((k) => { if (!cat.facets.some((fc) => fc.k === k)) delete cat.f[k]; });
    const sub = cat.sub ? c.subs.find((s) => s.id === cat.sub) : null;
    const title = sub ? sub.name : c ? c.name : "Tous nos cafés";
    const intro = c ? c.intro : "De l’Éthiopie à Hawaï, des robustas fins aux grands crus : tous nos cafés, classés par famille, procédé, méthode et origine.";
    let nav;
    if (c && c.subs.length) {
      nav = `<a class="chip${!cat.sub ? " active" : ""}" href="#categorie-${c.id}">Tout <span class="n">${PRODUCTS.filter((p) => p.cat === c.id).length}</span></a>` +
        c.subs.map((s) => `<a class="chip${cat.sub === s.id ? " active" : ""}" href="#categorie-${c.id}--${s.id}">${esc(s.name)} <span class="n">${PRODUCTS.filter((p) => p.cat === c.id && p.sub === s.id).length}</span></a>`).join("");
    } else if (!isAcc) {
      nav = `<a class="chip${!c ? " active" : ""}" href="#boutique">Tous <span class="n">${COFFEES.length}</span></a>` +
        COFFEE_CATS.map((x) => `<a class="chip${catId === x.id ? " active" : ""}" href="#categorie-${x.id}">${esc(x.name)} <span class="n">${PRODUCTS.filter((p) => p.cat === x.id).length}</span></a>`).join("");
    } else {
      nav = `<a class="chip" href="#categorie-accessoires">Accessoires</a><a class="chip active" href="#categorie-coffrets">Coffrets & cadeaux</a>`;
    }
    const cr = [["Accueil", "#accueil"]];
    if (!c) cr.push(["Cafés", "#boutique"]);
    else {
      if (!isAcc) cr.push(["Cafés", "#boutique"]);
      cr.push([c.name, "#categorie-" + c.id]);
      if (sub) cr.push([sub.name, "#categorie-" + c.id + "--" + sub.id]);
    }
    return {
      title,
      html: `<div class="wrap">
        <header class="page-head">${crumbs(cr)}</header>
        <section class="cat-banner"><div class="cat-banner-txt"><h1>${esc(title)}</h1><p>${esc(intro)}</p></div>${photo(c ? CAT_PHOTO[c.id] : "pack/brand-origines", title, true)}</section>
        <nav class="subnav" aria-label="Sous-catégories">${nav}</nav>
        <div class="catalog">
          <aside class="filters" id="filters" aria-label="Filtres"></aside>
          <div style="min-width:0">
            <div class="toolbar">
              <button class="btn btn--ghost btn--sm only-mobile" type="button" data-action="open-filters">Filtrer</button>
              <span class="count" id="count" aria-live="polite"></span>
              <label class="sr-only" for="sort">Trier par</label>
              <select class="select" id="sort" data-sort>
                ${[["pertinence", "Pertinence"], ["prix-asc", "Prix croissant"], ["prix-desc", "Prix décroissant"], ["nom", "Nom, de A à Z"]].concat(isAcc ? [] : [["intensite", "Intensité"]]).map((o) => `<option value="${o[0]}" ${cat.sort === o[0] ? "selected" : ""}>${o[1]}</option>`).join("")}
              </select>
            </div>
            <div id="active-chips"></div>
            <div class="grid" id="grid"></div>
          </div>
        </div></div>`,
      after() { renderResults(); }
    };
  }

  function viewSearch() {
    const q = state.searchQ;
    const res = searchProducts(q);
    return {
      title: "Recherche",
      html: `<div class="wrap" style="padding-bottom:5rem">
        <header class="page-head">${crumbs([["Accueil", "#accueil"], ["Recherche", "#recherche"]])}<h1>Recherche</h1>
          <form class="promo-form" data-form="search-page" style="max-width:560px" role="search"><label class="sr-only" for="sp-q">Rechercher un produit</label><input class="input" id="sp-q" name="q" value="${esc(q)}" placeholder="Pays, arôme, méthode…"><button class="btn" type="submit">Rechercher</button></form>
          <p class="count mono" style="font-size:var(--s-xs);color:var(--muted)">${q ? res.length + " résultat" + (res.length > 1 ? "s" : "") + " pour « " + esc(q) + " »" : "Saisissez un mot-clé."}</p>
        </header>
        <div class="grid">${res.map(card).join("")}</div>
        ${q && !res.length ? `<div class="empty"><p>Aucun produit ne correspond. Essayez « chocolat », « Éthiopie » ou « espresso ».</p><a class="btn" href="#boutique">Voir tous les cafés</a></div>` : ""}
      </div>`
    };
  }

  /* ---------- Fiche produit ---------- */
  let ps = null; // état de la fiche
  function galleryViews(p) {
    if (BRANDED.has(p.id)) {
      return [
        { label: p.name, render: () => mainArt(p, 0, null, true) },
        { label: "Photo", render: () => p.art === "giftcard" ? V.main(p, p.variants[ps.v].label) : photo(p.id, p.name, true) }
      ];
    }
    if (p.type === "cafe") {
      return [
        { label: "Sachet", render: () => mainArt(p, 0, null, true) },
        { label: "Grains de café", render: () => photo(beansName(p), "Grains de café — " + p.name) },
        { label: "Fiche d’origine", render: () => V.originCard(p, fmtAlt) },
        { label: "En situation", render: () => photo(p.id, p.name, true) }
      ];
    }
    if (p.type === "cafe") {
      return [
        { label: "Photo", render: () => mainArt(p, 0, null, true) },
        { label: "Grains de café", render: () => photo(beansName(p), "Grains de café — " + p.name) },
        { label: "Fiche d’origine", render: () => V.originCard(p, fmtAlt) }
      ];
    }
    if (OPT_IMG[p.id]) return p.options.values.map((o) => ({ label: o, opt: o, render: () => mainArt(p, 0, o, true) }));
    return [{ label: p.name, render: () => mainArt(p, ps.v, ps.o, true) }];
  }
  function renderGallery() {
    const p = BY_ID[ps.id];
    const views = galleryViews(p);
    ps.img = clamp(ps.img, 0, views.length - 1);
    $("#gallery-main").innerHTML = `<div>${views[ps.img].render()}</div>`;
    $$("#thumbs .thumb-btn").forEach((b, i) => b.setAttribute("aria-current", i === ps.img ? "true" : "false"));
  }
  function updateBuy() {
    const p = BY_ID[ps.id];
    const sub = ps.mode === "abonnement";
    const unit = unitCents(p, ps.v, sub);
    const full = unitCents(p, ps.v, false);
    $("#p-price").innerHTML = money(unit) + (sub ? ` <s>${money(full)}</s>` : p.compareAt ? ` <s>${money(cents(p.compareAt))}</s>` : "");
    $("#add-label").textContent = (sub ? "S’abonner · " : "Ajouter au panier · ") + money(unit * ps.q);
    const f = $("#freq-wrap");
    if (f) f.hidden = !sub;
    updateFbt();
  }
  function fbtList(p) {
    let ids = [];
    if (p.type === "cafe") {
      (p.methods || []).forEach((m) => (D.PAIRINGS[m] || []).forEach((id) => ids.push(id)));
      ids.push("boite-conservation");
    } else if (p.cat === "accessoires") {
      const m = (p.methods || [])[0];
      ids = COFFEES.filter((c) => c.sub !== "capsules" && c.methods.includes(m)).sort((a, b) => (b.badge === "Best-seller") - (a.badge === "Best-seller")).map((c) => c.id);
      if (m === "filtre" && p.id !== "filtres-coniques" && p.id === "dripper-ceramique") ids.unshift("filtres-coniques");
    } else if (p.cat === "coffrets" && p.id !== "carte-cadeau") {
      ids = ["boite-conservation", "tasses-espresso"];
    }
    const out = [];
    ids.forEach((id) => { if (id !== p.id && BY_ID[id] && !out.includes(id)) out.push(id); });
    return out.slice(0, 2).map((id) => BY_ID[id]);
  }
  function updateFbt() {
    const box = $("#fbt");
    if (!box) return;
    const p = BY_ID[ps.id];
    let total = unitCents(p, ps.v, ps.mode === "abonnement");
    let n = 1;
    $$("[data-fbt]", box).forEach((c) => { if (c.checked) { total += cents(BY_ID[c.value].variants[0].price); n++; } });
    $("#fbt-total").textContent = money(total);
    $("#fbt-btn").textContent = n > 1 ? `Ajouter les ${n} au panier` : "Ajouter au panier";
  }
  function recipeCards(p) {
    return `<div class="recipes">${(p.methods || []).map((m) => {
      const r = D.METHODS[m];
      return `<div class="recipe"><h4>${esc(r.name)}</h4><dl><dt>Mouture</dt><dd>${esc(r.grind)}</dd><dt>Dose</dt><dd>${esc(r.dose)}</dd><dt>Eau</dt><dd>${esc(r.temp)}</dd><dt>Temps</dt><dd>${esc(r.time)}</dd></dl></div>`;
    }).join("")}</div>`;
  }
  function viewProduct(p) {
    ps = { id: p.id, v: 0, g: "grains", mode: "unique", freq: "4", q: 1, o: p.options ? p.options.values[0] : "", img: 0 };
    const c = CAT[p.cat];
    const sub = c.subs.find((s) => s.id === p.sub);
    const cr = [["Accueil", "#accueil"]];
    if (c.kind === "cafe") cr.push(["Cafés", "#boutique"]);
    cr.push([c.name, "#categorie-" + c.id]);
    if (sub) cr.push([sub.name, "#categorie-" + c.id + "--" + sub.id]);
    cr.push([p.name, "#produit-" + p.id]);
    const views = galleryViews(p);
    const isCafe = p.type === "cafe";
    const subOk = canSubscribe(p);
    const similar = PRODUCTS.filter((x) => x.id !== p.id && x.cat === p.cat).sort((a, b) => (b.family === p.family) - (a.family === p.family) || (b.sub === p.sub) - (a.sub === p.sub)).slice(0, 4);
    const fbt = fbtList(p);
    const specRows = isCafe ? [
      ["Pays", p.country], ["Région", p.region], ["Altitude", fmtAlt(p.alt)], ["Variété", p.variety], ["Espèce", D.SPECIES[p.species]],
      ["Procédé", p.process], ["Torréfaction", D.ROASTS[p.roast]], ["Score SCA", p.score ? String(p.score).replace(".", ",") + " / 100" : "—"], ["Récolte", p.harvest], ["Notes", p.notes.join(", ")]
    ] : (p.specs || []);

    const html = `<div class="wrap">
      <header class="page-head" style="padding-bottom:1.5rem">${crumbs(cr)}</header>
      <div class="pdp">
        <div class="gallery">
          <div class="gallery-main ${tile(p)}" id="gallery-main" aria-live="polite"></div>
          ${views.length > 1 ? `<div class="thumbs" id="thumbs" role="group" aria-label="Visuels du produit">${views.map((v, i) => `<button class="thumb-btn ${tile(p)}" type="button" data-action="gallery" data-i="${i}" aria-label="Voir : ${esc(v.label)}" aria-current="${i === 0}">${v.render()}</button>`).join("")}</div>` : ""}
        </div>
        <div class="pinfo">
          <div style="display:grid;gap:.7rem">
            <p class="eyebrow">${esc(eyebrow(p))}${p.badge ? ` · ${esc(p.badge)}` : ""}</p>
            <h1>${esc(p.name)}</h1>
            ${isCafe ? `<p class="notes-line">${esc(p.notes.join(", "))}</p>` : ""}
          </div>
          <p style="font-size:1.02rem;font-weight:300">${esc(p.desc)}</p>
          ${isCafe ? `<div class="profile">
            <div><span>Intensité</span><div class="meter">${meter(p.int)}</div></div>
            <div><span>Acidité</span><div class="meter">${meter(p.acid)}</div></div>
            <div><span>Corps</span><div class="meter">${meter(p.body)}</div></div></div>` : ""}
          <p class="price" style="font-size:1.6rem" id="p-price"></p>

          ${p.variants.length > 1 ? `<fieldset class="opt"><legend>${isCafe ? "Format" : p.art === "giftcard" ? "Montant" : "Format"}</legend><div class="pills">
            ${p.variants.map((v, i) => `<label class="pill"><input type="radio" name="variant" value="${i}" ${i === 0 ? "checked" : ""}><span>${esc(v.label)}${p.art === "giftcard" ? "" : `<small>${money(cents(v.price))}</small>`}</span></label>`).join("")}</div></fieldset>` : ""}

          ${p.options ? `<fieldset class="opt"><legend>${esc(p.options.label)}</legend><div class="pills">
            ${p.options.values.map((o, i) => `<label class="pill"><input type="radio" name="opt" value="${esc(o)}" ${i === 0 ? "checked" : ""}><span>${esc(o)}</span></label>`).join("")}</div></fieldset>` : ""}

          ${p.grind ? `<fieldset class="opt"><legend>Mouture</legend><div class="pills">
            ${D.GRINDS.map((g) => `<label class="pill"><input type="radio" name="grind" value="${g.id}" ${g.id === "grains" ? "checked" : ""}><span>${esc(g.name)}</span></label>`).join("")}</div>
            <p class="msg" style="color:var(--muted)">Conseil : les grains, moulus juste avant l’infusion, gardent leurs arômes jusqu’à quatre semaines.</p></fieldset>` : ""}

          ${subOk ? `<fieldset class="opt"><legend>Mode d’achat</legend><div class="buy-modes">
            <label class="mode"><input type="radio" name="mode" value="unique" checked><span><strong>Achat unique</strong><small>Livré une fois</small></span><span></span></label>
            <label class="mode"><input type="radio" name="mode" value="abonnement"><span><strong>Abonnement</strong><small>Livré automatiquement, modifiable à tout moment</small></span><span class="save">−10 %</span></label>
            <div id="freq-wrap" class="freq" hidden><label class="sr-only" for="freq">Fréquence de livraison</label><select class="select" id="freq" style="width:100%"><option value="2">Toutes les 2 semaines</option><option value="4" selected>Toutes les 4 semaines</option><option value="6">Toutes les 6 semaines</option></select></div>
          </div></fieldset>` : ""}

          <div class="buy-row">
            <div class="qty"><button type="button" data-action="pqty" data-d="-1" aria-label="Diminuer la quantité">−</button><input type="number" id="p-qty" min="1" max="99" value="1" aria-label="Quantité"><button type="button" data-action="pqty" data-d="1" aria-label="Augmenter la quantité">+</button></div>
            <button class="btn btn--accent" type="button" data-action="add-current" id="add-btn"><span id="add-label">Ajouter au panier</span></button>
          </div>

          <div class="reassure">
            ${isCafe ? `<div>${icon("flame")}<span>Torréfié à la commande · prochaine torréfaction ${esc(nextRoast())}</span></div>` : `<div>${icon("truck")}<span>En stock · expédié sous 24 h ouvrées</span></div>`}
            <div>${icon("gift")}<span>Livraison offerte dès ${D.FREE_SHIPPING} € · emballage cadeau disponible</span></div>
            <div>${icon("back")}<span>${isCafe ? "Satisfait ou remplacé sur votre premier achat" : "Retours gratuits sous 30 jours"}</span></div>
          </div>

          <div class="acc">
            ${isCafe ? `<details open><summary>Fiche technique</summary><div class="content"><table class="spec"><tbody>${specRows.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join("")}</tbody></table></div></details>
            <details><summary>Préparation recommandée</summary><div class="content">${recipeCards(p)}</div></details>
            <details><summary>Conservation & fraîcheur</summary><div class="content"><p>Gardez le sachet bien refermé, à l’abri de la lumière et de la chaleur, idéalement dans une boîte opaque à valve. Le café exprime le meilleur de lui-même entre 7 et 30 jours après torréfaction. Évitez le réfrigérateur : l’humidité altère les arômes.</p></div></details>`
            : `${p.contents ? `<details open><summary>Contenu du coffret</summary><div class="content"><ul class="contents">${p.contents.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></details>` : ""}
            <details ${p.contents ? "" : "open"}><summary>Caractéristiques</summary><div class="content"><table class="spec"><tbody>${specRows.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join("")}</tbody></table></div></details>
            ${p.methods && p.methods.length ? `<details><summary>Avec quelles méthodes</summary><div class="content">${recipeCards(p)}</div></details>` : ""}`}
            <details><summary>Livraison & retours</summary><div class="content"><p>Expédition sous 24 h ouvrées (après torréfaction pour les cafés). Colissimo 4,90 €, point relais 3,90 €, express 9,90 €. Livraison standard offerte dès ${D.FREE_SHIPPING} €. Accessoires : retours gratuits sous 30 jours.</p></div></details>
          </div>
        </div>
      </div>

      ${fbt.length ? `<section class="section" style="padding-top:1rem"><div class="fbt" id="fbt">
        <div style="display:grid;gap:.6rem"><p class="eyebrow">Souvent achetés ensemble</p><h2 style="font-size:clamp(1.8rem,3vw,2.6rem)">${isCafe ? "Le rituel idéal pour ce café" : "Le café qui va avec"}</h2></div>
        <div class="fbt-items">
          <div class="fbt-item" style="cursor:default"><span class="thumb ${tile(p)}">${mainArt(p, 0, ps.o)}</span><span><span class="eyebrow">Ce produit</span><strong>${esc(p.name)}</strong></span></div>
          ${fbt.map((x) => `<label class="fbt-item" for="fbt-${x.id}"><span class="thumb ${tile(x)}">${mainArt(x, 0)}</span><span><input type="checkbox" id="fbt-${x.id}" value="${x.id}" data-fbt checked><strong>${esc(x.name)}</strong><span class="price">${money(cents(x.variants[0].price))}</span></span></label>`).join("")}
        </div>
        <div class="fbt-foot"><p>Total : <span class="total" id="fbt-total"></span></p><button class="btn" type="button" data-action="add-fbt" id="fbt-btn">Ajouter au panier</button></div>
      </div></section>` : ""}

      ${similar.length ? `<section class="section" style="padding-top:2rem"><div class="section-head"><div><h2>Vous aimerez aussi</h2></div><a class="link" href="#categorie-${c.id}">Voir toute la catégorie</a></div><div class="grid">${similar.map(card).join("")}</div></section>` : ""}
    </div>`;
    return { title: p.name, html, after() { renderGallery(); updateBuy(); } };
  }

  /* ---------- Panier (page) ---------- */
  function cartPageInner() {
    if (!state.cart.items.length) {
      return `<div class="empty" style="grid-column:1/-1"><p class="display" style="font-size:2rem">Votre panier est vide.</p><p class="lead">Découvrez nos cafés ou laissez-vous guider en trois questions.</p><div class="hero-ctas"><a class="btn" href="#boutique">Voir les cafés</a><a class="btn btn--ghost" href="#trouver-mon-cafe">Trouver mon café</a></div></div>`;
    }
    const t = totals();
    return `<div style="min-width:0">${shipBarHTML(t)}<div style="margin-top:1rem">${linesHTML()}</div>${upsellHTML()}</div>
      <aside class="summary" aria-label="Récapitulatif">
        <h2 style="font-size:1.8rem">Récapitulatif</h2>
        ${promoFormHTML("promo-page")}
        <label class="toggle-line"><input type="checkbox" id="gift-page" data-gift ${state.cart.gift ? "checked" : ""}> Emballage cadeau avec message (+3,90 €)</label>
        ${totalsHTML(t, false)}
        <a class="btn btn--accent btn--block" href="#commande">Passer commande</a>
        <p class="msg" style="color:var(--muted);text-align:center">${icon("lock").replace("<svg", '<svg style="width:14px;height:14px;display:inline;vertical-align:-2px"')} Paiement sécurisé · Carte, Apple Pay, PayPal</p>
      </aside>`;
  }
  function promoFormHTML(id) {
    if (state.cart.promo) return `<p class="msg ok">Code ${esc(state.cart.promo)} appliqué.</p>`;
    return `<form class="promo-form" data-form="promo" novalidate><label class="sr-only" for="${id}">Code promo</label><input class="input" id="${id}" name="code" placeholder="Code promo" autocomplete="off"><button class="btn btn--ghost btn--sm" type="submit" style="min-height:46px">Appliquer</button></form><p class="msg err" data-promo-msg role="alert"></p>`;
  }
  function viewCart() {
    return { title: "Panier", html: `<div class="wrap"><header class="page-head">${crumbs([["Accueil", "#accueil"], ["Panier", "#panier"]])}<h1>Panier</h1></header><div class="cart-page" id="cart-page">${cartPageInner()}</div></div>` };
  }

  /* ---------- Commande ---------- */
  function checkoutSummaryInner() {
    const t = totals(state.ship);
    return `<h2 style="font-size:1.8rem">Votre commande</h2>
      <div>${state.cart.items.map((it) => { const p = BY_ID[it.id]; return `<div class="line-item" style="grid-template-columns:56px minmax(0,1fr) auto"><span class="thumb ${tile(p)}" style="width:56px;height:70px">${mainArt(p, it.v, it.o)}</span><div><h4>${esc(p.name)} × ${it.q}</h4><div class="meta">${lineMeta(it).map((m) => `<span>${esc(m)}</span>`).join("")}</div></div><span class="price">${money(unitCents(p, it.v, it.s) * it.q)}</span></div>`; }).join("")}</div>
      ${promoFormHTML("promo-checkout")}
      ${totalsHTML(t, true)}`;
  }
  function shipOptsHTML() {
    const t = totals();
    return Object.keys(SHIPPING).map((k) => {
      const m = SHIPPING[k];
      const price = t.free ? (m.freeOk ? 0 : m.reduced) : m.price;
      return `<label class="ship-opt"><input type="radio" name="ship" value="${k}" ${state.ship === k ? "checked" : ""}><span><strong>${esc(m.name)}</strong><small>${esc(m.eta)}</small></span><span class="price">${price === 0 ? "Offerte" : money(price)}</span></label>`;
    }).join("");
  }
  function viewCheckout() {
    if (!state.cart.items.length) {
      return { title: "Commande", html: `<div class="wrap" style="padding-block:4rem 6rem"><div class="empty"><p class="display" style="font-size:2rem">Votre panier est vide.</p><a class="btn" href="#boutique">Découvrir nos cafés</a></div></div>` };
    }
    const t = totals();
    const field = (id, label, type, ac, req, extra) => `<div class="field ${extra || ""}"><label for="${id}">${label}${req ? "" : " <span style=\"color:var(--muted);font-weight:400\">(facultatif)</span>"}</label><input id="${id}" name="${id}" type="${type}" autocomplete="${ac}" ${req ? "required" : ""}><span class="err-text" id="${id}-err"></span></div>`;
    return {
      title: "Commande",
      html: `<div class="wrap"><header class="page-head">${crumbs([["Accueil", "#accueil"], ["Panier", "#panier"], ["Commande", "#commande"]])}<h1>Commande</h1></header>
      <div class="cart-page">
        <form id="checkout-form" data-form="checkout" novalidate style="min-width:0">
          <fieldset class="block"><legend>Contact</legend><div class="form-grid">
            ${field("email", "Adresse e-mail", "email", "email", true, "full")}
            <label class="toggle-line full"><input type="checkbox" id="optin" name="optin"> Recevoir la lettre de torréfaction (une par mois)</label>
          </div></fieldset>
          <fieldset class="block"><legend>Adresse de livraison</legend><div class="form-grid">
            ${field("prenom", "Prénom", "text", "given-name", true)}${field("nom", "Nom", "text", "family-name", true)}
            ${field("adresse", "Adresse", "text", "address-line1", true, "full")}${field("complement", "Complément d’adresse", "text", "address-line2", false, "full")}
            ${field("cp", "Code postal", "text", "postal-code", true)}${field("ville", "Ville", "text", "address-level2", true)}
            <div class="field"><label for="pays">Pays</label><select id="pays" name="pays" autocomplete="country"><option value="FR">France métropolitaine</option><option value="BE">Belgique</option><option value="LU">Luxembourg</option><option value="CH">Suisse</option></select></div>
            ${field("tel", "Téléphone (pour le transporteur)", "tel", "tel", false)}
          </div></fieldset>
          <fieldset class="block" id="ship-opts"><legend>Livraison</legend>${shipOptsHTML()}</fieldset>
          <fieldset class="block"><legend>Paiement</legend>
            <p class="notice">Mode démonstration : le paiement en ligne (carte, Apple Pay, PayPal) sera activé à la mise en service de la boutique. Aucune donnée bancaire n’est demandée ici.</p>
          </fieldset>
          <div class="field cgv-field"><label class="toggle-line"><input type="checkbox" id="cgv" name="cgv" required> J’ai lu et j’accepte les <a href="#cgv" target="_blank" rel="noopener">conditions générales de vente</a> et la <a href="#confidentialite" target="_blank" rel="noopener">politique de confidentialité</a>.</label><span class="err-text" id="cgv-err"></span></div>
          <button class="btn btn--accent btn--block" type="submit" id="checkout-submit">Commander avec obligation de paiement</button>
        </form>
        <aside class="summary" id="checkout-summary" aria-label="Récapitulatif">${checkoutSummaryInner()}</aside>
      </div></div>`
    };
  }
  function validateCheckout(form) {
    const rules = {
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || "Saisissez une adresse e-mail valide, par exemple nom@domaine.fr.",
      prenom: (v) => v.length >= 1 || "Indiquez votre prénom.",
      nom: (v) => v.length >= 1 || "Indiquez votre nom.",
      adresse: (v) => v.length >= 4 || "Indiquez votre adresse complète (numéro et rue).",
      ville: (v) => v.length >= 2 || "Indiquez votre ville.",
      cp: (v) => {
        const c = form.pays.value;
        const ok = c === "FR" ? /^\d{5}$/.test(v) : /^\d{4}$/.test(v);
        return ok || (c === "FR" ? "Le code postal doit comporter 5 chiffres." : "Le code postal doit comporter 4 chiffres.");
      },
      tel: (v) => !v || /^[+\d][\d\s.-]{7,}$/.test(v) || "Ce numéro ne semble pas valide. Laissez vide si vous préférez."
    };
    let first = null;
    Object.keys(rules).forEach((k) => {
      const input = form.elements[k];
      const r = rules[k](input.value.trim());
      const wrap = input.closest(".field");
      const err = document.getElementById(k + "-err");
      if (r !== true) {
        wrap.classList.add("invalid"); input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", k + "-err"); err.textContent = r;
        if (!first) first = input;
      } else {
        wrap.classList.remove("invalid"); input.removeAttribute("aria-invalid"); err.textContent = "";
      }
    });
    if (first) first.focus();
    return !first;
  }

  function viewConfirmation() {
    const o = state.lastOrder;
    if (!o) return { title: "Commande", html: `<div class="wrap" style="padding-block:4rem 6rem"><div class="empty"><p class="display" style="font-size:2rem">Aucune commande en cours.</p><a class="btn" href="#boutique">Découvrir nos cafés</a></div></div>` };
    return {
      title: "Merci pour votre commande",
      html: `<div class="wrap" style="padding-block:4rem 6rem;display:grid;gap:2rem;max-width:860px">
        <p class="eyebrow">Commande ${esc(o.number)}</p>
        <h1>Merci, ${esc(o.prenom)}.</h1>
        <p class="lead">Votre commande est enregistrée. Un récapitulatif sera envoyé à <strong>${esc(o.email)}</strong>. Vos cafés seront torréfiés ${esc(nextRoast())} puis expédiés sous 24 h.</p>
        <div class="summary"><table class="spec"><tbody>
          <tr><th scope="row">Articles</th><td>${o.count}</td></tr>
          <tr><th scope="row">Livraison</th><td>${esc(SHIPPING[o.ship].name)} · ${o.shipCost === 0 ? "offerte" : money(o.shipCost)}</td></tr>
          <tr><th scope="row">Adresse</th><td>${esc(o.address)}</td></tr>
          <tr><th scope="row">Total</th><td class="price">${money(o.total)}</td></tr>
        </tbody></table></div>
        <div class="hero-ctas"><a class="btn" href="#accueil">Retour à l’accueil</a><a class="btn btn--ghost" href="#guide">Lire le guide de préparation</a></div>
      </div>`
    };
  }

  /* ---------- Guide ---------- */
  function viewGuide() {
    const g = (title, facts, text, action) => `<article class="gcard"><h3>${esc(title)}</h3>${facts ? `<p class="facts">${facts.map((f) => `<span>${esc(f)}</span>`).join("")}</p>` : ""}<p>${esc(text)}</p>${action || ""}</article>`;
    const shopBtn = (k, v, label) => `<button class="link" type="button" data-action="shop" data-k="${k}" data-v="${esc(v)}">${esc(label)} →</button>`;
    const catLink = (c, label) => `<a class="link" href="#categorie-${c}">${esc(label)} →</a>`;
    const secs = [["g-especes", "Les espèces"], ["g-procedes", "Les procédés"], ["g-torrefaction", "La torréfaction"], ["g-methodes", "Les méthodes"], ["g-terroirs", "Les terroirs"]];
    return {
      title: "Le guide du café",
      html: `<div class="wrap">
        <header class="page-head">${crumbs([["Accueil", "#accueil"], ["Le guide", "#guide"]])}<p class="eyebrow">Comprendre pour mieux choisir</p><h1>Le guide du café</h1><p class="lead">Espèce, procédé, torréfaction, méthode, terroir : cinq clés pour lire une fiche café et trouver ce que vous aimez. Chaque section mène directement aux cafés concernés.</p></header>
        <nav class="guide-nav" aria-label="Sections du guide">${secs.map((s) => `<button class="chip" type="button" data-action="scroll-to" data-target="${s[0]}">${esc(s[1])}</button>`).join("")}</nav>

        <section class="guide-sec" id="g-especes"><div class="section-head" style="margin:0"><div><p class="eyebrow">1 · Botanique</p><h2>Les espèces de caféier</h2></div></div>
          <div class="guide-grid">
            ${g("Arabica", ["Coffea arabica", "≈ 60 % de la production", "1 à 1,5 % de caféine"], "Cultivé en altitude, il offre la plus grande palette aromatique : fleurs, fruits, chocolat. Typica, Bourbon, Geisha, SL28 ou Pacamara en sont des variétés.", shopBtn("species", "arabica", "Voir les arabicas"))}
            ${g("Robusta fin", ["Coffea canephora", "≈ 40 % de la production", "2 à 2,7 % de caféine"], "Plus résistant et plus riche en caféine, il donne du corps, de la crème et des notes de cacao. Bien travaillé, il n’a rien d’amer.", shopBtn("species", "robusta", "Voir les robustas fins"))}
            ${g("Liberica", ["Coffea liberica", "< 2 % de la production"], "De très grands grains asymétriques et un profil fumé, fruité, inclassable. Très apprécié aux Philippines et en Malaisie.", shopBtn("species", "liberica", "Voir le liberica"))}
            ${g("Excelsa", ["C. liberica var. dewevrei"], "Cousin du liberica, cultivé en Asie du Sud-Est. Acidulé et boisé, avec des notes de fruits noirs et de tamarin.", shopBtn("species", "excelsa", "Voir l’excelsa"))}
            ${g("Stenophylla", ["Coffea stenophylla", "Redécouvert en 2018"], "Une espèce ouest-africaine au goût proche de l’arabica, mais qui supporte plusieurs degrés de plus. Une piste sérieuse face au réchauffement climatique.", shopBtn("species", "stenophylla", "Voir le stenophylla"))}
          </div></section>

        <section class="guide-sec" id="g-procedes"><div class="section-head" style="margin:0"><div><p class="eyebrow">2 · Après la récolte</p><h2>Les procédés</h2><p class="lead">Le traitement de la cerise influence autant le goût que la variété ou le terroir.</p></div></div>
          <div class="guide-grid">
            ${g("Lavé", ["Pulpe retirée, fermentation, lavage"], "La cerise est dépulpée puis le grain est fermenté et lavé avant séchage. Résultat : une tasse nette, lumineuse, qui exprime fidèlement le terroir.", shopBtn("proc", "lave", "Voir les cafés lavés"))}
            ${g("Nature", ["Séché dans la cerise entière"], "La plus ancienne méthode : la cerise sèche au soleil pendant 2 à 4 semaines. Les sucres du fruit migrent dans le grain : fruits rouges, texture sirupeuse.", shopBtn("proc", "nature", "Voir les cafés nature"))}
            ${g("Honey", ["Séché avec une partie du mucilage", "Jaune, rouge ou noir"], "Entre lavé et nature. Plus on garde de mucilage, plus la tasse est sucrée et ronde. Le black honey est la version la plus intense.", shopBtn("proc", "honey", "Voir les cafés honey"))}
            ${g("Semi-lavé & moussonné", ["Giling basah", "Mousson de Malabar"], "Procédés propres à l’Indonésie et à l’Inde : corps très ample, faible acidité, notes boisées et épicées.", shopBtn("proc", "semi", "Voir ces cafés"))}
            ${g("Fermentations spéciales", ["Anaérobie", "Macération carbonique", "Lactique"], "Des fermentations contrôlées, sans oxygène ou sous CO₂, inspirées du vin. Elles créent des arômes intenses et inédits.", catLink("fermentations", "Voir les fermentations"))}
            ${g("Décaféination", ["Eau (Swiss Water)", "CO₂ supercritique", "Sucre de canne"], "Nous n’utilisons que des procédés sans solvant chimique de synthèse. Plus de 99,9 % de la caféine est retirée, les arômes restent.", catLink("decafeines", "Voir les décaféinés"))}
          </div></section>

        <section class="guide-sec" id="g-torrefaction"><div class="section-head" style="margin:0"><div><p class="eyebrow">3 · Le métier de torréfacteur</p><h2>La torréfaction</h2></div></div>
          <div class="guide-grid">
            ${g("Claire", ["Fin vers 205 °C", "Juste après le premier crack"], "Elle préserve l’acidité et les arômes délicats : fleurs, agrumes, fruits. Idéale pour le filtre.", shopBtn("roast", "claire", "Voir les torréfactions claires"))}
            ${g("Moyenne", ["Fin vers 215 °C"], "L’équilibre entre sucrosité, corps et acidité. Polyvalente, elle convient à toutes les méthodes.", shopBtn("roast", "moyenne", "Voir les torréfactions moyennes"))}
            ${g("Foncée", ["Fin vers 225 °C", "Approche du second crack"], "Corps ample, notes de chocolat noir, d’épices et de bois. Parfaite pour l’espresso à l’italienne et les boissons lactées.", shopBtn("roast", "foncee", "Voir les torréfactions foncées"))}
          </div></section>

        <section class="guide-sec" id="g-methodes"><div class="section-head" style="margin:0"><div><p class="eyebrow">4 · En cuisine</p><h2>Les méthodes de préparation</h2></div></div>
          <div class="guide-grid">${["espresso", "filtre", "piston", "italienne", "lait", "cold"].map((m) => { const r = D.METHODS[m]; return `<article class="gcard"><h3>${esc(r.name)}</h3><table class="spec"><tbody><tr><th scope="row">Mouture</th><td>${esc(r.grind)}</td></tr><tr><th scope="row">Dose</th><td>${esc(r.dose)}</td></tr><tr><th scope="row">Eau</th><td>${esc(r.temp)}</td></tr><tr><th scope="row">Temps</th><td>${esc(r.time)}</td></tr></tbody></table>${shopBtn("method", m, "Les cafés pour cette méthode")}</article>`; }).join("")}</div></section>

        <section class="guide-sec" id="g-terroirs" style="border-bottom:0;padding-bottom:5rem"><div class="section-head" style="margin:0"><div><p class="eyebrow">5 · Géographie</p><h2>Les grands terroirs</h2></div></div>
          <div class="guide-grid">
            ${g("Afrique", ["Éthiopie", "Kenya", "Rwanda", "Burundi"], "Le berceau de l’arabica. Profils floraux et fruités, acidité vive, grande complexité aromatique.", catLink("pures-origines--afrique", "Cafés d’Afrique"))}
            ${g("Amérique centrale", ["Guatemala", "Costa Rica", "Salvador", "Panama"], "Volcans et altitude : des cafés nets et équilibrés, souvent cacaotés, avec une belle douceur.", catLink("pures-origines--amerique-centrale", "Cafés d’Amérique centrale"))}
            ${g("Amérique du Sud", ["Colombie", "Brésil", "Pérou", "Équateur"], "Du Brésil gourmand et peu acide à la Colombie juteuse : la base de nombreux espressos.", catLink("pures-origines--amerique-du-sud", "Cafés d’Amérique du Sud"))}
            ${g("Asie & Pacifique", ["Indonésie", "Inde", "Yémen", "Chine"], "Corps ample, notes épicées et boisées, procédés uniques comme le giling basah ou la mousson.", catLink("pures-origines--asie-pacifique", "Cafés d’Asie & Pacifique"))}
            ${g("Caraïbes & îles", ["Jamaïque", "Hawaï", "La Réunion", "Cuba"], "Des productions rares, parfois minuscules, qui comptent parmi les cafés les plus recherchés au monde.", catLink("grands-crus", "Grands crus des îles"))}
          </div></section>
      </div>`
    };
  }

  /* ---------- Pages éditoriales ---------- */
  function viewTrouver() {
    return { title: "Trouver mon café", html: `<div class="wrap" style="padding-bottom:6rem"><header class="page-head">${crumbs([["Accueil", "#accueil"], ["Trouver mon café", "#trouver-mon-cafe"]])}</header><div class="quiz"><div class="quiz-photo">${photo("pack/brand-quiz", "Deux cafés Sillage")}</div><div class="inner" id="quiz">${quizHTML()}</div></div></div>` };
  }
  function viewAbonnement() {
    const favs = ["assemblage-velours", "colombie-huila", "ethiopie-yirgacheffe", "assemblage-maison"].map((id) => BY_ID[id]);
    return {
      title: "Abonnement café",
      html: `<div class="wrap">
        <header class="page-head">${crumbs([["Accueil", "#accueil"], ["Abonnement", "#abonnement"]])}<p class="eyebrow">Abonnement sans engagement</p><h1>Du café frais, au bon rythme.</h1><p class="lead">−10 % sur chaque livraison, un café torréfié quelques jours avant de partir, et la liberté de tout changer en un clic.</p></header>
        <section class="section" style="padding-top:1rem"><div class="steps-3">
          <div><h3>Choisissez votre café</h3><p>N’importe quel café de la boutique, en grains ou moulu, ou notre coffret Découverte qui change à chaque envoi.</p></div>
          <div><h3>Réglez la fréquence</h3><p>Toutes les 2, 4 ou 6 semaines. Comptez environ 250 g pour 30 tasses.</p></div>
          <div><h3>Gardez la main</h3><p>Changez de café, décalez une livraison, mettez en pause ou arrêtez, sans frais ni justification.</p></div>
        </div></section>
        <section class="section band" style="margin-inline:calc(-1 * var(--gutter-l)) calc(-1 * var(--gutter-r));padding-inline:var(--gutter-l) var(--gutter-r)"><div class="split">
          <div class="sub-card"><p class="eyebrow">Votre café favori</p><p class="big-num">−10 %</p><p>Sur chaque livraison, sur tout le catalogue café. Sélectionnez « Abonnement » sur la fiche produit.</p><a class="btn" href="#boutique">Choisir mon café</a></div>
          <div class="sub-card"><p class="eyebrow">Laissez-nous choisir</p><p class="big-num">4 × 100 g</p><p>Le coffret Découverte, renouvelé à chaque envoi par nos torréfacteurs. Idéal pour explorer de nouvelles origines.</p><a class="btn btn--ghost" href="#produit-coffret-decouverte">Voir le coffret</a></div>
        </div></section>
        <section class="section"><div class="section-head"><div><p class="eyebrow">Les plus choisis en abonnement</p><h2>Nos abonnés les adorent</h2></div></div><div class="grid">${favs.map(card).join("")}</div></section>
      </div>`
    };
  }
  function viewMaison() {
    const countries = new Set(COFFEES.filter((p) => p.cat !== "assemblages" && p.cat !== "formats").map((p) => p.country)).size;
    return {
      title: "La maison",
      html: `<div class="wrap">
        <header class="page-head">${crumbs([["Accueil", "#accueil"], ["La maison", "#maison"]])}<p class="eyebrow">La maison</p><h1>Le café comme un grand cru.</h1></header>
        <section class="section split" style="padding-top:1rem">
          <div class="prose"><p style="font-size:1.15rem;color:var(--ink)">Sillage est née d’une conviction simple : un café exceptionnel se mérite à chaque étape, du choix de la parcelle jusqu’au geste de préparation.</p>
          <p>Nous sélectionnons nos cafés par dégustation, lot par lot, auprès de coopératives et de fermes que nous connaissons. Chaque origine reçoit sa propre courbe de torréfaction, ajustée en petits lots, pour révéler ce qu’elle a de plus singulier.</p>
          <p>Nous torréfions deux fois par semaine, uniquement ce qui a été commandé. Votre café quitte l’atelier dans les 24 heures, au sommet de sa fraîcheur.</p></div>
          <div style="display:grid;gap:2.5rem"><div class="split-photo">${photo("ed-roast", "Grains en sortie de torréfacteur")}</div><div class="values" style="grid-template-columns:repeat(2,minmax(0,1fr))">
            <div class="value"><span class="big-num">${COFFEES.length}</span><p>cafés au catalogue</p></div>
            <div class="value"><span class="big-num">${countries}</span><p>pays d’origine</p></div>
            <div class="value"><span class="big-num">2</span><p>torréfactions par semaine</p></div>
            <div class="value"><span class="big-num">24 h</span><p>entre torréfaction et expédition</p></div>
          </div></div>
        </section>
        <section class="section" style="padding-top:0"><div class="steps-3">
          <div><h3>Sélection</h3><p>Échantillons reçus, torréfiés et dégustés à l’aveugle selon le protocole SCA. Seuls les lots notés 83 et plus entrent au catalogue.</p></div>
          <div><h3>Torréfaction</h3><p>Petits lots, profils dédiés, contrôle de couleur à chaque fournée. Nous notons la date sur chaque sachet.</p></div>
          <div><h3>Expédition</h3><p>Conditionnement en sachets à valve, expédition sous 24 h, emballages recyclables.</p></div>
        </div></section>
      </div>${newsletterHTML()}`
    };
  }
  function viewFaq() {
    const qa = [
      ["Quand mon café est-il torréfié ?", "Nous torréfions le mardi et le vendredi, uniquement les cafés commandés. Votre commande part dans les 24 heures qui suivent la torréfaction."],
      ["Grains ou moulu : que choisir ?", "Les grains conservent leurs arômes bien plus longtemps. Si vous n’avez pas de moulin, choisissez la mouture adaptée à votre méthode : nous moulons à la commande."],
      ["Combien de temps se conserve le café ?", "Le café est à son meilleur entre 7 et 30 jours après torréfaction. Gardez-le dans un contenant opaque et hermétique, à température ambiante, jamais au réfrigérateur."],
      ["Comment fonctionne l’abonnement ?", "Choisissez « Abonnement » sur la fiche d’un café, puis la fréquence. Vous bénéficiez de 10 % de remise sur chaque envoi et pouvez modifier, suspendre ou arrêter à tout moment, sans frais."],
      ["Vos capsules sont-elles compatibles avec ma machine ?", "Nos capsules compostables sont compatibles avec les machines du système original. Elles ne conviennent pas aux systèmes à capsules à code-barres."],
      ["Quels sont les délais et frais de livraison ?", "Colissimo 4,90 € (48 h), point relais 3,90 € (3 à 4 jours), express 9,90 € (lendemain). Livraison standard offerte dès " + D.FREE_SHIPPING + " €. Nous livrons la France métropolitaine, la Belgique, le Luxembourg et la Suisse."],
      ["Puis-je retourner un produit ?", "Oui. Vous disposez de 14 jours après réception pour vous rétracter, et de 30 jours pour retourner gratuitement un accessoire non utilisé. Un café peut être retourné tant que son sachet est scellé ; une fois ouvert, ou moulu à votre demande, il ne peut plus l’être. Si votre premier café ne vous plaît pas, nous vous en proposons un autre."],
      ["Proposez-vous des cadeaux ?", "Oui : coffrets, carte cadeau de 25 à 150 € et emballage cadeau avec message personnalisé (3,90 €), à cocher dans le panier."],
      ["Comment utiliser un code promo ?", "Saisissez-le dans le panier ou à l’étape de commande. Un seul code par commande."]
    ];
    return {
      title: "Questions fréquentes",
      html: `<div class="wrap" style="padding-bottom:5rem"><header class="page-head">${crumbs([["Accueil", "#accueil"], ["FAQ", "#faq"]])}<h1>Questions fréquentes</h1></header>
        <div class="acc faq">${qa.map((x, i) => `<details ${i === 0 ? "open" : ""}><summary>${esc(x[0])}</summary><div class="content"><p>${esc(x[1])}</p></div></details>`).join("")}</div>
        <p style="margin-top:2rem">Vous ne trouvez pas votre réponse ? <a href="#contact">Écrivez-nous</a>.</p></div>`
    };
  }
  function viewContact() {
    return {
      title: "Contact",
      html: `<div class="wrap" style="padding-bottom:5rem"><header class="page-head">${crumbs([["Accueil", "#accueil"], ["Contact", "#contact"]])}<h1>Nous contacter</h1><p class="lead">Une question sur un café, une commande ou un abonnement ? Nous répondons sous 24 h ouvrées.</p></header>
        <div class="split" style="align-items:start">
          <form data-form="contact" novalidate class="form-grid" id="contact-form">
            <div class="field"><label for="c-nom">Nom</label><input id="c-nom" name="nom" autocomplete="name" required><span class="err-text" id="c-nom-err"></span></div>
            <div class="field"><label for="c-email">E-mail</label><input id="c-email" name="email" type="email" autocomplete="email" required><span class="err-text" id="c-email-err"></span></div>
            <div class="field full"><label for="c-sujet">Sujet</label><select id="c-sujet" name="sujet"><option>Conseil sur un café</option><option>Ma commande</option><option>Mon abonnement</option><option>Professionnels & cadeaux d’entreprise</option><option>Autre</option></select></div>
            <div class="field full"><label for="c-msg">Message</label><textarea id="c-msg" name="message" required></textarea><span class="err-text" id="c-msg-err"></span></div>
            <p class="full nl-legal">Vos données servent uniquement à vous répondre. <a href="#confidentialite">En savoir plus</a></p>
            <div class="full"><button class="btn" type="submit">Envoyer le message</button></div>
          </form>
          <div class="prose"><h2 style="margin:0;font-size:1.6rem">Service client</h2><p>Du lundi au vendredi, de 9 h à 18 h.</p><p class="mono" style="color:var(--ink)">${LEGAL.email}<br><a href="tel:${LEGAL.phoneIntl}" style="color:inherit">${LEGAL.phone}</a></p><p>Pour une commande, pensez à indiquer son numéro (SL-XXXXXX).</p></div>
        </div></div>`
    };
  }
  /* ---------- Pages d'information et pages légales ---------- */
  function legalPage(title, hash, intro, body) {
    return {
      title: title,
      html: `<div class="wrap legal-page"><header class="page-head">${crumbs([["Accueil", "#accueil"], [title, "#" + hash]])}<p class="eyebrow">Informations</p><h1>${esc(title)}</h1>${intro ? `<p class="lead">${intro}</p>` : ""}<p class="legal-date">Dernière mise à jour : ${LEGAL.updated}</p></header>
        <div class="legal-layout">
          <nav class="legal-nav" aria-label="Pages légales"><ul>${[["mentions", "Mentions légales"], ["cgv", "Conditions générales de vente"], ["confidentialite", "Confidentialité et cookies"], ["livraison", "Livraison"], ["retours", "Retours et échanges"], ["retractation", "Formulaire de rétractation"]].map((l) => `<li><a href="#${l[0]}"${l[0] === hash ? ` aria-current="page"` : ""}>${l[1]}</a></li>`).join("")}</ul></nav>
          <div class="prose legal">${body}</div>
        </div></div>`
    };
  }
  const SELLER_BLOCK = () => `<dl class="legal-id">
      <div><dt>Nom commercial</dt><dd>${LEGAL.brand}</dd></div>
      <div><dt>Exploitant</dt><dd>${LEGAL.owner}, micro-entreprise</dd></div>
      <div><dt>Siège</dt><dd>${LEGAL.address}</dd></div>
      <div><dt>Immatriculation</dt><dd>${LEGAL.rcs}</dd></div>
      <div><dt>SIREN</dt><dd>${LEGAL.siren}</dd></div>
      <div><dt>SIRET</dt><dd>${LEGAL.siret}</dd></div>
      <div><dt>TVA</dt><dd>${LEGAL.vat}</dd></div>
      <div><dt>E-mail</dt><dd><a href="mailto:${LEGAL.email}">${LEGAL.email}</a></dd></div>
      <div><dt>Téléphone</dt><dd><a href="tel:${LEGAL.phoneIntl}">${LEGAL.phone}</a></dd></div>
    </dl>`;

  function viewLivraison() {
    return legalPage("Livraison", "livraison", "Votre café part dans les 24 heures qui suivent sa torréfaction, soigneusement emballé.", `
      <h2>Tarifs et délais</h2>
      <table class="spec"><thead><tr><th>Mode</th><td><strong>Délai · Tarif</strong></td></tr></thead><tbody>${Object.keys(SHIPPING).map((k) => `<tr><th scope="row">${esc(SHIPPING[k].name)}</th><td>${esc(SHIPPING[k].eta)} · ${money(SHIPPING[k].price)}${SHIPPING[k].freeOk ? `, offert dès ${D.FREE_SHIPPING} €` : `, ${money(SHIPPING[k].reduced)} dès ${D.FREE_SHIPPING} €`}</td></tr>`).join("")}</tbody></table>
      <p>Les tarifs ci-dessus s’appliquent à la France métropolitaine. Pour la Belgique, le Luxembourg et la Suisse, les frais sont indiqués avant la validation de la commande. Pour la Suisse, d’éventuels droits et taxes d’importation restent à la charge du destinataire.</p>
      <h2>Préparation</h2>
      <p>Nous torréfions le mardi et le vendredi, uniquement les cafés commandés. Les commandes passées avant la torréfaction sont expédiées dans les 24 heures qui suivent ; les accessoires seuls partent sous 1 à 2 jours ouvrés. Un e-mail de suivi vous est envoyé à l’expédition.</p>
      <h2>Zones de livraison</h2>
      <p>France métropolitaine, Belgique, Luxembourg et Suisse. Nous ne livrons pas encore les DROM-COM.</p>
      <h2>Retard ou colis endommagé</h2>
      <p>Les délais sont indicatifs ; en tout état de cause, la livraison intervient au plus tard 30 jours après la commande. Si votre colis arrive abîmé, notez vos réserves auprès du transporteur et écrivez-nous sous 3 jours à <a href="mailto:${LEGAL.email}">${LEGAL.email}</a> avec une photo : nous renvoyons la commande ou la remboursons. Les produits voyagent à nos risques jusqu’à leur remise entre vos mains.</p>
      <p>Pour un retour, consultez la page <a href="#retours">Retours et échanges</a>.</p>`);
  }

  function viewRetours() {
    return legalPage("Retours et échanges", "retours", "Un retour doit rester simple. Voici comment faire.", `
      <h2>Droit de rétractation de 14 jours</h2>
      <p>Vous disposez de 14 jours à compter de la réception de votre commande pour changer d’avis, sans avoir à vous justifier. Informez-nous par e-mail à <a href="mailto:${LEGAL.email}">${LEGAL.email}</a> ou à l’aide du <a href="#retractation">formulaire de rétractation</a>, puis renvoyez les produits dans les 14 jours suivants.</p>
      <h2>Ce qui peut être retourné</h2>
      <ul>
        <li><strong>Accessoires et coffrets</strong> : dans leur état d’origine, complets et non utilisés.</li>
        <li><strong>Cafés en grains et capsules</strong> : uniquement si le sachet ou la boîte est resté scellé.</li>
      </ul>
      <h2>Ce qui ne peut pas être retourné</h2>
      <ul>
        <li>Les cafés dont l’emballage a été ouvert, pour des raisons d’hygiène et de protection de la santé (article L221-28, 5° du Code de la consommation).</li>
        <li>Les cafés moulus à votre demande, préparés selon vos spécifications (article L221-28, 3°).</li>
      </ul>
      <h2>Notre engagement au-delà de la loi</h2>
      <p>Les accessoires non utilisés peuvent être retournés gratuitement pendant 30 jours : nous vous envoyons une étiquette prépayée. Si votre premier café ne vous plaît pas, écrivez-nous : nous vous en proposons un autre.</p>
      <h2>Frais et remboursement</h2>
      <p>Les frais de retour des cafés sont à votre charge ; ceux des accessoires sont offerts, de même qu’en cas de produit défectueux ou d’erreur de notre part. Nous vous remboursons la totalité des sommes versées, frais de livraison standard inclus, dans les 14 jours suivant votre demande, avec le moyen de paiement utilisé lors de l’achat. Nous pouvons différer le remboursement jusqu’à la réception des produits.</p>
      <h2>Échange</h2>
      <p>Pour échanger un accessoire (couleur, modèle), écrivez-nous : nous vous expédions le nouveau produit dès réception du premier.</p>
      <h2>Adresse de retour</h2>
      <p>${LEGAL.brand}, service retours, ${LEGAL.address}.</p>`);
  }

  function viewRetractation() {
    return legalPage("Formulaire de rétractation", "retractation", "Complétez et renvoyez ce formulaire uniquement si vous souhaitez vous rétracter de votre commande.", `
      <div class="legal-form">
        <p>À l’attention de ${LEGAL.owner}, ${LEGAL.brand}, ${LEGAL.address}, <a href="mailto:${LEGAL.email}">${LEGAL.email}</a> :</p>
        <p>Je vous notifie par la présente ma rétractation du contrat portant sur la vente du bien ci-dessous :</p>
        <p class="line">Commandé le : </p>
        <p class="line">Reçu le : </p>
        <p class="line">Numéro de commande (SL-XXXXXX) : </p>
        <p class="line">Produit(s) concerné(s) : </p>
        <p class="line">Nom du consommateur : </p>
        <p class="line">Adresse du consommateur : </p>
        <p class="line">Signature du consommateur (uniquement en cas de notification sur papier) : </p>
        <p class="line">Date : </p>
      </div>
      <div class="hero-ctas"><a class="btn" href="mailto:${LEGAL.email}?subject=${encodeURIComponent("Rétractation de commande")}">Envoyer par e-mail</a><button class="btn btn--ghost" type="button" data-action="print">Imprimer le formulaire</button></div>
      <p>Vous pouvez aussi nous adresser toute déclaration dénuée d’ambiguïté exprimant votre volonté de vous rétracter. Les conditions sont détaillées dans nos <a href="#cgv">conditions générales de vente</a> et sur la page <a href="#retours">Retours et échanges</a>.</p>`);
  }

  function viewMentions() {
    return legalPage("Mentions légales", "mentions", "", `
      <h2>Éditeur du site</h2>
      <p>Le site est édité par :</p>
      ${SELLER_BLOCK()}
      <p>Directeur de la publication : Quentin Amaro.</p>
      <h2>Hébergement</h2>
      <p>${LEGAL.host}</p>
      <h2>Propriété intellectuelle</h2>
      <p>La marque ${LEGAL.brand}, son logo, les textes, les visuels de packaging et la mise en page du site sont la propriété de ${LEGAL.ownerShort}. Toute reproduction, totale ou partielle, sans autorisation écrite préalable est interdite. Certaines photographies d’ambiance proviennent de la banque d’images Unsplash et sont utilisées conformément à sa licence.</p>
      <h2>Responsabilité</h2>
      <p>Nous veillons à l’exactitude des informations publiées, sans pouvoir garantir l’absence d’erreur. Les liens vers des sites tiers n’engagent pas notre responsabilité quant à leur contenu.</p>
      <h2>Données personnelles et cookies</h2>
      <p>Le traitement de vos données est décrit dans notre <a href="#confidentialite">politique de confidentialité</a>.</p>
      <h2>Contact</h2>
      <p>Pour toute question : <a href="mailto:${LEGAL.email}">${LEGAL.email}</a> ou la page <a href="#contact">Contact</a>.</p>`);
  }

  function viewCgv() {
    return legalPage("Conditions générales de vente", "cgv", "Applicables à toute commande passée sur le site Sillage par un consommateur.", `
      <h2>1. Vendeur</h2>
      ${SELLER_BLOCK()}
      <h2>2. Objet</h2>
      <p>Les présentes conditions régissent la vente à distance de cafés, accessoires, coffrets et cartes cadeaux proposés sur le site. Toute commande vaut acceptation des conditions en vigueur au jour de la commande, que vous reconnaissez avoir lues avant de valider.</p>
      <h2>3. Produits</h2>
      <p>Les caractéristiques essentielles de chaque produit (origine, procédé, profil, contenance, matériaux) figurent sur sa fiche. Les photographies sont aussi fidèles que possible ; la couleur des grains et l’aspect des objets artisanaux peuvent légèrement varier. Les produits sont proposés dans la limite des stocks disponibles.</p>
      <h2>4. Prix</h2>
      <p>Les prix sont indiqués en euros. ${LEGAL.vat} : les prix affichés sont des prix nets, sans TVA. Les frais de livraison sont indiqués avant la validation de la commande et sont offerts en livraison standard dès ${D.FREE_SHIPPING} € d’achat en France métropolitaine. Le prix facturé est celui affiché au moment de la commande.</p>
      <h2>5. Commande</h2>
      <p>Vous sélectionnez vos produits, vérifiez votre panier, indiquez vos coordonnées et votre mode de livraison, puis acceptez les présentes conditions avant de cliquer sur « Commander avec obligation de paiement ». Un e-mail de confirmation récapitulant la commande vous est ensuite adressé. Le contrat est archivé par nos soins et vous est communiqué sur simple demande.</p>
      <h2>6. Paiement</h2>
      <p>Le paiement est exigible à la commande, par carte bancaire (CB, Visa, Mastercard) ou Apple Pay, via un prestataire de paiement sécurisé. Nous n’avons jamais accès à vos données bancaires. La commande n’est traitée qu’après autorisation du paiement.</p>
      <h2>7. Abonnement</h2>
      <p>L’abonnement donne droit à ${Math.round(D.SUB_DISCOUNT * 100)} % de remise sur chaque envoi, au rythme choisi (toutes les 2, 4 ou 6 semaines). Il est sans engagement : vous pouvez changer de café, décaler, suspendre ou résilier à tout moment, sans frais, par e-mail, au plus tard 48 heures avant la date de préparation de l’envoi suivant. Chaque envoi est débité à sa préparation.</p>
      <h2>8. Codes promotionnels et cartes cadeaux</h2>
      <p>Un seul code promotionnel est utilisable par commande ; il n’est ni cumulable ni échangeable contre des espèces. La carte cadeau est valable 12 mois à compter de son achat, en une ou plusieurs fois, sur l’ensemble du site. Elle n’est ni remboursable ni échangeable contre des espèces.</p>
      <h2>9. Livraison</h2>
      <p>Les zones, modes, délais et tarifs sont détaillés sur la page <a href="#livraison">Livraison</a>. Sauf délai indiqué, la livraison intervient au plus tard 30 jours après la commande. En cas de retard, vous pouvez nous enjoindre de livrer dans un délai supplémentaire raisonnable puis, à défaut, résoudre le contrat (articles L216-6 et suivants du Code de la consommation). Les risques vous sont transférés lors de la prise de possession physique des produits.</p>
      <h2>10. Droit de rétractation</h2>
      <p>Vous disposez d’un délai de 14 jours à compter de la réception des produits pour exercer votre droit de rétractation, sans motif ni pénalité, en nous adressant le <a href="#retractation">formulaire de rétractation</a> ou toute déclaration dénuée d’ambiguïté. Les produits doivent nous être renvoyés au plus tard 14 jours après cette notification ; les frais de retour sont à votre charge, sauf pour les accessoires, dont nous offrons le retour. Nous remboursons toutes les sommes versées, y compris les frais de livraison standard, dans les 14 jours suivant la notification, avec le même moyen de paiement ; ce remboursement peut être différé jusqu’à réception des produits ou de la preuve de leur expédition. Votre responsabilité peut être engagée en cas de dépréciation des produits résultant de manipulations autres que celles nécessaires pour établir leur nature et leur bon fonctionnement.</p>
      <p>Conformément à l’article L221-28 du Code de la consommation, le droit de rétractation ne peut être exercé pour les cafés moulus selon vos spécifications, ni pour les cafés dont l’emballage scellé a été ouvert après la livraison et qui ne peuvent être renvoyés pour des raisons d’hygiène ou de protection de la santé.</p>
      <h2>11. Garanties légales</h2>
      <p>Tous nos produits bénéficient de la garantie légale de conformité (articles L217-3 à L217-20 du Code de la consommation) et de la garantie des vices cachés (articles 1641 à 1649 du Code civil).</p>
      <div class="notice"><p>Le consommateur dispose d’un délai de deux ans à compter de la délivrance du bien pour obtenir la mise en œuvre de la garantie légale de conformité en cas d’apparition d’un défaut de conformité. Durant ce délai, le consommateur n’est tenu d’établir que l’existence du défaut de conformité et non la date d’apparition de celui-ci. La garantie légale de conformité emporte obligation de fournir toutes les mises à jour nécessaires au maintien de la conformité du bien. Elle donne au consommateur droit à la réparation ou au remplacement du bien dans un délai de trente jours suivant sa demande, sans frais et sans inconvénient majeur pour lui. Si le bien est réparé dans le cadre de la garantie légale de conformité, le consommateur bénéficie d’une extension de six mois de la garantie initiale. Le consommateur peut obtenir une réduction du prix d’achat en conservant le bien ou mettre fin au contrat en se faisant rembourser intégralement contre restitution du bien, si le vendeur refuse de réparer ou de remplacer le bien, si la réparation ou le remplacement n’intervient pas dans un délai de trente jours, s’ils occasionnent un inconvénient majeur, ou si le défaut de conformité persiste ou est si grave qu’il justifie une réduction de prix ou la résolution immédiate du contrat. Le consommateur n’est alors pas tenu de restituer le bien avant d’avoir été remboursé. Le consommateur peut suspendre le paiement de tout ou partie du prix ou la remise de l’avantage prévu au contrat jusqu’à ce que le vendeur ait satisfait aux obligations qui lui incombent au titre de la garantie légale de conformité. Le vendeur qui fait obstacle de mauvaise foi à la mise en œuvre de la garantie légale de conformité encourt une amende civile d’un montant maximal de 300 000 euros, qui peut être porté jusqu’à 10 % du chiffre d’affaires moyen annuel (article L241-5 du Code de la consommation). Le consommateur bénéficie également de la garantie légale des vices cachés en application des articles 1641 à 1649 du Code civil, pendant une durée de deux ans à compter de la découverte du défaut. Cette garantie donne droit à une réduction de prix si le bien est conservé ou à un remboursement intégral contre restitution du bien.</p></div>
      <h2>12. Service client et réclamations</h2>
      <p>Pour toute question ou réclamation : <a href="mailto:${LEGAL.email}">${LEGAL.email}</a>, ${LEGAL.phone}, ou par courrier à ${LEGAL.address}. Nous répondons sous 24 heures ouvrées.</p>
      <h2>13. Médiation de la consommation</h2>
      <p>En cas de litige non résolu après réclamation écrite auprès de notre service client, vous pouvez recourir gratuitement au médiateur de la consommation dont nous relevons (articles L611-1 et suivants du Code de la consommation) : ${LEGAL.mediator}</p>
      <h2>14. Données personnelles</h2>
      <p>Vos données sont traitées conformément à notre <a href="#confidentialite">politique de confidentialité</a>.</p>
      <h2>15. Droit applicable</h2>
      <p>Les présentes conditions sont soumises au droit français. À défaut de solution amiable, le litige est porté devant la juridiction compétente selon les règles de droit commun. Si vous résidez dans un autre pays de l’Union européenne, vous conservez la protection des dispositions impératives de la loi de votre pays de résidence.</p>`);
  }

  function viewConfidentialite() {
    return legalPage("Confidentialité et cookies", "confidentialite", "Nous collectons le strict nécessaire, nous ne vendons jamais vos données.", `
      <h2>Responsable du traitement</h2>
      <p>${LEGAL.owner}, exploitant de ${LEGAL.brand}, ${LEGAL.address}. Contact : <a href="mailto:${LEGAL.email}">${LEGAL.email}</a>.</p>
      <h2>Données collectées et finalités</h2>
      <table class="spec"><thead><tr><th>Finalité</th><td><strong>Données · Base légale · Durée</strong></td></tr></thead><tbody>
        <tr><th scope="row">Traitement des commandes et abonnements</th><td>Identité, adresses, e-mail, téléphone, contenu de la commande · Exécution du contrat · 3 ans après le dernier achat, puis archivage</td></tr>
        <tr><th scope="row">Facturation et comptabilité</th><td>Factures et pièces comptables · Obligation légale · 10 ans</td></tr>
        <tr><th scope="row">Lettre de torréfaction</th><td>E-mail · Consentement · Jusqu’au désabonnement, ou 3 ans sans interaction</td></tr>
        <tr><th scope="row">Réponse à vos messages</th><td>Nom, e-mail, message · Intérêt légitime · 3 ans après le dernier échange</td></tr>
        <tr><th scope="row">Prévention de la fraude au paiement</th><td>Données de transaction, traitées par le prestataire de paiement · Intérêt légitime · Durée fixée par le prestataire</td></tr>
      </tbody></table>
      <h2>Destinataires</h2>
      <p>Vos données ne sont communiquées qu’aux prestataires strictement nécessaires : transporteurs (La Poste Colissimo, Chronopost, réseau de points relais), prestataire de paiement, hébergeur du site (GitHub, Inc., États-Unis) et outil d’envoi d’e-mails. Les transferts vers les États-Unis sont encadrés par le cadre de protection des données UE–États-Unis (Data Privacy Framework) ou par les clauses contractuelles types de la Commission européenne. Ils agissent sur nos instructions et sont tenus à la confidentialité. Aucune donnée n’est vendue ni louée.</p>
      <h2>Vos droits</h2>
      <p>Vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité, ainsi que du droit de retirer votre consentement à tout moment et de définir des directives sur le sort de vos données après votre décès. Pour les exercer, écrivez à <a href="mailto:${LEGAL.email}">${LEGAL.email}</a> ; nous répondons sous un mois. Vous pouvez également introduire une réclamation auprès de la CNIL (cnil.fr). Pour ne plus être démarché par téléphone, vous pouvez vous inscrire gratuitement sur la liste Bloctel (bloctel.gouv.fr).</p>
      <h2>Sécurité</h2>
      <p>Le site est servi en HTTPS. Les paiements sont traités par un prestataire certifié PCI-DSS : nous ne voyons ni ne conservons vos données de carte.</p>
      <h2>Cookies et stockage local</h2>
      <p>Le site n’utilise aucun cookie publicitaire ni de mesure d’audience. Il conserve uniquement dans votre navigateur le contenu de votre panier, ce qui est strictement nécessaire au service que vous demandez et ne requiert donc pas de consentement. Les polices de caractères sont chargées depuis les serveurs de Google Fonts, qui reçoivent à cette occasion votre adresse IP.</p>
      <p>Si nous ajoutons un jour des outils de mesure d’audience ou de publicité, un bandeau vous permettra de les accepter ou de les refuser, aussi simplement l’un que l’autre.</p>`);
  }
  function view404() {
    return { title: "Page introuvable", html: `<div class="wrap" style="padding-block:5rem 7rem"><div class="empty"><p class="eyebrow">Erreur 404</p><p class="display" style="font-size:2.4rem">Cette page s’est évaporée.</p><p class="lead">Le lien est peut-être ancien, ou le produit n’est plus disponible.</p><div class="hero-ctas"><a class="btn" href="#accueil">Retour à l’accueil</a><a class="btn btn--ghost" href="#boutique">Voir les cafés</a></div></div></div>` };
  }

  /* =========================================================
     ROUTEUR
     ========================================================= */
  const VIEWS = {
    boutique: () => viewCatalog(null, null), panier: viewCart, commande: viewCheckout, confirmation: viewConfirmation,
    guide: viewGuide, "trouver-mon-cafe": viewTrouver, abonnement: viewAbonnement, maison: viewMaison, faq: viewFaq,
    contact: viewContact, livraison: viewLivraison, mentions: viewMentions, recherche: viewSearch,
    cgv: viewCgv, confidentialite: viewConfidentialite, retours: viewRetours, retractation: viewRetractation
  };
  function resolve(h) {
    if (!h || h === "accueil") return viewHome();
    if (VIEWS[h]) return VIEWS[h]();
    if (h.indexOf("categorie-") === 0) {
      const parts = h.slice(10).split("--");
      return CAT[parts[0]] ? viewCatalog(parts[0], parts[1] || null) : view404();
    }
    if (h.indexOf("produit-") === 0) {
      const p = BY_ID[h.slice(8)];
      return p ? viewProduct(p) : view404();
    }
    return view404();
  }
  function navKey(h) {
    if (h.indexOf("categorie-accessoires") === 0 || (h.indexOf("produit-") === 0 && BY_ID[h.slice(8)] && BY_ID[h.slice(8)].cat === "accessoires")) return "accessoires";
    if (h.indexOf("categorie-coffrets") === 0 || (h.indexOf("produit-") === 0 && BY_ID[h.slice(8)] && BY_ID[h.slice(8)].cat === "coffrets")) return "coffrets";
    if (h === "boutique" || h.indexOf("categorie-") === 0 || h.indexOf("produit-") === 0) return "cafes";
    return h;
  }
  function route() {
    closeOverlays(true);
    let h = "";
    try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) { h = location.hash.slice(1); }
    let view;
    try { view = resolve(h); }
    catch (err) { console.error(err); view = view404(); }
    const main = $("#main");
    main.innerHTML = view.html;
    main.classList.remove("route-enter"); void main.offsetWidth; main.classList.add("route-enter");
    document.title = view.title + " — Sillage";
    const nk = navKey(h);
    $$(".nav-link").forEach((a) => a.classList.toggle("active", a.getAttribute("data-nav") === nk));
    const header = $("#header");
    if (header.matches(":hover")) header.classList.add("nav-quiet");
    try { window.scrollTo({ top: 0, left: 0, behavior: "instant" }); } catch (e) { window.scrollTo(0, 0); }
    if (view.after) view.after();
    main.focus({ preventScroll: true });
  }
  function go(hash) {
    if (location.hash === hash) route();
    else location.hash = hash;
  }

  /* =========================================================
     ÉVÉNEMENTS
     ========================================================= */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-action]");
    if (!t) return;
    const a = t.getAttribute("data-action");
    switch (a) {
      case "open-cart": openCart(); break;
      case "open-menu": openOverlay($("#menu-drawer")); break;
      case "open-search": openOverlay($("#search-panel"), "#search-input"); renderSearchResults(); break;
      case "open-filters": openOverlay($("#filters")); break;
      case "close": closeOverlays(); break;
      case "toggle-theme": toggleTheme(); break;
      case "skip": $("#main").focus(); break;
      case "print": window.print(); break;
      case "quick-add": {
        const p = BY_ID[t.getAttribute("data-id")];
        addToCart({ id: p.id });
        if (t.getAttribute("data-stay")) toast(`${esc(p.name)} ajouté au panier.`);
        else openCart();
        break;
      }
      case "line-qty": {
        const key = t.getAttribute("data-key");
        const it = state.cart.items.find((x) => x.key === key);
        if (it) setQty(key, it.q + Number(t.getAttribute("data-d")));
        break;
      }
      case "line-remove": {
        const key = t.getAttribute("data-key");
        const it = state.cart.items.find((x) => x.key === key);
        if (it) {
          state.undo = Object.assign({}, it);
          setQty(key, 0);
          toast(`${esc(BY_ID[it.id].name)} retiré du panier.`, "Annuler", "undo-remove");
        }
        break;
      }
      case "undo-remove":
        if (state.undo) { addToCart(state.undo); state.undo = null; $("#toasts").innerHTML = ""; }
        break;
      case "remove-promo": state.cart.promo = ""; saveCart(); cartChanged(false); break;
      case "pqty": {
        ps.q = clamp(ps.q + Number(t.getAttribute("data-d")), 1, 99);
        $("#p-qty").value = ps.q;
        updateBuy();
        break;
      }
      case "add-current": {
        const p = BY_ID[ps.id];
        addToCart({ id: p.id, v: ps.v, g: ps.g, s: ps.mode === "abonnement" ? Number(ps.freq) : 0, o: ps.o, q: ps.q });
        openCart();
        break;
      }
      case "add-fbt": {
        const p = BY_ID[ps.id];
        addToCart({ id: p.id, v: ps.v, g: ps.g, s: ps.mode === "abonnement" ? Number(ps.freq) : 0, o: ps.o, q: 1 });
        $$("[data-fbt]").forEach((c) => { if (c.checked) addToCart({ id: c.value }); });
        openCart();
        break;
      }
      case "gallery": {
        ps.img = Number(t.getAttribute("data-i"));
        const p = BY_ID[ps.id];
        const v = galleryViews(p)[ps.img];
        if (v && v.opt) {
          ps.o = v.opt;
          const r = $$('input[name="opt"]').find((x) => x.value === v.opt);
          if (r) r.checked = true;
        }
        renderGallery();
        break;
      }
      case "quiz":
        quiz.a[t.getAttribute("data-k")] = t.getAttribute("data-v");
        quiz.step += 1;
        renderQuiz();
        break;
      case "quiz-back": quiz.step = Math.max(0, quiz.step - 1); renderQuiz(); break;
      case "quiz-restart": quiz.step = 0; quiz.a = {}; renderQuiz(); break;
      case "shop":
        state.preset = { k: t.getAttribute("data-k"), v: t.getAttribute("data-v") };
        go("#boutique");
        break;
      case "alt-tab":
        altTab = t.getAttribute("data-v");
        $$('[data-action="alt-tab"]').forEach((b) => b.setAttribute("aria-pressed", String(b === t)));
        $("#alt-list").innerHTML = altListHTML();
        break;
      case "ritual-tab":
        ritualTab = t.getAttribute("data-v");
        $$('[data-action="ritual-tab"]').forEach((b) => b.setAttribute("aria-pressed", String(b === t)));
        $("#ritual").innerHTML = ritualHTML();
        break;
      case "unfilter": {
        const k = t.getAttribute("data-k");
        if (k === "__price") cat.max = null;
        else if (cat.f[k]) cat.f[k].delete(t.getAttribute("data-v"));
        renderResults();
        break;
      }
      case "clear-filters": resetFilters(); { const s = $("#sort"); if (s) s.value = "pertinence"; } renderResults(); break;
      case "search-suggest": $("#search-input").value = t.getAttribute("data-v"); renderSearchResults(); $("#search-input").focus(); break;
      case "search-all": state.searchQ = $("#search-input").value.trim(); go("#recherche"); break;
      case "scroll-to": { const el = document.getElementById(t.getAttribute("data-target")); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); break; }
      case "copy-code": {
        const done = () => toast("Code copié dans le presse-papiers.");
        try { navigator.clipboard.writeText("BIENVENUE10").then(done, () => toast("Copiez le code BIENVENUE10 manuellement.")); }
        catch (err) { toast("Copiez le code BIENVENUE10 manuellement."); }
        break;
      }
      default: break;
    }
  });

  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.matches("[data-filter]")) {
      const s = selected(t.getAttribute("data-filter"));
      if (t.checked) s.add(t.value); else s.delete(t.value);
      renderResults(t.id);
      return;
    }
    if (t.matches("[data-sort]")) { cat.sort = t.value; renderResults(); return; }
    if (t.matches("[data-price]")) { renderResults(t.id); return; }
    if (t.matches("[data-gift]")) { state.cart.gift = t.checked; saveCart(); cartChanged(false); const el = document.getElementById(t.id); if (el) el.focus({ preventScroll: true }); return; }
    if (t.matches("[data-line]")) { setQty(t.getAttribute("data-line"), parseInt(t.value, 10) || 1); return; }
    if (t.matches("[data-fbt]")) { updateFbt(); return; }
    if (t.name === "ship" && t.closest("#checkout-form")) { state.ship = t.value; $("#checkout-summary").innerHTML = checkoutSummaryInner(); return; }
    if (!ps || !t.closest(".pinfo")) return;
    const p = BY_ID[ps.id];
    if (t.name === "variant") {
      ps.v = Number(t.value);
      if (p.art === "giftcard" && ps.img === 1) renderGallery();
      updateBuy();
    } else if (t.name === "grind") ps.g = t.value;
    else if (t.name === "mode") { ps.mode = t.value; updateBuy(); }
    else if (t.id === "freq") ps.freq = t.value;
    else if (t.name === "opt") {
      ps.o = t.value;
      const idx = p.options.values.indexOf(t.value);
      if (galleryViews(p).length > 1) ps.img = idx;
      renderGallery();
    } else if (t.id === "p-qty") {
      ps.q = clamp(parseInt(t.value, 10) || 1, 1, 99);
      t.value = ps.q;
      updateBuy();
    }
  });

  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.id === "search-input") renderSearchResults();
    else if (t.matches("[data-price]")) {
      cat.max = Number(t.value);
      const b = priceBounds();
      if (cat.max >= b.max) cat.max = null;
      const lbl = $("#f-price-val");
      if (lbl) lbl.textContent = "Jusqu’à " + t.value + " €";
      const list = cat.base.filter((p) => matches(p));
      $("#grid").innerHTML = list.length ? sorted(list).map(card).join("") : `<div class="empty" style="grid-column:1/-1"><p class="display" style="font-size:1.6rem">Aucun produit sous ce prix.</p></div>`;
      $("#count").textContent = list.length + " produit" + (list.length > 1 ? "s" : "");
    }
  });

  document.addEventListener("submit", (e) => {
    const f = e.target;
    const kind = f.getAttribute("data-form");
    if (!kind) return;
    e.preventDefault();
    if (kind === "newsletter") {
      const v = f.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { $("#nl-msg").textContent = "Saisissez une adresse e-mail valide, par exemple nom@domaine.fr."; f.email.focus(); return; }
      store.set("sillage-nl", true);
      $("#nl-box").innerHTML = `<div style="display:grid;gap:.8rem"><p><strong>Bienvenue.</strong> Voici votre code de bienvenue, valable sur votre première commande :</p><div class="code-reveal"><span>BIENVENUE10</span><button class="btn btn--sm" type="button" data-action="copy-code">Copier</button></div></div>`;
    } else if (kind === "promo") {
      const code = f.code.value.trim().toUpperCase().replace(/\s+/g, "");
      const msg = f.parentElement.querySelector("[data-promo-msg]");
      if (!code) { if (msg) msg.textContent = "Saisissez un code."; return; }
      if (D.PROMOS[code]) { state.cart.promo = code; saveCart(); cartChanged(false); toast("Code " + esc(code) + " appliqué : " + esc(D.PROMOS[code].label) + "."); }
      else if (msg) msg.textContent = "Ce code n’existe pas ou a expiré. Vérifiez son orthographe.";
    } else if (kind === "search") {
      const q = $("#search-input").value.trim();
      if (!q) return;
      const res = searchProducts(q);
      if (res.length === 1) go("#produit-" + res[0].id);
      else { state.searchQ = q; go("#recherche"); }
    } else if (kind === "search-page") {
      state.searchQ = f.q.value.trim();
      route();
    } else if (kind === "checkout") {
      if (!state.cart.items.length) { route(); return; }
      if (!validateCheckout(f)) return;
      { const ok = f.cgv.checked; f.cgv.closest(".field").classList.toggle("invalid", !ok); $("#cgv-err").textContent = ok ? "" : "Veuillez accepter les conditions générales de vente pour commander."; if (!ok) { f.cgv.focus(); return; } }
      const t = totals(state.ship);
      state.lastOrder = {
        number: "SL-" + String(Math.floor(100000 + Math.random() * 900000)),
        prenom: f.prenom.value.trim(), email: f.email.value.trim(), ship: state.ship, shipCost: t.ship, total: t.total, count: t.count,
        address: [f.adresse.value.trim(), f.complement.value.trim(), f.cp.value.trim() + " " + f.ville.value.trim(), f.pays.options[f.pays.selectedIndex].text].filter(Boolean).join(", ")
      };
      state.cart = { items: [], promo: "", gift: false };
      saveCart();
      renderDrawer();
      updateBadge(false);
      go("#confirmation");
    } else if (kind === "contact") {
      const checks = [["c-nom", (v) => v.length > 0 || "Indiquez votre nom."], ["c-email", (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || "Saisissez une adresse e-mail valide."], ["c-msg", (v) => v.length >= 10 || "Votre message doit contenir au moins 10 caractères."]];
      let first = null;
      checks.forEach(([id, fn]) => {
        const el = document.getElementById(id), r = fn(el.value.trim());
        el.closest(".field").classList.toggle("invalid", r !== true);
        document.getElementById(id + "-err").textContent = r === true ? "" : r;
        if (r !== true && !first) first = el;
      });
      if (first) { first.focus(); return; }
      f.reset();
      toast("Merci, votre message a bien été pris en compte. Réponse sous 24 h ouvrées.");
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && openEl) { closeOverlays(); return; }
    if (e.key === "Tab") { $("#header").classList.remove("nav-quiet"); trapTab(e); }
  });
  document.addEventListener("pointerover", (e) => {
    const c = e.target.closest(".card.has-alt");
    if (!c) return;
    const b = $(".img.b", c);
    if (b && !b.firstChild) { const p = BY_ID[c.getAttribute("data-alt")]; if (p) b.innerHTML = altArt(p); }
  });

  function init() {
    const th = store.get("sillage-theme", null);
    document.documentElement.setAttribute("data-theme", "light");
    renderChrome();
    const header = $("#header");
    header.addEventListener("mouseleave", () => header.classList.remove("nav-quiet"));
    $("#scrim").addEventListener("click", () => closeOverlays());
    if (window.matchMedia) {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      if (mq.addEventListener) mq.addEventListener("change", syncThemeIcon);
    }
    renderDrawer();
    updateBadge(false);
    window.addEventListener("hashchange", route);
    route();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
