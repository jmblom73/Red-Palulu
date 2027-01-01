/* Tv: het spel op een televisie, met alleen de pijltjes, OK en Terug (wens van Jeroen, 25-12-2026).
   - Op een tv zet deze pagina zichzelf in een kader van ongeveer 1152 breed en vergroot dat, zodat alles vanaf de bank te lezen is.
   - In het boekje springen de pijltjes naar de dichtstbijzijnde knop. OK drukt erop, Terug gaat één stap terug.
   - Houd je OK in het menu een seconde vast, dan schuiven de pijltjes een muis over het beeld en klikt OK (wens van Jeroen, 1-1-2027). Nog een keer vasthouden zet de pijltjes terug.
   - Tijdens een ren of training worden dezelfde knoppen de besturing. Beweegt de tv een aanwijzer, dan staan alle knoppen in beeld (stand 'muis').
   Dit bestand staat in de kop van de pagina, vóór al het andere: zo hoeft een tv het spel maar één keer te laden. */
self.Tv = (() => {
  const SL = 'red-palulu-tv', NAAM = 'palulu-tv', BREED = 1152, HOOG = 600, H = document.documentElement, vraag = new URLSearchParams(location.search);
  let keus = 'auto'; try { keus = localStorage.getItem(SL) || 'auto'; } catch (e) { }
  const herken = /SMART-?TV|Smart TV|Tizen(?!.*Mobile)|Web0S|webOS\.TV|HbbTV|NetCast|VIDAA|BRAVIA|Android ?TV|Google ?TV|\bAFT[A-Z]|CrKey|DTV|PhilipsTV/i.test(navigator.userAgent);
  const schijf = location.protocol === 'file:'; // van schijf geopend mag een pagina niet bij haar eigen kader: daar doet de tv-stand niet mee
  const kader = !schijf && self !== top && self.name === NAAM, aan = !schijf && (kader || vraag.has('tv') || location.hash === '#tv' || (keus === 'auto' ? herken : keus === 'aan'));
  const doc = kader ? parent.document : document; // het hele scherm vullen doet de buitenste pagina
  function zet(w) { try { w === 'auto' ? localStorage.removeItem(SL) : localStorage.setItem(SL, w); } catch (e) { } const l = kader ? parent.location : location; if (l.search || l.hash) l.replace(l.pathname); else l.reload(); }

  /* ---------- de buitenste pagina: alleen een kader, vergroot naar het scherm ---------- */
  if (aan && self === top) {
    // <plaintext> maakt van de rest van deze pagina gewone tekst, zodat het spel alleen in het kader laadt
    document.write(`<style>html,body{margin:0;height:100%;overflow:hidden;background:#f5c918}#tv{position:fixed;left:0;top:0;border:0;transform-origin:0 0}</style><iframe id="tv" name="${NAAM}" title="Red Palulu" allow="fullscreen; autoplay" src="${location.pathname}?tv=${vraag.get('tv') === '1' ? 2 : 1}"></iframe><plaintext hidden>`);
    const f = document.getElementById('tv'), pas = () => { const z = Math.min(innerWidth / BREED, innerHeight / HOOG); f.style.width = Math.ceil(innerWidth / z) + 'px'; f.style.height = Math.ceil(innerHeight / z) + 'px'; f.style.transform = `scale(${z})`; }, scherp = () => { f.focus(); try { f.contentWindow.focus(); } catch (e) { } };
    pas(); addEventListener('resize', pas); document.addEventListener('fullscreenchange', () => { pas(); scherp(); }); f.addEventListener('load', scherp); addEventListener('focus', () => setTimeout(scherp, 0));
    // komt een toets toch hier aan, geef hem dan door
    for (const s of ['keydown', 'keyup']) addEventListener(s, e => { const t = f.contentWindow?.Tv; if (t?.toets?.(e)) e.preventDefault(); scherp(); }, true);
    return { aan, kader: false, buiten: true };
  }
  if (!aan) return { aan: false, herken, get keus() { return keus; }, zet, doc, kan: self === top && !schijf };

  /* ---------- in het spel ---------- */
  const $ = i => document.getElementById(i), zicht = i => { const e = $(i); return !!e && !e.hidden; }, spel = () => self.__spel;
  const TOETS = { ArrowLeft: 'links', ArrowRight: 'rechts', ArrowUp: 'op', ArrowDown: 'neer', Enter: 'ok', Select: 'ok', Accept: 'ok', Escape: 'terug', GoBack: 'terug', BrowserBack: 'terug', XF86Back: 'terug', MediaPlayPause: 'speel', MediaPlay: 'speel', MediaPause: 'speel' };
  // Samsung geeft soms alleen een nummer: 10009 is Terug, 65376 en 65385 komen van het schermtoetsenbord. 461 is Terug bij LG
  const NUMMER = { 37: 'links', 38: 'op', 39: 'rechts', 40: 'neer', 13: 'ok', 27: 'terug', 10009: 'terug', 461: 'terug', 166: 'terug', 10252: 'speel', 415: 'speel', 19: 'speel', 65376: 'ok', 29443: 'ok', 65385: 'terug' }, CODE = { Enter: 'ok', NumpadEnter: 'ok', Select: 'ok' };
  const welke = e => TOETS[e.key] || NUMMER[e.keyCode] || CODE[e.code] || (e.keyCode === 8 && !schrijft ? 'terug' : '');
  const KIES = 'button,input:not([type=hidden]),select,summary,a[href],.hboek', tekst = e => e?.matches?.('input:not([type=range],[type=checkbox])');
  let modus = 'knop', schrijft = null, pauze = false, rij = false, rijT = 0, scherpT = 0, laatst = -1e4, terugT = -1e4, okT = -1e4, knopT = -1e4, gidsWas = '', toen = '', diep = 0, wegT = -1e4; const geheugen = {}, in_ = {}, vast = {};
  const nu = () => performance.now(), zetModus = m => { modus = m; H.dataset.tv = m; sluitRij(); }; H.dataset.tv = modus;

  // de gids legt de knoppen uit terwijl de honden al klaarstaan: dan wacht de ren tot je hem start
  const uitleg = () => zicht('gids') && zicht('hud') && $('gids').dataset.op === 'koers'; let gewacht = false;
  // welk scherm heeft de knoppen: het boekje en alles wat je kiest ('menu'), of de besturing van een ren, de haas of een training
  function waar() {
    if (zicht('laad')) return 'laad'; if (zicht('instel') || zicht('handboek') || zicht('uitslag')) return 'menu';
    if (zicht('hud')) { const h = $('hud'); if ($('spuitleg') || pauze || $('pauze')) return 'menu'; if (h.className === 'speel') return 'speel'; if ($('gas')) return 'haas'; if (h.classList.contains('koers')) return rij || uitleg() ? 'menu' : 'koers'; }
    return 'menu';
  }
  function laag() {
    for (const i of ['instel', 'handboek', 'uitslag']) if (zicht(i)) return [$(i)]; const g = zicht('gids') ? [$('gids')] : [];
    if (uitleg()) return g; if (zicht('hud')) return $('spuitleg') ? [$('spuitleg')] : $('pauze') ? [$('pauze')] : pauze ? [$('spk')] : [$('knoppen') || $('hud'), ...g];
    return ['boek', 'tand', 'hulp', 'terug', 'voorbeeld'].filter(zicht).map($).concat(g);
  }

  /* ---------- kiezen met de pijltjes ---------- */
  const dichtvak = e => !!(e.matches('summary') ? e.parentElement.parentElement : e)?.closest('details:not([open])') /* in een dichte openklapregel: die knop is er nog niet, anders kwam je niet voorbij de laatste regel */, kan = e => !e.disabled && e.getClientRects().length > 0 && !dichtvak(e) && getComputedStyle(e).visibility !== 'hidden', plek = e => e.getBoundingClientRect(), leesvak = e => e.matches('.hboek,.blad');
  // een blad zonder knoppen, zoals de prijzenkast, is zelf te kiezen: dan schuiven de pijltjes de tekst
  const lijst = () => laag().flatMap(l => { const k = [...(l.matches(KIES) ? [l] : []), ...l.querySelectorAll(KIES)].filter(kan), b = l.querySelector('.blad'); if (b && !k.some(e => b.contains(e))) { b.tabIndex = -1; k.push(b); } return k; });
  const rol = e => { for (; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e).overflowY; if ((s === 'auto' || s === 'scroll') && e.scrollHeight > e.clientHeight + 4) return e; } return null; };
  const inBeeld = (q, v) => q.bottom > v.top + 6 && q.top < v.bottom - 6;
  // een knop die uit beeld is geschoven telt van buiten het vak mee aan de rand waar hij achter zit
  function schijn(e) {
    const q = plek(e), S = rol(e.parentElement), V = S && plek(S); if (!S || inBeeld(q, V)) return q; const boven = q.bottom <= V.top + 6, y = boven ? V.top : V.bottom - 8;
    return { left: q.left, right: q.right, width: q.width, height: 40, top: y, bottom: y + 8, ver: boven ? V.top - q.bottom : q.top - V.bottom };
  }
  function beste(r, k, l, ruim, P = plek) { // de dichtstbijzijnde in die richting; recht ervoor telt zwaarder dan schuin
    const v = k === 'op' || k === 'neer', mx = (r.left + r.right) / 2, my = (r.top + r.bottom) / 2; let w = null, s = 1e9;
    for (const e of l) { const q = P(e), qx = (q.left + q.right) / 2, qy = (q.top + q.bottom) / 2, d = k === 'neer' ? q.top - r.bottom : k === 'op' ? r.top - q.bottom : k === 'rechts' ? q.left - r.right : r.left - q.right, m = k === 'neer' ? qy - my : k === 'op' ? my - qy : k === 'rechts' ? qx - mx : mx - qx;
      if (m <= 1 || d < -.5 * Math.min(v ? r.bottom - r.top : r.right - r.left, v ? q.height : q.width)) continue; const dwars = v ? Math.max(0, q.left - r.right, r.left - q.right) : Math.max(0, q.top - r.bottom, r.top - q.bottom); if (!v && !ruim && dwars > 24) continue;
      const p = Math.max(0, d) + dwars * 2.2 + Math.abs(v ? qx - mx : qy - my) * .22 + (q.ver || 0) * .01; if (p < s) { s = p; w = e; } }
    return w;
  }
  let naarT = -1e4, naarE = null;
  function naar(e) {
    if (!e) return; naarT = nu(); naarE = e; if (tekst(e)) e.readOnly = true; e.focus({ preventScroll: true }); const n = e.closest('.namen,#knoppen>div'); if (n && n.scrollWidth > n.clientWidth) { const a = plek(e), b = plek(n); if (a.left < b.left + 14) n.scrollLeft -= b.left + 14 - a.left; else if (a.right > b.right - 14) n.scrollLeft += a.right - b.right + 14; }
    schuifMee(e); onthoud(e);
  }
  function schuifMee(e) {
    if (!leesvak(e)) { const R = rol(e.parentElement); if (R) { const v = plek(R), q = plek(e), g = Math.min(64, v.height * .14); if (q.top < v.top + g || q.height > v.height - 2 * g) R.scrollTop -= v.top + g - q.top; else if (q.bottom > v.bottom - g) R.scrollTop += q.bottom - v.bottom + g; } }
  }
  const sleutel = e => e.id ? '#' + CSS.escape(e.id) : e.dataset.naar ? `[data-naar="${e.dataset.naar}"]` : e.dataset.doe ? `[data-doe="${e.dataset.doe}"]${e.dataset.w != null ? `[data-w="${CSS.escape(e.dataset.w)}"]` : ''}` : '';
  const laagNaam = () => laag()[0]?.id || 'boek', onthoud = e => { const q = plek(e); geheugen[laagNaam()] = { s: sleutel(e), r: { left: q.left, right: q.right, top: q.top, bottom: q.bottom }, tab: spel()?.tab, skip: !!e.closest('.skip') }; };
  function schuif(k) {
    let a = document.activeElement; const l = lijst(); if (!l.length) return; if (!a || !l.includes(a)) { a = zoek(l); return naar(a); }
    if (a.matches('input[type=range]') && (k === 'links' || k === 'rechts')) { k === 'links' ? a.stepDown() : a.stepUp(); return a.dispatchEvent(new Event('input', { bubbles: true })); }
    if (a.matches('select') && (k === 'links' || k === 'rechts')) return kiesOptie(a, k === 'links' ? -1 : 1);
    if (k === 'links' && a.matches('.hboek')) { const h = l.find(e => e.matches('[data-naar][aria-current=true]')); if (h) return naar(h); } // terug naar het hoofdstuk dat je leest
    const v = k === 'op' || k === 'neer', weg = k === 'neer' ? 1 : -1; if (leesvak(a) && v) { naarT = -1e4; const rest = weg > 0 ? a.scrollHeight - a.clientHeight - a.scrollTop : a.scrollTop; if (rest > 3 || a.matches('.hboek')) return a.scrollBy({ top: weg * Math.min(rest, a.clientHeight * .6) }); }
    const R = rol(a.parentElement), q = plek(a), V = R && plek(R); let r = q; if (R && !inBeeld(q, V) && !v) return schuifMee(a); if (R && !inBeeld(q, V)) r = { left: q.left, right: q.right, top: k === 'neer' ? V.top - 1 : V.bottom + 1, bottom: k === 'neer' ? V.top - 1 : V.bottom + 1 };
    const buiten = l.filter(e => { const S = rol(e.parentElement); return e !== a && (R ? S !== R : true) && (!S || inBeeld(plek(e), plek(S)) || !l.some(x => rol(x.parentElement) === S && inBeeld(plek(x), plek(S)))); }), zelfde = R ? l.filter(e => e !== a && rol(e.parentElement) === R) : buiten, t = beste(r, k, r === q ? zelfde : zelfde.concat(a), 0, R ? plek : schijn);
    if (!v || !R) { if (t) return naar(t); }
    else { // staat er tekst tussen, dan schuift die eerst voorbij
      if (t) { const p = plek(t), ver = k === 'neer' ? p.top - V.bottom : V.top - p.bottom; if (ver < V.height * .2) return naar(t); }
      naarT = -1e4; const rest = k === 'neer' ? R.scrollHeight - R.clientHeight - R.scrollTop : R.scrollTop; if (rest > 3) { const was = R.scrollTop; R.scrollBy({ top: weg * Math.min(rest, V.height * .6), behavior: 'instant' }); if (Math.abs(R.scrollTop - was) > .5) return; } /* soms telt het blad meer hoogte dan er te schuiven valt: dan kwam je niet bij de rode knop */ if (t) return naar(t);
    }
    naar(beste(r, k, buiten, 0, schijn) || beste(r, k, buiten, 1, schijn));
  }
  function kiesOptie(e, n) { const l = [...e.options]; e.selectedIndex = (e.selectedIndex + n + l.length) % l.length; const s = sleutel(e); e.dispatchEvent(new Event('change', { bubbles: true })); setTimeout(() => { const f = s && document.querySelector(s); if (f) naar(f); }, 0); }
  // de knop die oplicht als er nog niets gekozen is: waar je was, wat de gids aanwijst, of de grote rode knop
  function zoek(l) {
    const g = geheugen[laagNaam()], zelfde = g && (laagNaam() !== 'boek' || g.tab === spel()?.tab), f = zelfde && g.s && l.find(e => e.matches(g.s) && (g.skip || !e.closest('.skip'))); if (f) return f; const w = document.querySelector('.wijs'), wl = w && l.filter(e => w === e || w.contains(e)); if (wl?.length) return wl[0];
    const zien = l.filter(e => { const R = rol(e.parentElement); return !R || inBeeld(plek(e), plek(R)); }); if (zelfde && g.r) { const x = (g.r.left + g.r.right) / 2, y = (g.r.top + g.r.bottom) / 2, a = e => { const q = plek(e); return Math.hypot(Math.max(0, q.left - x, x - q.right), 1.6 * Math.max(0, q.top - y, y - q.bottom)); }; return zien.sort((p, q) => a(p) - a(q)).find((e, i, r) => !e.closest('.skip') || r.length < 2); } // niet vanzelf op "Niet gaan"
    return zien.find(e => e.matches('.groot')) || l.find(e => e.matches('.groot')) || zien.find(e => e.matches('[aria-pressed=true]')) || zien[0];
  }
  function schrijf(e) { schrijft = e; e.readOnly = false; e.blur(); e.focus(); try { e.select(); } catch (x) { } }
  function klaar() { klaarT = nu(); const e = schrijft; schrijft = null; if (!e) return; e.blur(); e.readOnly = true; if (e.isConnected && modus === 'knop') naar(e); }
  function druk() {
    const l = lijst(), a = document.activeElement; if (!a || !l.includes(a)) return naar(zoek(l)); if (leesvak(a)) return; if (tekst(a)) return schrijf(a); if (a.matches('select')) return kiesOptie(a, 1); if (a.matches('input[type=range]')) return;
    const R = rol(a.parentElement); if (R && !inBeeld(plek(a), plek(R))) return schuifMee(a); // eerst laten zien wat je indrukt
    onthoud(a); const hoofdstuk = a.dataset.naar; a.click(); if (hoofdstuk) document.querySelector('.hboek')?.focus({ preventScroll: true }); setTimeout(bij, 0);
  }

  /* ---------- de eigen muis: de pijltjes schuiven hem, OK klikt ----------
     Een tv-browser kiest zelf of hij een aanwijzer geeft, daar kan een pagina niets aan veranderen. Daarom tekent het spel er zelf een.
     In een training, bij de haas en bij Samen spelen sturen de pijltjes gewoon de hond, en komt de muis terug zodra er weer iets te kiezen is. */
  const MUISL = 'red-palulu-tv-muis', WID = 7707, W = { x: -1, y: -1, k: {}, sinds: 0, was: 0, raf: 0, neer: null, kijk: 0, echt: false, echtT: -1e4 }; let eigen = false; try { eigen = localStorage.getItem(MUISL) === '1'; } catch (e) { }
  { const P = Element.prototype.setPointerCapture; Element.prototype.setPointerCapture = function (i) { if (i !== WID) return P.call(this, i); }; } // onze muis is voor de browser geen echte
  const wijsNu = () => { if (!eigen || W.echt || rij || filmAan() || !$('hud') || H.classList.contains('bloot')) return false; const w = waar(); return w === 'menu' || w === 'koers' && !(typeof Samen !== 'undefined' && Samen.aan) && !$('hud').classList.contains('opening'); };
  const teken = (i, x = '') => { let e = $(i); if (!e) { e = document.createElement('div'); e.id = i; e.setAttribute('aria-hidden', 'true'); e.innerHTML = x; e.hidden = true; document.body.append(e); } return e; };
  const wijzer = () => teken('tvwijzer', '<svg viewBox="0 0 24 30" width="100%" height="100%"><path d="M2 2v22l5.600-5 3.700 8.400 4.100-1.800-3.700-8.200 7.600-.7z" fill="#fff" stroke="#17140f" stroke-width="2.200" stroke-linejoin="round"/></svg>'), rand = () => teken('tvkader');
  const knopBij = (x, y) => { const e = document.elementFromPoint(x, y)?.closest?.(KIES); return e && !leesvak(e) && !e.disabled ? e : null; };
  // net naast een knop telt ook: met pijltjes mik je minder fijn dan met een echte muis
  const doel = () => { let e = knopBij(W.x, W.y); for (const r of [9, 18]) for (const [a, b] of [[0, -1], [0, 1], [-1, 0], [1, 0], [-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) { if (e) return e; e = knopBij(W.x + a * r, W.y + b * r); } return e; };
  function toonMuis(aan) {
    const e = wijzer(), q = rand(); e.hidden = !aan; H.toggleAttribute('data-wijzer', aan); if (!aan) { q.hidden = true; return; } e.style.transform = `translate(${W.x.toFixed(1)}px,${W.y.toFixed(1)}px)`;
    const d = doel(), r = d && plek(d); q.hidden = !d; if (d) { const s = q.style, S = rol(d.parentElement), V = S && !d.closest('.rij.uit,#camvak') ? plek(S) : { top: -99, bottom: innerHeight + 99 }, top = Math.max(V.top, r.top - 5), onder = Math.min(V.bottom, r.bottom + 5); s.left = r.left - 5 + 'px'; s.top = top + 'px'; s.width = r.width + 10 + 'px'; s.height = Math.max(10, onder - top) + 'px'; }
  }
  function pasMuis() { if (W.echt) return toonMuis(false); if (!eigen) return; const m = wijsNu(); if (m !== (modus === 'muis')) { zetModus(m ? 'muis' : 'knop'); if (m && !schrijft) document.activeElement?.blur?.(); } if (!m) { stil(); if (W.neer) wijsWeg(); } else if (W.x < 0) { W.x = innerWidth * .5; W.y = innerHeight * .5; } toonMuis(m); }
  const stil = () => { W.k = {}; };
  function loop(t) {
    W.raf = 0; const nuT = nu(), dt = Math.min(.1, Math.max(.001, (nuT - W.was) / 1000)); W.was = nuT; const k = W.k, aan = n => k[n] > nuT, dx = (aan('rechts') ? 1 : 0) - (aan('links') ? 1 : 0), dy = (aan('neer') ? 1 : 0) - (aan('op') ? 1 : 0); if (!dx && !dy || !wijsNu()) { stil(); return toonMuis(wijsNu()); }
    if (nuT - W.echtT > 250) { const q = Math.min(1, Math.max(0, (nuT - W.sinds - 160) / 750)), v = 170 + 1030 * q * q * (3 - 2 * q), m = dx && dy ? .72 : 1; let sy = dy;
      if (dy && nuT - W.sinds > 200) { const S = W.S?.isConnected ? W.S : rol(document.elementFromPoint(W.x, W.y)); if (S) { const V = plek(S), z = 58, max = S.scrollHeight - S.clientHeight; if (dy > 0 ? W.y > Math.min(V.bottom, innerHeight) - z && S.scrollTop < max - 1 : W.y < Math.max(V.top, 0) + z && S.scrollTop > 1) { S.scrollTop += dy * v * dt; sy = 0; } } } // aan de rand schuift de tekst mee
      schuifMuis(dx * v * m * dt, sy * v * m * dt); }
    toonMuis(true); W.raf = requestAnimationFrame(loop);
  }
  function schuifMuis(dx, dy) { W.x = Math.min(innerWidth - 4, Math.max(2, W.x + dx)); W.y = Math.min(innerHeight - 4, Math.max(2, W.y + dy)); if (W.neer && (dx || dy)) { clearTimeout(W.kijk); W.neer.matches?.('input[type=range]') ? zetSchuif(W.neer) : zend('pointermove', W.neer); } }
  function wijsPijl(k, her, t) { delete W.k[ANDERS[k]]; const nieuw = !(W.k[k] > t); W.k[k] = opGezien ? Infinity : t + (her ? 260 : 110); if (nieuw && !her) { W.sinds = t; W.S = SPEEL[k] && (k === 'op' || k === 'neer') ? rol(document.elementFromPoint(W.x, W.y)) : null; /* dit vak schuift mee zolang je drukt */ const s = 6; schuifMuis(k === 'links' ? -s : k === 'rechts' ? s : 0, k === 'op' ? -s : k === 'neer' ? s : 0); } if (!W.raf) { W.was = t; W.raf = requestAnimationFrame(loop); } toonMuis(true); }
  const zend = (soort, e, M = PointerEvent, x = {}) => { const q = new M(soort, { bubbles: true, cancelable: true, composed: true, view: self, clientX: W.x, clientY: W.y, button: 0, buttons: soort === 'pointerdown' || soort === 'pointermove' ? 1 : 0, pointerId: WID, pointerType: 'mouse', isPrimary: true, ...x }); q.vanTv = true; e.dispatchEvent(q); };
  const zetSchuif = e => { const r = plek(e), min = +e.min || 0, max = +(e.max || 100), st = +e.step || 1, v = min + Math.min(1, Math.max(0, (W.x - r.left - 10) / Math.max(1, r.width - 20))) * (max - min); e.value = Math.round((v - min) / st) * st + min; e.dispatchEvent(new Event('input', { bubbles: true })); };
  function wijsNeer() { if (W.neer || nu() - W.echtT < 400) return; const e = doel() || document.elementFromPoint(W.x, W.y); if (!e) return; stil(); W.neer = e; W.knop = !!doel(); W.ok = !W.knop && waar() === 'koers' && opBeeld(e) ? 1 : 0; /* OK op het beeld is de boost */ wijzer().classList.add('neer'); zend('pointerdown', e); if (e.matches('input[type=range]')) zetSchuif(e); if (W.ok && Toneel.cam !== 'kant') { W.ok = 0; okKoers(); } else if (W.ok) W.kijk = setTimeout(() => { W.ok = 0; houd('muis', 'KeyV'); }, 260); } // op het beeld vasthouden is de verrekijker
  function wijsWeg() { clearTimeout(W.kijk); los('muis'); const e = W.neer; W.neer = null; wijzer().classList.remove('neer'); if (e) zend('pointerup', e.isConnected ? e : document.body); return e; }
  function wijsOp() {
    const e = wijsWeg(); if (W.ok) { W.ok = 0; return okKoers(); } if (!e?.isConnected || W.knop && doel() !== e) return; if (tekst(e)) return schrijf(e); if (e.matches('select')) return kiesOptie(e, 1); if (e.matches('input[type=range]')) { e.dispatchEvent(new Event('change', { bubbles: true })); return; }
    zend('click', e, MouseEvent, { detail: 1 }); setTimeout(pasMuis, 0);
  }
  function zetMuis(a, zacht) { const zeg = zacht ? () => { } : meld;
    a = !!a; try { a ? localStorage.setItem(MUISL, '1') : localStorage.removeItem(MUISL); } catch (e) { } if (a === eigen) return; W.echt = false; stil(); sluitRij(); if (W.neer) wijsWeg();
    if (a) { const f = document.activeElement, r = f && f !== document.body && !leesvak(f) && plek(f); if (r && r.width && r.bottom > 0 && r.top < innerHeight) { W.x = Math.min(r.right - 12, r.left + r.width * .72); W.y = (r.top + r.bottom) / 2; } eigen = true; pasMuis(); zeg(waar() === 'koers' ? 'Muis aan. Met de knop Pijltjes ga je terug.' : 'Muis aan. Houd OK weer een seconde vast voor de pijltjes.'); }
    else { const d = modus === 'muis' ? doel() : null; eigen = false; toonMuis(false); zetModus('knop'); if (d && waar() === 'menu' && lijst().includes(d)) naar(d); setTimeout(bij, 0); zeg(waar() === 'koers' ? 'Pijltjes aan. Houd omlaag vast voor de knoppen.' : 'Pijltjes aan. Houd OK een seconde vast voor de muis.'); }
    muisKnop();
  }
  // eenmaal op het beginscherm: vertellen dat de muis er is
  const TIPL = 'red-palulu-tv-muistip'; let getipt = true; try { getipt = !!localStorage.getItem(TIPL); } catch (e) { } const muisTip = () => { if (getipt || eigen || knopT < 0 || waar() !== 'menu' || !begin() || zicht('uitslag')) return; getipt = true; try { localStorage.setItem(TIPL, '1'); } catch (e) { } meld('Liever een muis? Houd OK een seconde vast.', 9000); };
  // in de knoppenrij van een ren staat de wissel als knop, want daar is OK de boost
  const muisKnop = () => { const r = $('knoppen'); if (!r || !$('hud').classList.contains('koers') || typeof Samen !== 'undefined' && Samen.aan || $('hud').classList.contains('opening')) return; let b = $('tvmuisk'); if (!b) { b = document.createElement('button'); b.id = 'tvmuisk'; b.dataset.doe = 'tvmuis'; const g = r.lastElementChild; (g?.matches('div:not(#camvak,#spoel)') ? g : r).append(b); /* in de herhaling staan de knoppen in groepjes */ } const n = eigen ? 'Pijltjes' : 'Muis'; if (b.dataset.n !== n) { b.dataset.n = n; b.dataset.w = eigen ? '0' : '1'; b.textContent = n; b.title = eigen ? 'Kiezen met de pijltjes' : 'Kiezen met een muis over het beeld'; } };
  /* OK in het menu drukt bij het loslaten, zodat een seconde vasthouden iets anders kan zijn. Een tv die loslaten nooit meldt, drukt meteen: daar gaat wisselen via Instellingen.
     Een afstandsbediening die vasthouden doorgeeft als los en weer vast, telt als vasthouden */
  let okOp = false, okIn = null, okKlik = 0;
  const okDoe = () => { if (modus === 'muis') { if (wijsNu()) { wijsNeer(); wijsOp(); } } else if (waar() === 'menu') druk(); };
  function okMenu(her, t) {
    if (!okOp) { if (!her && t - okT > 180) { okT = t; okDoe(); } return; } if (okKlik) { clearTimeout(okKlik); okKlik = 0; return; } if (okIn || her) return;
    okIn = { t: setTimeout(() => { if (!okIn) return; okIn.lang = true; if (waar() === 'menu') zetMuis(!eigen); }, 900) };
  }
  function okLos() { okOp = true; if (W.neer && !okIn) wijsOp(); if (!okIn) return; clearTimeout(okKlik); okKlik = setTimeout(() => { okKlik = 0; const q = okIn; okIn = null; if (!q) return; clearTimeout(q.t); if (!q.lang) okDoe(); }, 50); }

  /* ---------- OK die niet als toets aankomt ----------
     een smart-tv (1-1-2027): in een ren deed OK niets, dus geen cruise en geen boost. Een tv-browser kan OK op vier manieren doorgeven, en alle vier tellen nu:
     als toets, alleen het loslaten ervan, als klik op de plek van zijn eigen aanwijzer, of als klik op de knop die gekozen is. Voor de laatste is er tijdens een ren een onzichtbare knop (vanger) */
  let okToetsT = -1e4, okTikT = -1e4, okNeer = false, klaarT = -1e4, beeldT = -1e4;
  const opBeeld = e => !!e && !H.classList.contains('bloot') && !e.closest?.(KIES + ',#camvak,#gids,#pauze,#uitslag,#instel,#handboek,#tvproef') && (e.id === 'beeld' || e === document.body || e === H || !!$('hud')?.contains(e));
  const okKoers = () => { koers('ok', false); setTimeout(() => los('ok'), 120); };
  function okTik() {
    const t = nu(); if (t - okToetsT < 600 || t - okTikT < 250) return; okTikT = t; if (filmAan()) return Introfilm.druk(); const w = waar();
    if (w === 'koers') return eigen && wijsNu() ? (wijsNeer(), wijsOp()) : okKoers(); if (w === 'menu') return eigen && wijsNu() ? (wijsNeer(), wijsOp()) : undefined;
    if (w === 'speel') { if ($('hud').dataset.oef === 'sok') { los('ok'); houd('ok', 'Space'); setTimeout(() => los('ok'), 380); } else { stuur('keydown', 'Space'); stuur('keyup', 'Space'); } }
    else if (w === 'haas') { if (vast.ok) los('ok'); else { houd('ok', 'Space'); clearTimeout(vast.ok.t); } } // zonder loslaten: een keer OK is gas geven, nog een keer is stoppen
  }
  const vanger = () => { let e = $('tvok'); if (!e) { e = document.createElement('button'); e.id = 'tvok'; e.type = 'button'; e.tabIndex = -1; e.setAttribute('aria-label', 'OK'); e.addEventListener('click', q => { q.stopPropagation(); okTik(); }); document.body.append(e); } return e; };

  /* ---------- knoppen proberen: laat zien wat de tv doorgeeft ---------- */
  let proefE = null, proefT = 0, proefN = 0, proefM = -1e4;
  function proef() {
    if (proefE) return; proefE = document.createElement('div'); proefE.id = 'tvproef'; proefE.innerHTML = '<div><b>Knoppen proberen</b><p>Druk rustig op OK, op elk pijltje, op Terug en op Play. Houd OK ook een keer lang vast. Hier staat wat je tv doorgeeft. Doet een knop niets? Maak dan een foto van dit scherm.</p><ol></ol><p class="klein"></p></div>'; document.body.append(proefE); document.activeElement?.blur?.(); proefN = 0; proefT = nu() + 20000;
    const z = proefE.querySelector('p.klein'), ua = navigator.userAgent.match(/Tizen [\d.]+|SamsungBrowser\/[\d.]+|Chrome\/\d+/g)?.join(', ') || navigator.userAgent.slice(0, 80), klok = setInterval(() => { const r = Math.ceil((proefT - nu()) / 1000); z.textContent = `${ua}. Sluit vanzelf over ${Math.max(0, r)} tellen.`; if (r <= 0) { clearInterval(klok); proefE.remove(); proefE = null; okNeer = false; setTimeout(bij, 0); } }, 250);
  }
  function proefLog(e, x) {
    proefT = Math.max(proefT, nu() + 12000); const SO = { keydown: 'toets in', keyup: 'toets los', keypress: 'teken', pointerdown: 'aanwijzer drukt', click: 'klik', pointermove: 'aanwijzer beweegt' }; if (e?.type === 'pointermove') { if (nu() - proefM < 1500) return; proefM = nu(); }
    const l = proefE.querySelector('ol'), q = document.createElement('li'), k = e && 'key' in e; q.value = ++proefN; q.textContent = x || `${SO[e.type] || e.type}${k ? `: ${e.key || '?'} ${e.keyCode}${e.code ? ' ' + e.code : ''}${e.repeat ? ' herhaald' : ''}${welke(e) ? ' = ' + welke(e) : ' (onbekend)'}` : e.clientX != null ? ` op ${Math.round(e.clientX)}, ${Math.round(e.clientY)}` : ''}${e.view && e.view !== self ? ' (buiten)' : ''}`; l.append(q); while (l.children.length > 18) l.firstChild.remove();
  }
  for (const s of ['click', 'keypress', 'pointermove']) addEventListener(s, e => { if (!proefE || !e.isTrusted) return; if (s === 'pointermove' && !e.movementX && !e.movementY) return; proefLog(e); if (s === 'click') { e.preventDefault(); e.stopImmediatePropagation(); } }, true);

  /* ---------- tijdens het spelen ---------- */
  const stuur = (soort, code, shiftKey = false) => { const e = new KeyboardEvent(soort, { code, key: code, shiftKey, bubbles: true, cancelable: true }); e.vanTv = true; const a = document.activeElement; (a && a.id !== 'tvok' ? a : document.body).dispatchEvent(e); };
  let opGezien = false; const losT = {}, houd = (k, code) => { const t = opGezien ? 0 : setTimeout(() => los(k), 700); /* een tv die loslaten nooit meldt */ if (vast[k]) { clearTimeout(vast[k].t); vast[k].t = t; return; } vast[k] = { code, t }; stuur('keydown', code); }, los = k => { const v = vast[k]; if (!v) return; clearTimeout(v.t); delete vast[k]; stuur('keyup', v.code); }, allesLos = () => Object.keys(vast).forEach(los);
  const groteStap = () => { const r = $('stuur') || document.querySelector('#opzij:not([hidden]) .groot'); return r && (r.id ? r.dataset.g === '1' : !r.hidden && !r.classList.contains('weg')) ? r : null; }, verKnop = () => { const v = $('ver'); return v && !v.hidden && !v.disabled ? v : null; }, scherp = a => { scherpT = a ? nu() + 3500 : 0; $('stuur')?.classList.toggle('shift', a && !!groteStap()); $('ver')?.classList.toggle('scherp', a); document.querySelector('#opzij .groot')?.classList.toggle('scherp', a); };
  function openRij() { rij = true; rijT = nu(); H.dataset.tvrij = '1'; const l = lijst(); naar(l.find(e => e.matches('[data-doe=cam][aria-pressed=true]')) || l.find(e => e.matches('[data-doe=tempo][aria-pressed=true]')) || l.find(e => e.id === 'camknop') || l[0]); }
  function sluitRij() { if (!rij) return; rij = false; delete H.dataset.tvrij; if ($('hud')?.contains(document.activeElement)) document.activeElement.blur(); }
  function pauzeer() { allesLos(); pauze = true; H.dataset.tvpauze = '1'; Toneel.pauze = true; const g = document.querySelector('#spk [data-doe=tvverder]'); if (g) naar(g); }
  function hervat() { if (!pauze) return; pauze = false; delete H.dataset.tvpauze; Toneel.pauze = false; if ($('hud')?.contains(document.activeElement)) document.activeElement.blur(); }
  // omlaag is de volgende camera; vasthouden zet de oude camera terug en opent de knoppenrij. Vasthouden blijkt uit herhaalde drukken, of uit loslaten dat uitblijft
  let neerN = 0, neerT = 0, neerWas = '', neerVast = false; const neerLang = () => { clearTimeout(neerT); if (rij || waar() !== 'koers') return; neerVast = true; spel().DOE.cam(neerWas); spel().DOE.camnaam(); openRij(); };
  function camNeer(her) { if ($('ritcam')) return spel().DOE.ritcam(); if (her) { if (++neerN === 2) neerLang(); return; } neerN = 0; neerWas = Toneel.cam; clearTimeout(neerT); spel().DOE.wisselcam(1); if (opGezien) neerT = setTimeout(neerLang, 700); }
  // omhoog vasthouden is de verrekijker: zolang je drukt zie je je eigen hond groot. De korte druk ervoor wordt teruggedraaid
  let opVorig = -1e6, opN = 0, opT = 0; const kijkOp = () => { clearTimeout(opT); if (waar() !== 'koers' || Toneel.cam !== 'kant' /* de verrekijker werkt alleen langs de reling */) return; if ($('hud').classList.contains('herhaal')) stuur('keydown', 'ArrowUp'); else scherp(false); houd('op', 'KeyV'); };
  function kijkLang(her) { if (vast.op) { houd('op', 'KeyV'); return true; } if (her || nu() - (losT.op || -1e4) < 45) { if (++opN === 2) kijkOp(); return true; } opN = 0; clearTimeout(opT); if (opGezien) opT = setTimeout(kijkOp, 600); return false; }
  function koers(k, her) {
    if (Samen.aan && !$('ritweg') && Toneel._test.koers?.wacht <= 0) { if (k === 'terug') return her || spel().DOE.terug(); if (k === 'speel') return her || spel().DOE.pauze(); if (her && samenIn[k]) { clearTimeout(samenIn[k].t); samenIn[k].t = opGezien ? 0 : setTimeout(() => samenLos(k), 700); return; } if (her) return; if (Samen.afstand(k, true)) { if (samenIn[k]) clearTimeout(samenIn[k].t); samenIn[k] = { t: opGezien ? 0 : setTimeout(() => samenLos(k), 700) }; return; } return k === 'ok' || k === 'neer' ? openRij() : undefined; } // twee spelers: zie js/samen.js
    if (k === 'op' && kijkLang(her)) return; if (k === 'ok' && $('aanmknop') && !$('ritweg') && Toneel._test.koers?.wacht <= 0) return her ? undefined : spel().DOE.aanm(); /* aanmoedigen: elke druk is een klap */ if (k === 'ok' && vast.ok) return houd('ok', 'KeyQ');
    if (k === 'speel' && !her) return spel().DOE.pauze(); if (k === 'ok' && $('ritweg')) return $('ritweg').click(); if (k === 'neer') return camNeer(her); if (k === 'terug') return spel().DOE.terug(); const band = $('hud').classList.contains('herhaal');
    if (band && (k === 'links' || k === 'rechts')) return stuur('keydown', k === 'links' ? 'ArrowLeft' : 'ArrowRight'); if (band && k === 'op') { if (!her) stuur('keydown', 'ArrowDown'); return; } // in de herhaling: spoelen, ook door vasthouden, en een andere hond
    if (k === 'links' || k === 'rechts') { if (her) return; if (!document.querySelector('#stuur .kant,#opzij')) return stuur('keydown', k === 'links' ? 'ArrowLeft' : 'ArrowRight'); const g = scherpT > nu() && !!groteStap(); scherp(false); return stuur('keydown', k === 'links' ? 'KeyA' : 'KeyD', g); }
    if (her) return; if (k === 'op') { const dub = nu() - opVorig < 700; opVorig = dub ? -1e6 : nu(); if (dub && Fotorol.aan) { scherp(false); return Fotorol.druk(); } /* twee keer omhoog is een foto */ return scherp(!(scherpT > nu()) && !!(groteStap() || verKnop())); } if (k !== 'ok' && k !== 'speel') return; if (band) return stuur('keydown', 'Space'); if (k === 'ok' && scherpT > nu() && verKnop()) { scherp(false); return stuur('keydown', 'KeyE'); } /* eerst omhoog, dan OK: de Versnelling */ const b = $('stuurboost'); if (b && !b.parentElement.hidden && !b.disabled) return houd('ok', 'KeyQ'); // één druk op OK is de hele boost; vasthouden doet niets extra
    if (!b && document.querySelector('#knoppen [data-doe=pauze]')) return spel().DOE.pauze(); // zonder boost is OK de pauze
    $('beeld').dispatchEvent(new PointerEvent('pointerdown', { bubbles: false })); dispatchEvent(new PointerEvent('pointerup')); // voor de start: de haas komt eerder
  }
  const samenIn = {}, samenLos = k => { const q = samenIn[k]; if (!q) return; clearTimeout(q.t); delete samenIn[k]; Samen.afstand(k, false); };
  const SPEEL = { links: 'ArrowLeft', rechts: 'ArrowRight', op: 'ArrowUp', neer: 'ArrowDown' }, ANDERS = { links: 'rechts', rechts: 'links', op: 'neer', neer: 'op' };

  /* ---------- Terug ---------- */
  const begin = () => { const s = spel(); return !!s && !s.S && !s.start && !zicht('instel') && !zicht('handboek') && !zicht('uitslag'); }; // op het beginscherm kan ook de scheurkalender openliggen
  const filmAan = () => typeof Introfilm !== 'undefined' && Introfilm.aan; // de introfilm: OK en Terug slaan hem over
  function terug() {
    const t = nu(); if (t - terugT < 400) return; terugT = t; if (filmAan()) return Introfilm.sluit(0); if (schrijft) return klaar(); const w = waar(); if (w === 'laad') return;
    if (zicht('instel')) return spel().DOE.terug(); if (zicht('handboek')) return $('hulpklaar').click(); if (w === 'speel') return pauzeer(); if (pauze) return hervat(); if (rij) return sluitRij();
    if (begin()) { if (t - wegT < 4000) return weg(); wegT = t; return meld('Druk nog een keer op Terug om te stoppen.'); } spel()?.DOE.terug(); setTimeout(bij, 0);
  }
  function weg() { try { doc.defaultView.history.go(-diep - 1); } catch (e) { } }
  let meldT = 0; function meld(x, duur = 3800) { let m = $('tvmeld'); if (!m) { m = document.createElement('div'); m.id = 'tvmeld'; m.setAttribute('role', 'status'); document.body.append(m); } m.textContent = x; m.hidden = false; clearTimeout(meldT); meldT = setTimeout(() => { m.hidden = true; }, duur); }
  // sommige tv's geven Terug niet als toets maar gaan een bladzijde terug. Daarom liggen er een paar lege bladzijden onder het spel
  const stapel = () => { if (diep > 5) return; try { for (; diep < 6; diep++) history.pushState({ tv: diep + 1 }, ''); } catch (e) { diep = 9; } };
  addEventListener('popstate', () => { diep = Math.max(0, diep - 1); if (proefE) return proefLog(null, 'bladzijde terug = terug'); if (nu() - wegT < 4000 && begin() && nu() - terugT >= 400) return; terug(); });

  /* ---------- de knoppen van de afstandsbediening ---------- */
  function neer(e) {
    if (e.vanTv) return false; if (proefE) { proefLog(e); return true; } const k = welke(e); if (!k || e.ctrlKey || e.altKey || e.metaKey) return false; const t = nu(); if (k === 'ok') { okNeer = true; okToetsT = t; } const her = e.repeat || t - in_[k] < 650 || k === 'neer' && t - (losT[k] || -1e4) < 45; in_[k] = t; /* zonder keyup telt een druk na een pauze gewoon als nieuw */ W.echt = false; if (!eigen && modus !== 'knop') zetModus('knop'); knopT = t;
    if (k !== 'terug') stapel(); if (filmAan()) { if (!her) { if (k === 'terug') terug(); else if (k === 'ok') Introfilm.druk(); else if (k === 'links' || k === 'rechts') Introfilm.sprong?.(k === 'links' ? -1 : 1); /* vorig en volgend hoofdstuk in het uitlegfilmpje */ } return true; } if (schrijft) { if (k === 'links' || k === 'rechts') return false; if (her) return true; klaar(); if (k === 'ok' || k === 'terug') return true; }
    if (document.documentElement.classList.contains('bloot')) { if (!her) { spel().DOE.bloot(); setTimeout(bij, 0); } return true; }
    if (k === 'neer' && neerVast) { if (her) return true; neerVast = false; } const w = waar(); if (w === 'laad') return true; if (rij) rijT = t;
    if (eigen) { pasMuis(); if (wijsNu()) { if (SPEEL[k]) { wijsPijl(k, her, t); return true; } if (k === 'ok' && w === 'koers') { if (her) return true; if ($('ritweg') && !doel()) $('ritweg').click(); else { wijsNeer(); if (!okOp) wijsOp(); } return true; } } }
    if (w === 'speel') { if (k === 'terug') { if (!her) terug(); } else if (SPEEL[k]) { los(ANDERS[k]); houd(k, SPEEL[k]); } else if (k === 'ok' && $('hud').dataset.oef === 'sok') { if (vast[k] && !e.repeat && t - (losT[k] || t) >= 45) los(k); losT[k] = 0; houd(k, 'Space'); } /* bij de sok is elke druk een ruk, ook als je snel achter elkaar drukt (een tv die bij vasthouden los en in stuurt, doet dat binnen 45 ms). Vasthouden is trekken */ else if (!her) { stuur('keydown', 'Space'); stuur('keyup', 'Space'); } return true; }
    if (w === 'haas') { if (k === 'terug') { if (!her) { allesLos(); terug(); } } else if (k === 'ok' || k === 'op') houd(k, 'Space'); return true; }
    if (k === 'terug') { if (!her) terug(); return true; } if (w === 'koers') { koers(k, her); return true; }
    if (k === 'ok') { okMenu(her, t); return true; } if (!SPEEL[k]) { if (!her && zicht('hud') && $('hud').classList.contains('herhaal')) stuur('keydown', 'Space'); return true; }
    if (rij && k === 'op') { const a = document.activeElement; if (!a || !beste(plek(a), 'op', lijst().filter(x => x !== a))) { sluitRij(); return true; } } if (her && t - laatst < 130) return true; laatst = t; schuif(k); return true;
  }
  // een afstandsbediening die vasthouden doorgeeft als los en weer vast, mag niet haperen: loslaten telt pas na een zevende seconde
  function op(e) { if (e.vanTv) return false; if (proefE) { proefLog(e); return true; } const k = welke(e); if (!k) return false; if (k === 'ok' && !okNeer && nu() > 1500 && !schrijft && nu() - klaarT > 800) { /* alleen het loslaten kwam door */ if (filmAan() || waar() !== 'menu') okTik(); else if (nu() - okTikT > 250) { okTikT = nu(); okDoe(); } return true; } if (k === 'ok') okNeer = false; opGezien = true; losT[k] = nu(); if (k === 'ok') okLos(); if (W.k[k]) W.k[k] = nu() + 50; if (samenIn[k]) { clearTimeout(samenIn[k].t); samenIn[k].t = setTimeout(() => samenLos(k), 140); } if (k === 'neer') clearTimeout(neerT); if (k === 'op') clearTimeout(opT); delete in_[k]; if (vast[k]) { clearTimeout(vast[k].t); vast[k].t = setTimeout(() => los(k), 140); } return !schrijft; }
  const toets = e => e.type === 'keyup' ? op(e) : neer(e); for (const s of ['keydown', 'keyup']) addEventListener(s, e => { if (toets(e)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  addEventListener('blur', () => { stil(); if (W.neer) wijsWeg(); if (okIn) { clearTimeout(okIn.t); okIn = null; } allesLos(); for (const k in in_) delete in_[k]; });
  addEventListener('pointermove', e => { if (!e.isTrusted || !e.movementX && !e.movementY) return; if (eigen) { W.x = e.clientX; W.y = e.clientY; W.echtT = nu(); if (nu() - knopT > 700 && !W.echt) { W.echt = true; toonMuis(false); } } if (modus !== 'muis' && nu() - knopT > 700) zetModus('muis'); }, true); // een echte muis gaat voor de onze
  // de aanwijzer van de tv zelf: OK naast de knoppen is ook dan de boost. Bij Langs de reling pas bij het loslaten, want vasthouden is daar de verrekijker
  addEventListener('click', e => { if (!e.isTrusted || proefE || waar() !== 'koers' || !opBeeld(e.target)) return; const n = nu() - beeldT; if (n < 450 || n > 3000) okTik(); }, true);
  addEventListener('pointerdown', e => { if (e.vanTv) return; if (proefE) { if (e.isTrusted) { proefLog(e); e.preventDefault(); e.stopImmediatePropagation(); } return; } if (e.isTrusted && !e.button && waar() === 'koers' && opBeeld(e.target)) { if (Toneel.cam === 'kant') beeldT = nu(); else { beeldT = nu() - 1000; okTik(); } } if (e.isTrusted) W.echtT = nu(); if (e.isTrusted && nu() - knopT > 300 && modus !== 'muis') zetModus('muis'); if (tekst(e.target)) { e.target.readOnly = false; schrijft = e.target; } }, true);
  document.addEventListener('focusout', e => { if (e.target === schrijft && document.activeElement !== schrijft) setTimeout(() => { if (schrijft === e.target && document.activeElement !== schrijft) { schrijft.readOnly = true; schrijft = null; } }, 60); });

  // houdt de keuze in beeld als het boekje opnieuw getekend is, en ruimt op als een ren of training voorbij is
  function bij() {
    if (proefE) return; pasMuis(); if (filmAan()) return; muisKnop(); muisTip();
    const w = waar(); if (uitleg()) { gewacht = true; Toneel.pauze = true; } else if (gewacht) { gewacht = false; if (!zicht('instel') && !zicht('handboek')) Toneel.pauze = false; }
    if (w !== 'speel' && w !== 'haas' && !(w === 'koers' && (vast.op?.code === 'KeyV' || vast.muis || vast.ok?.code === 'KeyQ'))) allesLos(); if (pauze) { if (!zicht('hud') || !$('spk')) hervat(); else if (!zicht('instel') && !zicht('handboek')) Toneel.pauze = true; } if (rij && (!zicht('hud') || !$('hud').classList.contains('koers') || (nu() - rijT > 12000 && !zicht('instel')))) sluitRij(); if (scherpT && scherpT < nu()) scherp(false);
    if (modus === 'muis' && !schrijft && (w === 'koers' || w !== 'laad' && eigen && wijsNu()) && (!document.activeElement || document.activeElement === document.body)) vanger().focus({ preventScroll: true }); if (modus !== 'knop' || w === 'laad' || schrijft) return; for (const e of document.querySelectorAll('input:not([type=range],[readonly])')) e.readOnly = true; const a = document.activeElement;
    if (w !== 'menu') { const v = vanger(); if (a !== v) v.focus({ preventScroll: true }); return; }
    const g = zicht('gids') ? ($('gids').querySelector('h3')?.textContent || '') + '|' + ($('gidsknop')?.textContent || '') : ''; if (g !== gidsWas) { gidsWas = g; const k = $('gidsknop'), l = g && lijst(), wijs = document.querySelector('.wijs'), d = wijs && g && l.find(e => e === wijs || wijs.contains(e)), z = g && (k && kan(k) && !(d && k.textContent === 'Overslaan') ? k : d); if (z && !zicht('instel') && !zicht('handboek')) return laagNaam() === 'uitslag' ? (z.focus({ preventScroll: true }), onthoud(z)) : naar(z); }
    if (a && a !== document.body && laag().some(l => l.contains(a)) && kan(a)) { if (naarE === a && nu() - naarT < 2500) schuifMee(a); /* een foto of tabel die later komt duwt de knop weg */ if (toen !== a) { toen = a; onthoud(a); } return; } if (zicht('hud') && $('hud').classList.contains('uitloop')) return; const l = lijst(), e = l.length && zoek(l); if (!e) return; if (laagNaam() === 'uitslag') { e.focus({ preventScroll: true }); onthoud(e); toen = e; } else naar(e); // de uitslag begint bovenaan, bij de finishfoto
  }
  addEventListener('DOMContentLoaded', () => setInterval(bij, 120));
  return { aan, kader, herken, get keus() { return keus; }, zet, doc, kan: self === top || kader, toets, hervat, proef, get muis() { return eigen; }, zetMuis, get modus() { return modus; }, get knop() { return modus === 'knop'; } };
})();
