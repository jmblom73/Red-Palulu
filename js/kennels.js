/* Drie kennels naast elkaar (punt 25 van ronde 2; Jeroen koos dat in het rapport, 1-1-2027): "Eén met Lotje, één om iets nieuws te proberen en één voor wie er thuis meespeelt. Nu is er maar plek voor één."
   De kennel waarin je speelt staat waar hij altijd stond (js/opslag.js), met zijn foto's (Fotos) en zijn krantjes (js/leesmap.js). De andere twee staan als tekst in een eigen opslag in de browser (IndexedDB red-palulu-plaatsen), met hun foto's en krantjes erbij.
   Wisselen: eerst de kennel van nu wegzetten en teruglezen of hij goed staat, dan pas de andere ervoor in de plaats. Lukt het wegzetten niet, dan verandert er niets.
   Welke plek aan de beurt is staat bij de kennel zelf, in `plek` (0, 1 of 2): dat is één keer schrijven, dus een computer die halverwege uitvalt kan plek en kennel niet door elkaar halen.
   Bij een account op claude.ai heeft elke plek zijn eigen blad: kennel, kennel-2 en kennel-3.
   Fotorolletje, videoband en reservekopieën weten zelf al bij welke kennel ze horen. Herhalingen, uitdagingen, familiestand, instellingen, banen en cijfers zijn van het apparaat en gelden voor alle drie.
   G komt uit js/scherm.js: nu() de kennel van nu als { op, spel } of null, esc, hond(h) een plaatje, prijzen(bekers), datum(t), klaar() als er iets veranderde door het account. */
globalThis.Kennels = (() => {
  const SL = 'red-palulu-plaatsen-1', N = 3, NAMEN = ['Red Palulu', 'De Proeftuin', 'De Logeermand'];
  let K = null, db = null, G = null, bezig = 0, meld = '', stap = -1;
  const lees = () => { if (!K) { try { K = JSON.parse(localStorage.getItem(SL) || 'null'); } catch (e) { /* dan leeg */ } K = [0, 1, 2].map(i => Array.isArray(K) && K[i] && typeof K[i].n === 'string' ? K[i] : null); } return K; };
  const schrijf = () => { try { localStorage.setItem(SL, JSON.stringify(lees())); } catch (e) { /* dan niet: de bordjes komen terug uit de opslag zelf, zie zoek */ } };
  const open = () => db ||= new Promise((ja, nee) => { const r = indexedDB.open('red-palulu-plaatsen', 1); r.onupgradeneeded = () => { r.result.createObjectStore('tekst'); }; r.onsuccess = () => ja(r.result); r.onerror = () => nee(r.error); }).catch(e => { db = null; throw e; });
  const doe = async (soort, f) => { const D = await open(); return new Promise((ja, nee) => { const T = D.transaction('tekst', soort), r = f(T.objectStore('tekst')); T.oncomplete = () => ja(r && 'result' in r ? r.result : r); T.onerror = T.onabort = () => nee(T.error); }); };
  const haal = n => doe('readonly', t => t.get(n)), zet = (n, x) => doe('readwrite', t => t.put(x, n)), weg = n => doe('readwrite', t => t.delete(n));
  const nu = () => Opslag.plek, geldig = p => p?.spel && p.spel.v === 1 && Array.isArray(p.spel.honden) && p.spel.honden.length ? p : null, ontleed = t => { try { return geldig(JSON.parse(t)); } catch (e) { return null; } };
  // wat er op het bordje staat, zonder de hele kennel te lezen. d = de hond op het plaatje: de beste die nog loopt
  function kop(p) { const s = p.spel, w = h => (h.uitslagen || []).filter(u => u.p === 1 && u.r === 3).length, h = [...s.honden].sort((a, b) => !!a.pensioen - !!b.pensioen || w(b) - w(a))[0]; return { n: s.kennel, t: s.t, h: s.honden.length, b: (s.bekers || []).filter(x => !x.dek).length, k: (s.bekers || []).filter(x => x.dek).length, op: p.op, kid: s.kid, ...(s.na ? { na: 1 } : {}), d: { naam: h.naam, gen: h.gen, zaad: h.zaad, geb: h.geb, sekse: h.sekse, ...(h.echt ? { echt: h.echt } : {}), ...(h.id ? { id: h.id } : {}) } }; }
  const koppen = () => { const p = G && geldig(G.nu()); return lees().map((k, i) => i === nu() ? p ? kop(p) : null : k); };
  // een kennel met zijn eigen foto's en krantjes. De vorm is die van een kennelbestand, zodat Kennel openen hem ook kan lezen
  function pak(p) { const spel = JSON.stringify(p.spel), f = {}; for (const id of Fotos.ids) { const u = Fotos.haal(id); if (u) f[id] = u; } /* allemaal, ook die alleen op het fotorolletje staan */ return `{"redpalulu":1,"op":${p.op},"fotos":${JSON.stringify(f)},"krant":${JSON.stringify(Leesmap.pak(p.spel) || null)},"spel":${spel}}`; }

  /* naar plek n. Geeft { ok: 1, p: de kennel of null als de plek leeg is }, of { ok: 0 } en dan is er niets veranderd */
  async function wissel(n) {
    if (bezig || n === nu() || !(n >= 0 && n < N)) return { ok: 0 }; bezig = 1; meld = ''; scherm(1); const van = nu(), p = geldig(G.nu()); let q = null;
    const erin = (x, i) => { Fotos.wis(); Leesmap.wis(); Opslag.neem(x, i); if (x) { for (const [id, u] of Object.entries(x.fotos || {})) Fotos.terug(id, u); Leesmap.terug(x.krant || null, x.spel); } };
    try {
      if (lees()[n]) { q = ontleed(await haal(n)); if (!q) throw new Error(`plek ${n + 1} is niet te lezen`); }
      let t = ''; if (p) { t = pak(p); await zet(van, t); if (await haal(van) !== t) throw new Error('de kennel stond niet goed'); }
      await Opslag.rust(); K[van] = p ? kop(p) : null; schrijf();
      // vanaf hier wordt er niet meer gewacht: foto's en krantjes van de ene kennel eruit, die van de andere erin. Past de andere niet, dan gaat alles terug zoals het was
      try { erin(q, n); } catch (e) { erin(ontleed(t), van); throw e; }
      return { ok: 1, p: q && { op: q.op, spel: q.spel } };
    } catch (e) { console.warn('Wisselen van kennel lukte niet', e); meld = 'Wisselen lukte niet. Er is niets veranderd en je kennel staat er nog.'; return { ok: 0 }; } finally { bezig = 0; stap = -1; scherm(0); }
  }
  // tijdens het wisselen kun je nergens op drukken, anders speel je door in een kennel die net wordt weggezet
  const stop = e => { e.preventDefault(); e.stopImmediatePropagation(); }; let doek = null;
  function scherm(aan) { for (const q of ['keydown', 'click', 'pointerdown']) aan ? addEventListener(q, stop, true) : removeEventListener(q, stop, true); doek?.remove(); doek = null; if (aan) { doek = document.createElement('div'); doek.className = 'kwissel'; doek.setAttribute('role', 'status'); doek.innerHTML = '<b>Even wisselen van kennel...</b>'; document.body.append(doek); } }
  // een andere plek leegmaken. De kennel gaat eerst naar de lijst bij Kennel openen
  async function leeg(n) {
    const k = lees()[n]; if (bezig || n === nu() || !k) return false; bezig = 1;
    try { const t = await haal(n); if (t && !await Kennelbestand.bewaar(Kennelbestand.schoon(`${k.n} - plek ${n + 1}, ${G.datum(k.t)}`), t, { kort: kort(k) })) throw new Error('geen kopie'); await weg(n); K[n] = null; schrijf(); Opslag.anderLeeg(n); meld = `Plek ${n + 1} is weer vrij. ${G.esc(k.n)} staat bij Kennel openen.`; return true; } catch (e) { console.warn(e); meld = `${G.esc(k.n)} kon niet worden bewaard, dus hij blijft staan.`; return false; } finally { bezig = 0; stap = -1; }
  }
  // de andere plekken van het account halen, als daar een nieuwere kennel staat of als hij op een ander apparaat is weggehaald
  async function account() {
    const l = await Opslag.anderen(); let anders = 0; for (const { n, p, op, leeg: w } of l) { if (n === nu()) continue; const k = lees()[n]; if (w) { if (k && op > k.op) { await weg(n).catch(() => {}); K[n] = null; anders = 1; } continue; } if (!geldig(p) || k && p.op <= k.op) continue; try { const oud = k && ontleed(await haal(n)), zelfde = oud && oud.spel.kid === p.spel.kid; await zet(n, JSON.stringify({ redpalulu: 1, op: p.op, fotos: zelfde ? oud.fotos : {}, krant: zelfde ? oud.krant : null, spel: p.spel })); K[n] = kop(p); anders = 1; } catch (e) { console.warn(e); } }
    if (anders) { schrijf(); G.klaar(); }
  }
  // zijn de bordjes weg maar de kennels niet, dan worden ze opnieuw gemaakt
  async function zoek() { let anders = 0; try { for (const n of [0, 1, 2]) if (n !== nu() && !lees()[n]) { const p = ontleed(await haal(n)); if (p) { K[n] = kop(p); anders = 1; } } } catch (e) { /* geen opslag */ } if (anders) { schrijf(); G.klaar(); } }
  const kort = k => `${k.n}, ${G.datum(k.t)}, ${k.h} ${k.h === 1 ? 'hond' : 'honden'}, ${k.b} ${k.b === 1 ? 'beker' : 'bekers'}`;

  /* ---------- de drie hokken: op het beginscherm en bij het tandwiel. plek = 'begin' of 'instel' ---------- */
  function rij(plek) {
    const l = koppen(), i0 = plek === 'begin' ? 'kb' : 'ki', vol = l.filter(Boolean).length, tv = document.documentElement.classList.contains('tv');
    return `<div class="driehok" role="group" aria-label="Je kennels">${l.map((k, i) => { const aan = i === nu(); return k ? `<button id="${i0}-${i}" class="khok k${i}" data-doe="kennelnaar" data-w="${i}" aria-pressed="${aan}"><span class="kdek" aria-hidden="true">${i + 1}</span><span class="khond">${G.hond(k.d, k.t)}</span><b>${G.esc(k.n)}</b><small>${G.datum(k.t).replace(/^\d+ /, '')}<br>${k.h} ${k.h === 1 ? 'hond' : 'honden'}<br>${k.b} ${k.b === 1 ? 'beker' : 'bekers'}</small>${aan ? '<em>Deze</em>' : ''}</button>` : `<button id="${i0}-${i}" class="khok vrij k${i}" data-doe="kennelvrij" data-w="${i}"${aan ? ' aria-pressed="true"' : ''}><span class="kdek" aria-hidden="true">${i + 1}</span><span class="khond" aria-hidden="true">+</span><b>Plek vrij</b><small>${i === 1 ? 'om iets nieuws te proberen' : i === 2 ? 'voor wie er thuis meespeelt' : 'voor een nieuwe kennel'}</small></button>`; }).join('')}</div>${meld ? `<p class="kmeld" role="status">${meld}</p>` : ''}${plek === 'instel' && vol > 1 ? `<div class="rij">${l.map((k, i) => !k || i === nu() ? '' : `<button id="kl-${i}" data-doe="kennelleeg" data-w="${i}">${stap === i ? `${G.esc(k.n)} echt weghalen?` : `${G.esc(k.n)} weghalen`}</button>`).join('')}</div>${stap >= 0 ? '<p class="klein">Er komt eerst een kopie bij Kennel openen. Weggaan doet hij dus niet echt.</p>' : ''}` : ''}`;
  }
  return {
    N, rij, wissel, leeg, async account() { await zoek(); await account(); }, kop, koppen, get nu() { return nu(); }, get bezig() { return !!bezig; }, get meld() { return meld; }, set meld(x) { meld = x; }, get stap() { return stap; }, set stap(x) { stap = x; },
    koppel(g) { G = g; },
    // de eerste lege plek, of -1. Staat er in de plek van nu niets, dan is dat hem
    get vrij() { const l = koppen(); return l[nu()] ? l.indexOf(null) : nu(); }, get aantal() { return koppen().filter(Boolean).length; }, get namen() { return koppen().filter(Boolean).map(k => k.n); },
    // de plek waar een kennel met dit kenmerk al staat, of -1
    plekVan(kid) { return kid ? koppen().findIndex(k => k && k.kid === kid) : -1; },
    naam(n) { const l = this.namen; return [NAMEN[n], ...NAMEN].find(x => !l.includes(x)) || `Kennel ${n + 1}`; },
    // alles weg, bij de volledige reset
    async wis() { const l = lees().map((k, i) => k && i !== nu() ? i : -1).filter(i => i >= 0); K = [null, null, null]; schrijf(); meld = ''; stap = -1; try { await doe('readwrite', t => t.clear()); } catch (e) { /* dan niet */ } for (const i of l) Opslag.anderLeeg(i); }
  };
})();
