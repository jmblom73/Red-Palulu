/* Het fotorolletje (werklijst van Jeroen, 31-12-2026, punt 17; op de schets zei hij "Ja, bouw het zo"). In een wedstrijd druk je zelf af, met 24 foto's per seizoen. Op de foto staat wat jij vanaf de reling zag (Toneel.rolfoto in js/toneel.js), ook als je van boven kijkt. In de winter zijn ze ontwikkeld: een paar zijn mislukt, en de mooiste kies je voor het plakboek.
   S.rollen = { jaar: { l: [{ i: foto, t: dag, b: baan, x: wat je zag, p: 1 als het precies op de streep was, s: hoe hij mislukte }], o: 1 als de envelop open is, k: welke in het plakboek zit, f: een kleine kopie in Fotos } }
   De foto's zelf zijn te groot voor de kennel en staan in IndexedDB: eerst zoals ze genomen zijn (sleutel i), na het ontwikkelen als afdruk (i + 'd'). */

/* ---------- van een beeld uit de ren naar een afdruk uit 1987. soort: '' (gelukt), 'bewogen', 'duim' of 'dubbel' (met `onder` = de vorige foto) ---------- */
const Rolletje = (() => {
  const B = 900, H = 600, doek = (b = B, h = H) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
  let korrel = null; const ruis = () => { if (korrel) return korrel; const c = korrel = doek(), g = c.getContext('2d'), d = g.createImageData(B, H); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() + Math.random() - 1) * 92; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; };
  const laag = (g, wijze, sterk, f) => { g.save(); g.globalCompositeOperation = wijze; g.globalAlpha = sterk; f(g); g.restore(); }, vul = (g, k) => { g.fillStyle = k; g.fillRect(0, 0, B, H); };
  // de datum: zeven streepjes per cijfer, zoals een camera hem op de film brandde
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd' }, LIJN = { a: [0, 0, 1, 0], b: [1, 0, 1, 1], c: [1, 1, 1, 2], d: [0, 2, 1, 2], e: [0, 1, 0, 2], f: [0, 0, 0, 1], g: [0, 1, 1, 1] };
  function datum(g, tekst, x, y, m = 11) {
    g.save(); g.lineCap = 'round'; g.strokeStyle = '#ffb35c'; g.shadowColor = '#ff5a1f'; g.shadowBlur = 9; g.lineWidth = 3.2; const b = [...tekst].reduce((a, t) => a + (t === "'" ? .9 : t === ' ' ? 1.5 : 1.95) * m, 0); x -= b;
    for (const t of tekst) {
      if (t === "'") { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y + m * .7); g.stroke(); x += m * .9; continue; } if (t === ' ') { x += m * 1.5; continue; }
      for (const s of SEG[t] || '') { const [a, b, c, d] = LIJN[s]; g.beginPath(); g.moveTo(x + a * m, y + b * m); g.lineTo(x + c * m, y + d * m); g.stroke(); } x += m * 1.95;
    } g.restore();
  }
  // een vinger over een hoek van de lens: wazig en rozerood, want hij zit veel te dichtbij
  function duim(g) { g.save(); g.translate(60, H - 10); g.rotate(-.55); g.scale(1, .56); for (const [r, a] of [[400, .5], [360, .75], [330, 1]]) { const v = g.createRadialGradient(0, 0, 10, 0, 0, r); v.addColorStop(0, `rgba(96,30,18,${a})`); v.addColorStop(.5, `rgba(158,66,42,${a})`); v.addColorStop(.82, `rgba(214,128,96,${a * .8})`); v.addColorStop(1, 'rgba(224,150,118,0)'); g.fillStyle = v; g.fillRect(-r, -r, 2 * r, 2 * r); } g.restore(); }
  function ontwikkel(rauw, { soort = '', onder = null, stempel = '', zaad = Math.random(), m = 1 } = {}) { // m: hoeveel keer zo groot als een gewone afdruk
    const c = doek(B * m, H * m), g = c.getContext('2d'); g.scale(m, m);
    if (soort === 'bewogen') { const n = 26, s = 78; for (let i = 0; i < n; i++) { g.globalAlpha = 1 / (i + 1); g.drawImage(rauw, (i / (n - 1) - .5) * s, Math.sin(i / n * 3) * 9 - 4, B, H); } g.globalAlpha = 1; laag(g, 'destination-over', 1, () => g.drawImage(rauw, 0, 0, B, H)); }
    else { g.filter = 'blur(.7px) saturate(1.12)'; g.drawImage(rauw, 0, 0, B, H); g.filter = 'none'; }
    if (soort === 'dubbel' && onder) { laag(g, 'multiply', 1, () => vul(g, '#8d8d8d')); laag(g, 'screen', .8, () => g.drawImage(onder, 0, 0, B, H)); }
    if (soort === 'duim') duim(g);
    // de kleuren van een afdruk die een tijd in een doos lag: warm in het licht, een beetje magenta in het donker
    laag(g, 'soft-light', .5, () => vul(g, '#ffd9a0')); laag(g, 'screen', .16, () => vul(g, '#6b2f3a')); laag(g, 'multiply', .55, () => vul(g, '#fff0d6'));
    laag(g, 'overlay', .2, () => g.drawImage(ruis(), 0, 0)); laag(g, 'overlay', .2, () => g.drawImage(ruis(), 0, 0, B / 2, H / 2, 0, 0, B, H)); // fijne en grovere korrel
    // donkere hoeken, en soms een streep licht dat langs de deur van de camera kwam
    const v = g.createRadialGradient(B / 2, H / 2, H * .42, B / 2, H / 2, B * .66); v.addColorStop(0, 'rgba(40,18,8,0)'); v.addColorStop(1, 'rgba(40,18,8,.5)'); vul(g, v);
    if (zaad > .82) { const l = g.createLinearGradient(B, 0, B - 190, 60); l.addColorStop(0, 'rgba(255,120,30,.85)'); l.addColorStop(.4, 'rgba(255,170,60,.35)'); l.addColorStop(1, 'rgba(255,190,90,0)'); laag(g, 'screen', 1, () => vul(g, l)); }
    if (stempel) datum(g, stempel, B - 40, H - 52); return c;
  }
  return { ontwikkel, doek, B, H };
})();

const Fotorol = (() => {
  const $ = i => document.getElementById(i), MAX = () => Spel.ROL.max, jaarVan = t => new Date(t).getUTCFullYear(), nieuwId = () => Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36);
  let G = null; const koppel = o => { G = o; }; // van js/scherm.js: S, esc, bewaar, teken, TV, MUIS, pijl
  const RANG = ['eerste', 'tweede', 'derde', 'vierde', 'vijfde', 'zesde'], getal = (n, een, meer) => `${n} ${n === 1 ? een : meer}`, fotos = n => getal(n, 'foto', "foto's");

  /* ---------- de bewaarplaats. Lukt die niet (een heel strenge browser), dan blijven de foto's tot je het spel sluit ---------- */
  const Bak = (() => {
    let db = null, mem = {}; const open = () => db ||= new Promise((ja, nee) => { const r = indexedDB.open('red-palulu-rol', 1); r.onupgradeneeded = () => r.result.createObjectStore('foto'); r.onsuccess = () => ja(r.result); r.onerror = () => nee(r.error); }).catch(e => { db = null; throw e; });
    const doe = async (soort, f) => { const D = await open(); return new Promise((ja, nee) => { const T = D.transaction('foto', soort), r = f(T.objectStore('foto')); T.oncomplete = () => ja(r && r.result); T.onerror = T.onabort = () => nee(T.error); }); };
    const haal = async k => { if (mem[k]) return mem[k]; try { return await doe('readonly', s => s.get(k)); } catch (e) { return undefined; } };
    return {
      haal, async zet(k, v) { mem[k] = v; try { await doe('readwrite', s => s.put(v, k)); delete mem[k]; } catch (e) { console.warn('Foto alleen in het geheugen', e); } },
      async weg(k) { delete mem[k]; try { await doe('readwrite', s => s.delete(k)); } catch (e) { /* dan blijft hij staan */ } }, async wis() { mem = {}; try { await doe('readwrite', s => s.clear()); } catch (e) { /* er was niets */ } },
      // als beeld om mee te tekenen, of null
      async beeld(k) { const v = await haal(k); if (!v) return null; try { if (typeof v === 'string') { const m = new Image(); m.src = v; await m.decode(); return m; } return await createImageBitmap(new Blob([v], { type: 'image/jpeg' })); } catch (e) { console.warn('Foto niet te lezen', e); return null; } }
    };
  })();

  /* ---------- het rolletje van dit jaar ---------- */
  const rol = (S, maak) => { const j = jaarVan(S.t), R = S.rollen; return R?.[j] || (maak ? (S.rollen = R || {})[j] = { l: [] } : null); }, over = S => Math.max(0, MAX() - (rol(S)?.l.length || 0));
  const mag = S => !!S && Instel.get('rol') && !S.vrij && !S.oefen && Groei.open(S, 'foto') && over(S) > 0;
  // de laatste wedstrijd van een jaar. Daarna is het winter en ligt de envelop klaar
  const slot = {}, laatste = j => (j <= Spel.EINDJAAR && slot[j]) || (slot[j] = Math.max(0, ...Spel.KAL.filter(e => e.baan && jaarVan(e.t) === j).map(e => e.t))), klaar = (S, j) => !!S.rollen?.[j]?.l.length && (!!S.einde || S.t > laatste(j));
  const envelop = S => Object.keys(S.rollen || {}).map(Number).filter(j => klaar(S, j) && !S.rollen[j].o).sort((a, b) => a - b)[0] || 0;

  /* ---------- in de ren: de cameraknop ---------- */
  const KNOP = `<svg viewBox="0 0 72 50" aria-hidden="true"><defs><linearGradient id="kka" x2="0" y2="1"><stop stop-color="#4b4950"/><stop offset=".55" stop-color="#26252a"/><stop offset="1" stop-color="#131215"/></linearGradient><radialGradient id="kkb" cx=".36" cy=".3" r=".8"><stop stop-color="#8fb4e0"/><stop offset=".42" stop-color="#1f3557"/><stop offset="1" stop-color="#070b14"/></radialGradient></defs><rect x="7" y="3" width="15" height="9" rx="3.500" fill="#e23b22"/><path d="M26 12l3-7q1-3 4-3h11q3 0 4 3l3 7z" fill="#37353b"/><rect x="1.500" y="8.500" width="69" height="40" rx="8" fill="url(#kka)" stroke="#0a090b" stroke-width="1.500"/><path d="M2 17h68" stroke="#cfc8ba" stroke-width="2.500"/><circle cx="25" cy="31" r="15" fill="#0b0b0d"/><circle cx="25" cy="31" r="12" fill="none" stroke="#66636b" stroke-width="1.500"/><circle cx="25" cy="31" r="8" fill="url(#kkb)"/><ellipse cx="22" cy="28" rx="2.600" ry="1.800" fill="#fff" opacity=".8"/><circle cx="55" cy="32.500" r="13" fill="#f8f3e6" stroke="#0a090b" stroke-width="1.500"/><text x="55" y="39" text-anchor="middle" fill="#17120f">24</text><g class="flits"><circle cx="55" cy="10" r="8" fill="#fff"/><path d="M55-9l3 13h-6zM74-1L62 9l-3-4zM36-1l12 10 3-4zM77 17l-16-3 1-4z" fill="#fff"/></g></svg>`;
  let nu = null, vuil = 0, laatst = 0;
  function hud(K, h, naam) {
    nu = null; const S = G?.S; if (!mag(S)) return; const b = document.createElement('button'), nieuw = !Object.values(S.rollen || {}).some(r => r.l.length); b.id = 'kiekknop'; b.type = 'button'; b.hidden = true; b.innerHTML = KNOP + (G.TV ? `<kbd>${G.pijl('▲▲')}</kbd>` : G.MUIS ? '<kbd>F</kbd>' : ''); if (G.MUIS && !G.TV) b.title = 'Maak een foto (F)'; h.append(b);
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); druk(); }); b.addEventListener('click', e => { if (!e.detail) druk(); /* met een schermlezer */ });
    nu = { K, b, S, naam, t: 0, nieuw }; teller();
  }
  const teller = () => { const n = over(nu.S); nu.b.querySelector('text').textContent = n; nu.b.classList.toggle('vol', !n); nu.b.setAttribute('aria-label', n ? `Maak een foto. Nog ${n} op het rolletje` : 'Het rolletje is vol'); };
  // elk beeld van de ren: niet tijdens het filmpje met de brommer, en altijd op een plek waar niets anders staat
  function stap(K) { if (!nu || nu.K !== K) return; const uit = !!K.film; if (nu.b.hidden !== uit) { nu.b.hidden = uit; nu.t = 0; } const t = performance.now(); if (!uit && t - nu.t > 600) { nu.t = t; zet(); if (nu.nieuw && !nu.tip && K.t > 2) tip(`Druk af! In de winter zie je wat erop staat.`); } }
  function zet() {
    const h = $('hud'), b = nu.b, H = h.getBoundingClientRect(), w = b.offsetWidth, z = b.offsetHeight, g = 10; if (!w || !H.width) return;
    const vak = q => { const e = h.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden' ? { l: r.left - H.left, t: r.top - H.top, r: r.right - H.left, b: r.bottom - H.top } : null; };
    const st = vak('#stuur .kant'), bo = vak('#boost') || vak('#stuur .keuze'), op = vak('#opzij'), dk = vak('#denk'), ruim = h.dataset.maat === 'ruim', W = H.width, Z = H.height, kan = [];
    if (ruim) { if (bo) kan.push([bo.l - g - w, (bo.t + bo.b - z) / 2]); if (op) kan.push([op.l - g - w, op.b - z]); if (dk) kan.push([dk.r - w, dk.t - g - z]); kan.push([W - 18 - w, Z * .62], [18, Z * .62]); }
    else { if (st) kan.push([st.l, st.t - g - z]); if (bo) kan.push([bo.r - w, bo.t - g - z]); kan.push([12, Z - 12 - z], [W - 12 - w, Z - 12 - z], [12, Z * .6]); }
    const dicht = ['#stand', '#meter', '#ronde', '#omroep', '#denk', '#stuur .kant', '#stuur .kant ~ .kant', '#stuur .keuze', '#boost', '#opzij', '#opd', '#minicam', '#minicams', '#pzk', '#spoor', '#tvtip', '#tiktip', '#ritcam', '#knoppen'].map(vak).filter(Boolean), raakt = ([x, y]) => dicht.reduce((a, r) => a + Math.max(0, Math.min(x + w + 4, r.r) - Math.max(x - 4, r.l)) * Math.max(0, Math.min(y + z + 4, r.b) - Math.max(y - 4, r.t)), 0);
    let best = null, m = 1e9; for (const p of kan) { const q = [Math.max(4, Math.min(W - w - 4, p[0])), Math.max(4, Math.min(Z - z - 4, p[1]))], n = raakt(q); if (n < m) { m = n; best = q; } if (!n) break; }
    b.style.left = Math.round(best[0]) + 'px'; b.style.top = Math.round(best[1]) + 'px'; b.dataset.kant = best[0] + w / 2 < W / 2 ? 'l' : 'r'; b.toggleAttribute('data-zij', ruim && b.dataset.kant === 'r');
  }
  function tip(x) { if (!nu) return; nu.tip = 1; nu.b.querySelector('.tip')?.remove(); const s = document.createElement('span'); s.className = 'tip'; s.textContent = x; nu.b.append(s); setTimeout(() => s.remove(), 5200); }
  // wat je zag, voor achterop
  function zin(K) {
    const st = K.stand(), m = K.d[K.volg ?? (K.mij >= 0 ? K.mij : -1)] ?? st[0], r = st.indexOf(m), n = m.h.echt ? 'Lotje' : m.naam, plek = r === 0 ? 'op kop' : r === st.length - 1 && r > 2 ? 'laatste' : RANG[r], rest = K.sFin - m.s;
    if (K.wacht > 0) return [K.wacht > 3 ? 'De honden gaan het starthok in.' : 'Nog heel even. De haas komt eraan.']; if (K.stilOm) return ['De ren ligt stil.']; if (K.t < 1.3) return ['Het hok is open. Weg zijn ze!'];
    if (m.val) return [`${n} is gevallen.`]; if (Math.abs(m.f ? (K.t - m.f) * 15 : rest) < 1.8) return [`Precies op de streep! ${r === 0 ? `${n} is de eerste.` : `${n} is er als ${plek}.`}`, 1];
    if (m.f) return [r === 0 ? `${n} heeft gewonnen!` : `${n} werd ${RANG[r]}.`]; return [`Nog ${Math.max(10, Math.round(rest / 10) * 10)} meter. ${n} ligt ${plek}.`];
  }
  function druk() {
    if (!nu || $('hud').hidden || nu.K.film || nu.b.hidden || Toneel.pauze || Toneel.scene) return; const t = performance.now(); if (t - laatst < 420) return; laatst = t; /* de film moet eerst doordraaien */
    const { K, S, b } = nu, r = rol(S, 1); b.classList.remove('nu'); void b.offsetWidth; b.classList.add('nu'); b.querySelector('.tip')?.remove(); nu.tip = 1; if (r.l.length >= MAX()) { Toneel.Geluid.sluiter(true); return tip('Het rolletje is vol.'); }
    const [x, p] = zin(K), q = { i: nieuwId(), t: K.bijz ? K.dag : S.t, b: K.baan.id, x: (nu.naam ? nu.naam + '. ' : '') + x, ...(p ? { p } : {}) }; r.l.push(q); vuil = 1; teller(); Toneel.Geluid.sluiter(); if (!over(S)) tip('Dat was de laatste. Het rolletje is vol.');
    Toneel.rolfoto(r.l.length, c => c && c.toBlob(async u => { if (u) Bak.zet(q.i, await u.arrayBuffer()); }, 'image/jpeg', .9));
  }
  addEventListener('keydown', e => { if (e.code !== 'KeyF' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !nu || $('hud').hidden || !$('instel').hidden) return; e.preventDefault(); druk(); });
  // de kennel wordt pas bewaard als de ren voorbij is
  setInterval(() => { if (vuil && $('hud')?.hidden) { vuil = 0; if (G?.S === nu?.S) G.bewaar(); nu = null; } }, 1200);

  /* ---------- de winter: welke mislukken, en alles ontwikkelen ---------- */
  function lot(r) {
    if (r.mis) return; r.mis = 1; const n = r.l.length, vrij = r.l.map((q, i) => i), hoeveel = Math.min(Spel.ROL.mis, n < 3 ? 0 : n < 7 ? 1 : n < 13 ? 2 : 99); for (const s of ['bewogen', 'duim', 'dubbel', 'bewogen', 'duim', 'dubbel', 'bewogen', 'duim', 'dubbel'].slice(0, hoeveel)) { const kan = vrij.filter(i => s !== 'dubbel' || i > 0 && !r.l[i - 1].s), i = kan[Math.floor(Math.random() * kan.length)]; if (i == null) continue; r.l[i].s = s; vrij.splice(vrij.indexOf(i), 1); }
  }
  const OORDEEL = { bewogen: 'Bewogen. Ze waren te snel voor de camera.', duim: 'Een duim voor de lens. Dat zag je niet door de zoeker.', dubbel: "Dubbel belicht. De film draaide niet goed door, dus staan er twee foto's op één." }, WEG = 'Deze afdruk ligt nog op het apparaat waarop je hem maakte.', oordeel = q => q.s ? OORDEEL[q.s] : q.p ? 'Precies op het goede moment!' : 'Gelukt!';
  const stempel = t => { const d = new Date(t); return `'${String(d.getUTCFullYear()).slice(2)} ${String(d.getUTCMonth() + 1).padStart(2, ' ')} ${String(d.getUTCDate()).padStart(2, ' ')}`; }, zaad = i => [...i].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) / 997, waar = q => `${Spel.BANEN[q.b]?.n || ''}, ${Spel.datum(q.t)}`;
  let druks = {}, beurt = 0; // de afdrukken die nu op tafel liggen
  async function afdruk(r, i, vorig) {
    const q = r.l[i]; if (druks[q.i]) return druks[q.i]; let u = await Bak.haal(q.i + 'd');
    if (!u) { const rauw = await Bak.beeld(q.i); if (rauw) { const onder = q.s === 'dubbel' ? vorig || i && await Bak.beeld(r.l[i - 1].i) : null; u = Rolletje.ontwikkel(rauw, { soort: q.s === 'dubbel' && !onder ? 'bewogen' : q.s || '', onder, stempel: stempel(q.t), zaad: zaad(q.i) }).toDataURL('image/jpeg', .86); r.vers = rauw; Bak.zet(q.i + 'd', u).then(() => { if (r.l[i + 1]?.s !== 'dubbel') Bak.weg(q.i); }); } }
    return druks[q.i] = u || '-';
  }

  /* ---------- op tafel: het rode geruite kleed met de afdrukken ---------- */
  const blad = (html, soort = '') => { const u = $('uitslag'); u.innerHTML = `<div class="rolblad ${soort}"><div class="in">${html}</div></div>`; u.hidden = false; u.scrollTop = 0; }, hoek = i => (((i * 53) % 7 - 3) * .8).toFixed(1);
  const zien = (m, u) => { if (!m) return; if (u && u !== '-') { m.src = u; m.closest('.leeg')?.classList.remove('leeg'); } else m.closest('.print,.voor')?.classList.add('leeg'); m.classList.add('af'); };
  let bij = null; // { j, r, i }
  async function leg(S, j, terugNaar) {
    const r = S.rollen?.[j]; if (!r) return; const eerst = !r.o; if (eerst) { r.o = 1; lot(r); G.bewaar(); } bij = { j, r }; const b = ++beurt, n = r.l.length, mis = r.l.filter(q => q.s).length, ster = r.l.filter(q => q.p).length;
    blad(`<header><h2>Je rolletje van ${j}</h2><p>${eerst ? `${fotos(n)[0].toUpperCase() + fotos(n).slice(1)}.${mis ? ` ${mis === 1 ? 'Eén is er mislukt' : `Er zijn er ${['', '', 'twee', 'drie', 'vier', 'vijf', 'zes'][mis] || mis} mislukt`}. Zo ging dat.` : ''} ` : ''}Tik op een foto om hem groot te zien.${r.k == null ? ' Kies daarna de mooiste voor het plakboek.' : ''}${ster ? ` <b>${ster === 1 ? 'Eén foto is' : `${ster} foto's zijn`} precies op de streep gemaakt!</b>` : ''}</p></header>
      <div class="prints">${r.l.map((q, i) => `<button class="print${i === r.k ? ' keus' : ''}" id="rf-${i}" data-doe="rol" data-w="groot:${i}" style="--r:${hoek(i)}deg" aria-label="Foto ${i + 1} van ${n}. ${G.esc(waar(q))}. ${G.esc(q.x)}"><img width="900" height="600" alt="">${q.p && !q.s ? '<i class="ster" aria-hidden="true">★</i>' : ''}</button>`).join('')}</div><div class="rij"><button class="groot" data-doe="rol" data-w="weg" data-terug>Klaar</button></div>`);
    $(terugNaar != null ? `rf-${terugNaar}` : 'rf-0')?.focus({ preventScroll: terugNaar == null });
    let vorig = null; for (let i = 0; i < n; i++) { const u = await afdruk(r, i, vorig); vorig = r.vers || null; delete r.vers; if (b !== beurt) { /* dicht of een ander blad: de rest wordt vanzelf ontwikkeld als je weer kijkt */ return; } zien($(`rf-${i}`)?.querySelector('img'), u); await new Promise(ja => setTimeout(ja, eerst && !Instel.get('rustig') ? 70 : 0)); }
  }
  async function groot(S, i, om) {
    const { r, j } = bij, n = r.l.length, q = r.l[i = (i + n) % n]; bij.i = i; const b = ++beurt, gekozen = r.k === i;
    blad(`<div class="kaart"><div><div class="voor"><img width="900" height="600" alt="${G.esc(q.x)}"></div><div class="achter geenwrd"><p>${G.esc(waar(q))}.<br>${G.esc(q.x)}</p><small>Red Palulu Foto, afdruk 10 bij 15</small></div></div></div><p class="oordeel">${oordeel(q)}</p>
      <div class="rij"><button data-doe="rol" data-w="groot:${i - 1}" id="rolv" aria-label="Vorige foto">◀</button><button data-doe="rol" data-w="om" id="rolom">Achterkant</button><button class="groot" data-doe="rol" data-w="kies" id="rolkies"${gekozen ? ' disabled' : ''}>${gekozen ? 'Zit in het plakboek' : 'Deze in het plakboek'}</button><button data-doe="rol" data-w="alle" data-terug id="rolalle">Alle foto's</button><button data-doe="rol" data-w="groot:${i + 1}" id="rolw" aria-label="Volgende foto">▶</button></div>`, 'een');
    ($(om || (gekozen ? 'rolalle' : 'rolkies')))?.focus({ preventScroll: true }); const u = await afdruk(r, i); delete r.vers; if (b !== beurt) return; const m = document.querySelector('.rolblad .voor img'); zien(m, u); if (u === '-') { document.querySelector('.rolblad .oordeel').textContent = WEG; $('rolkies').disabled = true; }
  }
  // de gekozen foto: groot in het plakboek. Een kleine kopie gaat naar Fotos, dan gaat hij mee in het kennelbestand
  async function kies(S) {
    const { r, j, i } = bij, q = r.l[i], u = await afdruk(r, i); if (!u || u === '-') return; const m = new Image(); m.src = u; await m.decode().catch(() => {}); const c = Rolletje.doek(540, 360); c.getContext('2d').drawImage(m, 0, 0, 540, 360);
    r.k = i; r.f = Fotos.zet(c.toDataURL('image/jpeg', .72)); G.bewaar(); ++beurt;
    blad(`<figure class="hoekjes"><img src="${u}" width="900" height="600" alt="${G.esc(q.x)}"></figure><p class="hand geenwrd">${G.esc(waar(q))}.<br>${G.esc(q.x)}</p><p class="klein">Hij zit in het plakboek van ${j}. Een andere kiezen kan altijd nog.</p><div class="rij"><button data-doe="rol" data-w="alle">Terug naar de foto's</button><button class="groot" data-doe="rol" data-w="weg" data-terug id="rolklaar">Mooi zo</button></div>`, 'boek'); $('rolklaar').focus({ preventScroll: true });
  }
  function doe(w) {
    const S = G.S, [k, a] = String(w).split(':'); if (k === 'open') return leg(S, +a); if (k === 'groot') return groot(S, +a, $('rolv') === document.activeElement ? 'rolv' : $('rolw') === document.activeElement ? 'rolw' : ''); if (k === 'kies') return kies(S); if (k === 'alle') return leg(S, bij.j, bij.i);
    if (k === 'om') { const om = document.querySelector('.rolblad .kaart').classList.toggle('om'); $('rolom').textContent = om ? 'Voorkant' : 'Achterkant'; return; }
    ++beurt; druks = {}; bij = null; $('uitslag').hidden = true; G.teken();
  }

  /* ---------- op Thuis en in het plakboek ---------- */
  const zak = (S, j) => { const n = S.rollen[j].l.length; return `<section class="fotozak"><div><h3>Uw foto's zijn klaar</h3><p>Rolletje van ${j}, ${getal(n, 'afdruk', 'afdrukken')}</p></div><button class="groot" data-doe="rol" data-w="open:${j}" id="rolopen">Maak open</button></section>`; };
  const blok = S => { const j = S.oefen || S.vrij ? 0 : envelop(S); return j ? zak(S, j) : ''; };
  function plakblok(S, j) {
    const r = S.rollen?.[j], n = r?.l.length || 0; if (S.oefen || S.vrij) return '';
    if (r?.o) { const q = r.l[r.k]; return q ? `<section class="rolkeus"><button class="hoekjes" data-doe="rol" data-w="open:${j}" id="rolkeus" aria-label="Bekijk het hele rolletje van ${j}"><img data-rol="${q.i}" src="${Fotos.haal(r.f)}" width="900" height="600" alt="${G.esc(q.x)}"></button><p class="hand geenwrd">${G.esc(waar(q))}.<br>${G.esc(q.x)}</p><button data-doe="rol" data-w="open:${j}">Bekijk het hele rolletje, ${fotos(n)}</button></section>` : `<section class="rolkeus"><p>Je hebt nog geen foto gekozen voor het plakboek van ${j}.</p><button class="groot" data-doe="rol" data-w="open:${j}">Kies uit ${fotos(n)}</button></section>`; }
    if (n && klaar(S, j)) return zak(S, j); if (j !== jaarVan(S.t) || !Instel.get('rol') || !Groei.open(S, 'foto') || S.einde || S.t > laatste(j)) return '';
    return `<p class="rolstand">${n ? `Op je rolletje van ${j} ${n === 1 ? 'staat' : 'staan'} ${fotos(n)}. ${n < MAX() ? `Er ${MAX() - n === 1 ? 'kan er nog 1' : `kunnen er nog ${MAX() - n}`} bij.` : 'Het is vol.'}` : `Je rolletje van ${j} is nog leeg. Er kunnen ${MAX()} foto's op.`} In de winter zie je ze.</p>`;
  }
  // de grote foto in het plakboek staat er eerst als kleine kopie, en daarna scherp
  const vul = () => { for (const m of document.querySelectorAll('img[data-rol]')) { const k = m.dataset.rol; delete m.dataset.rol; Bak.haal(k + 'd').then(u => { if (u) m.src = u; }); } };

  /* ---------- mee in het kennelbestand: het rolletje dat nog dicht is helemaal, van de andere jaren alleen de gekozen foto ---------- */
  async function pak(S) {
    const uit = {}; for (const r of Object.values(S.rollen || {})) { if (r.o) { const q = r.l[r.k], u = q && await Bak.haal(q.i + 'd'); if (u) uit[q.i + 'd'] = u; continue; } for (const q of r.l) { const m = await Bak.beeld(q.i); if (!m) continue; const c = Rolletje.doek(720, 480); c.getContext('2d').drawImage(m, 0, 0, 720, 480); uit[q.i] = c.toDataURL('image/jpeg', .82); } } return uit;
  }
  async function terug(p) { for (const [k, u] of Object.entries(p || {})) if (/^[a-z0-9]+$/.test(k) && /^data:image\/jpeg;base64,[\w+/=]+$/.test(u) && !await Bak.haal(k)) await Bak.zet(k, u); }
  return { koppel, hud, stap, druk, doe, blok, plakblok, vul, pak, terug, wis: () => Bak.wis(), over, mag, klaar, get aan() { return !!nu; }, _: { Bak, rol, lot, zin, zet: () => zet(), leg, get nu() { return nu; } } };
})();
