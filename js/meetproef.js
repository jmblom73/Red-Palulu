/* Meetproef: laat het spel zelf proefrennen lopen, zodat je ziet wat een cijfer doet (cijfereditor, wens van Jeroen, 29-12-2026). Uitrekenen klopt niet, dus alles wordt gemeten met de echte spelregels uit js/spel.js.
   MeetBron krijgt een eigen Spel (SpelBron), los van het spel dat je speelt. Het draait in een paar workers tegelijk; kan dat niet, dan in de pagina zelf, in kleine stukjes. */
const MeetBron = Spel => {
  const { EK, DAG, KAL, BANEN, clamp, dat, Koers } = Spel; let z = 1; const kopie = x => JSON.parse(JSON.stringify(x));
  const worp = () => { z = (z + 0x6D2B79F5) | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const schud = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const VAST = { tineke: ['rivale', 'rivale'], esmee: ['esmee', 'esmee'], mads: ['mads', 'madsHond'], ...Object.fromEntries(Object.keys(Spel.JONG).map(id => [id, [id, 'jong']])) };
  // bij een loopbaan worden niet alle rennen bewaard als band: dat scheelt de helft van de tijd
  const kaal = K => { K.band = null; return K; };

  /* ---------- een kennel met de honden van dat jaar ---------- */
  function stal(o) {
    const T = dat(`${o.jaar}-05-20`), s = Spel.nieuw('proef'), i = KAL.findIndex(e => e.baan && !e.weg && e.t >= T); s.i = i; s.t = KAL[i].t; s.droog = KAL[i].t; s.riv = {}; Spel.poule(s); const lotje = s.honden[0], p = Spel.doel(lotje, s.t); for (const e of EK) lotje.k[e] = p[e] * .985; let f, key = 'teefA', grey = false;
    const fris = h => { if (h.sekse === 'teef') h.lc = { t0: s.t - 90 * DAG, c: 210 }; return h; }; fris(lotje);
    if (o.hond === 'lotje') f = lotje; else if (VAST[o.hond]) { const [id, maak] = VAST[o.hond]; f = Object.values(s.riv).flat().find(h => h.id === id); if (!f) { f = Spel[maak](id); s.riv[f.sekse + 'A'].push(f); } key = f.sekse + 'A'; } else if (o.hond === 'paapie' || o.hond === 'kanon') { grey = true; f = Spel.greys(s).find(h => o.hond === 'kanon' ? h.ster : h.turbo) || Object.assign(o.hond === 'kanon' ? Spel.kanonskogel() : Spel.paapie(), { vorm: 90 }); } else if (o.hond === 'kl:grey') { grey = true; Spel.greys(s); key = 'grey'; } else if (o.dier?.grey) { grey = true; f = kopie(o.dier); f.blessure = 0; Spel.greys(s); } else if (o.dier) { f = kopie(o.dier); key = f.sekse + (f.klasse || 'A'); s.riv[key] = (s.riv[key] || []).filter(h => h.id !== f.id); if (f.echt) f = Object.assign(lotje, { k: f.k }); f.blessure = 0; } else if (/^kl:/.test(o.hond)) { key = o.hond.slice(3); f = null; }
    // vaste nummers: aan het nummer hangen dagvorm en zwakke spieren, en zo komt dezelfde proef altijd op hetzelfde uit
    { let i = 0; for (const h of [...Object.keys(s.riv).sort().flatMap(k => s.riv[k]), ...(s.greys || [])]) if (!h.vast && h !== f) h.id = 'p' + i++; }
    if (f) fris(f); return { s, f, key, grey, lotje, t0: s.t };
  }
  // vijf tegenstanders: gewoon veld, met de rivalen erbij, of de sterkste vijf
  function tegen(A, o, f) {
    const { s, key, grey, lotje } = A, kan = l => l.filter(h => h !== f && !(h.rust > s.t) && Spel.loops(h, s.t).fase !== 'loops'); if (grey) return schud(s.greys.filter(h => h !== f)).slice(0, 5);
    const pool = kan(s.riv[key] || []), vast = pool.filter(h => h.vast), rest = pool.filter(h => !h.vast); if (key === 'teefA' && f !== lotje && o.tegen !== 'zonder' && !(o.jaar > 1991)) vast.push(lotje);
    if (o.tegen === 'rivalen') return [...vast, ...schud(rest)].slice(0, 5); if (o.tegen === 'sterk') return [...rest, ...vast].sort((a, b) => Spel.totaal(b.k) - Spel.totaal(a.k)).slice(0, 5); if (o.tegen === 'zonder') return schud(rest).slice(0, 5);
    return schud([...rest, ...vast.filter(h => Math.random() < (h === lotje ? .7 : h.komt ?? 1))]).slice(0, 5);
  }
  const WISSEL = ['pekela', 'amsterdam', 'lelystad', 'rijssen', 'son', 'oss'], BAK = 10, BAKKEN = 62;
  function rennen(o, zaad, n) {
    z = zaad; const A = stal(o), { s, grey } = A, R = { n: 0, win: 0, drie: 0, pl: [0, 0, 0, 0, 0, 0], m: 0, tijd: 0, tijd2: 0, top: 0, top2: 0, gat2: 0, kop30: 0, gat: 0, bles: 0, val: 0, stoor: 0, mis: 0, w: 0, wtijd: 0, spreid: 0, allen: 0, abl: 0, aval: 0, amis: 0, astoor: 0, v: Array(BAKKEN).fill(0), vn: Array(BAKKEN).fill(0), wie: {} };
    for (let q = 0; q < n; q++) {
      const f = A.f || schud((grey ? s.greys : s.riv[A.key]).filter(h => !h.vast))[0]; s.t = A.t0 + (zaad * 7 + q) % 60 * DAG; const l = tegen(A, o, f), veld = schud([f, ...l]);
      for (const h of veld) { h.echteNaam ??= h.naam; h.naam = `${h.echteNaam}|${zaad}|${q}`; /* zo krijgt elke ren een eigen dagvorm */ h.moe = 0; h.warm = 'rustig'; h.inl = null; h.uitl = null; h.kg = Spel.ideaal(h); if (!A.f) h.vorm = 80; if (h.sekse === 'teef' && (h === f || h.vast)) h.lc = { t0: s.t - 90 * DAG, c: 210 }; }
      if (!grey) { Spel.inlopen(s, f, 0, o.inlopen); if (f.inl.laat) { veld.splice(veld.indexOf(f), 1); veld.push(f); } }
      const wis = !BANEN[o.baan], b = BANEN[wis ? WISSEL[(zaad + q) % WISSEL.length] : o.baan], af = grey ? Spel.greyAf(b) : o.lang && !b.thuis ? Spel.lang(b) : Spel.kort(b), K = kaal(new Koers(veld, b, af, s.t, grey ? { ras: 'greyhound' } : {})), d = K.d.find(x => x.h === f); let bak = -1, k30 = 0, g = 0;
      while (!K.stap() && g++ < 6000) if (!d.f && !d.val) { const m = d.s - K.s0, x = Math.floor(m / BAK); if (x > bak && x >= 0 && x < BAKKEN) { bak = x; R.v[x] += d.v; R.vn[x]++; } if (!k30 && m >= 30) { k30 = 1; if (!K.d.some(y => y !== d && y.s > d.s)) R.kop30++; } }
      const u = K.uitslag(), heel = x => x.f && !x.val && !x.hink, i = u.indexOf(d), wint = i === 0 && !d.val && !d.storen; R.n++; if (wint) R.win++; if (i < 3 && !d.val) R.drie++; R.pl[i]++; if (heel(d)) { R.m++; R.tijd += d.f; R.tijd2 += d.f * d.f; R.top += d.top * 3.6; R.top2 += (d.top * 3.6) ** 2; { const x = d.f - Math.min(...u.filter(heel).map(y => y.f)); R.gat += x; R.gat2 += x * x; } }
      const gew = x => !!(x.hink || x.teen || x.val && x.bles); if (gew(d)) R.bles++; if (d.val) R.val++; if (d.storen) R.stoor++; if (/slechtestart|tevroeg/.test(d.mom)) R.mis++; for (const x of K.d) { R.allen++; if (gew(x)) R.abl++; if (x.val) R.aval++; if (x.storen) R.astoor++; if (/slechtestart|tevroeg/.test(x.mom)) R.amis++; const id = x.h.echt ? 'lotje' : x.h.vast ? x.h.id : ''; if (id) { const w = R.wie[id] ||= [0, 0]; w[0]++; if (u[0] === x && !x.val && !x.storen) w[1]++; } }
      const fin = u.filter(heel).map(x => x.f).sort((a, b) => a - b); if (fin.length > 1) { R.w++; R.wtijd += fin[0]; R.spreid += fin[fin.length - 1] - fin[0]; }
    } return R;
  }

  /* ---------- Lotjes hele loopbaan: zoals een speler die gewoon traint, elke wedstrijd meedoet en half uitloopt ---------- */
  function loopbaan(o, zaad, n, meld) {
    z = zaad; const J = {}; const s = Spel.nieuw('proef'), h = s.honden[0], tr = ['bal', 'fiets', 'bocht', 'samen', 'sok', 'mix']; let ziek = 0;
    while (!s.einde) {
      const e = KAL[s.i], jr = new Date(s.t).getUTCFullYear(), r = { j: { [jr]: { r: 0, w: 0, d: 0, wd: 0, geld: 0, bl: 0 } } }, q = r.j[jr]; if (jr > 1991) break;
      if (e.baan && !Spel.magStarten(h, e, s.t) && h.moe <= 50) { const T = Spel.begin(s, e, Spel.groep(h, e), [h]), kas = s.kas; let g = 0; while (!T.eind && g++ < 8) { for (const x of T.h) if (!x.uit) { const mijn = x.l.includes(h.id); Spel.naarStart(s, T, x, o.inlopen); const K = kaal(new Koers(Spel.veldVan(s, T, x), BANEN[e.baan], e.afstand, s.t, { weer: Spel.weer(s, e, Spel.blokVan(T.r, T.kl)) })); K.uit(); const uit = Spel.verwerk(s, T, x, K, e); if (mijn) { q.r++; if (uit[h.id].plaats === 1 && !uit[h.id].val && !uit[h.id].dis) q.w++; if (T.r < 3) Spel.naRen(h, .7, s.t); } } Spel.verder(s, T, e); } const p = T.punt[h.id]; q.d++; if (p?.plaats === 1) q.wd++; q.geld += s.kas - kas; Spel.naRen(h, .7, s.t, true); s.toer = {}; }
      if (h.blessure > 0 && !ziek) q.bl++; ziek = h.blessure > 0; const oud = h.voeding; h.training = h.moe > 42 ? 'rust' : tr[s.i % 6]; { const g = Spel.over(h); h.voeding = g > .02 ? 'klein' : g < -.02 ? 'pasta' : o.voeding || 'brok'; } h.spel = { [h.training]: .5 };
      s.greyDag = { t: s.t, uit: 1 }; s.riv = s.riv || {}; licht(s, e); ziek = ziek || h.blessure > 0; if (h.blessure > 0 && !q.bl && oud) q.bl += 0; r.stap = 1; meld?.(r);
    } return { klaar: 1 };
  }
  // naar de volgende dag, zonder de rennen van de andere groepen na te lopen
  function licht(s, e) { const w = e.baan; if (w) { s.toer = Object.fromEntries(Spel.groepen(e).map(k => [k, { eind: [], h: [], oud: [] }])); } Spel.vooruit(s); s.nestIn = null; }

  /* ---------- opgroeien: jonge honden van 5 tot 36 maanden, met steeds dezelfde training ---------- */
  const VAN = 5, TOT = 36;
  function opgroeien(o, zaad, n) {
    z = zaad; const R = { n: 0, g15: 0, g15q: 0, g24: 0, g24q: 0, g36: 0, g36q: 0, c: Array(TOT - VAN + 1).fill(0), k15: Array(8).fill(0), k24: Array(8).fill(0), k36: Array(8).fill(0), a: Array(8).fill(0), bl: 0, rust: 0, stap: 0 }, t0 = dat('1987-04-05');
    for (let q = 0; q < n; q++) {
      const h = Spel.hond({ naam: 'x', sekse: 'teef', geb: t0, gen: Spel.maakGen(66, 9), klaar: .5, vorm: 60 }); let t = t0 + VAN * 30.44 * DAG, m = VAN; const pl = Spel.plafond(h.gen), schrijf = () => { while (m <= TOT && Spel.maanden(h, t) >= m) { const k = EK.map(e => h.k[e]); R.c[m - VAN] += k.reduce((a, b) => a + b, 0) / 8; for (const x of [15, 24, 36]) if (m === x) { const g = k.reduce((a, b) => a + b, 0) / 8; R['g' + x] += g; R['g' + x + 'q'] += g * g; k.forEach((v, i) => { R['k' + x][i] += v; }); } m++; } };
      Spel.rijp(h, t); schrijf(); let was = 0; while (m <= TOT) { const g = Spel.over(h); h.training = h.moe > 42 && o.training !== 'rust' ? 'rust' : o.training; h.voeding = g > .04 ? 'klein' : g < -.05 ? 'pasta' : o.voeding; if (h.training === 'rust') R.rust++; R.stap++; t += 14 * DAG; Spel.train(h, 14, t); if (h.blessure > 0 && !was) R.bl++; was = h.blessure > 0; schrijf(); } R.n++; EK.forEach((e, i) => { R.a[i] += pl[e]; });
    } return R;
  }

  /* ---------- nesten van Lotje met een dekreu ---------- */
  function nesten(o, zaad, n) {
    z = zaad; const R = { n: 0, p: 0, met: 0, super: 0, geheim: 0, laat: 0, type: 0, uit: 0, groot: 0, som: Array(8).fill(0), best: 0, best2: 0, beter: 0 }, s = Spel.nieuw('proef'), L = s.honden[0], v = Spel.REUEN.find(r => r.id === o.vader) || Spel.REUEN[0], gem = h => { const p = Spel.plafond(h.gen); return EK.reduce((a, e) => a + p[e], 0) / 8; }, mg = gem(L);
    for (let q = 0; q < n; q++) { const l = Spel.nest(v, L, s.t); R.n++; let b = 0, m = 0; for (const h of l) { R.p++; const p = Spel.plafond(h.gen), g = gem(h); b = Math.max(b, g); if (g > mg) R.beter++; EK.forEach((e, i) => { R.som[i] += p[e]; }); if (Spel.superVan(h).length) { R.super++; m = 1; } if (h.geheim) R.geheim++; if (h.laat) R.laat++; if (h.type) R.type++; else if (h.aard === 'uit') R.uit++; if (Spel.teGroot(h)) R.groot++; } R.best += b; R.best2 += b * b; R.met += m; } return R;
  }

  /* ---------- het weer: hele seizoenen achter elkaar ---------- */
  const DAGEN = KAL.filter(e => e.baan && !e.weg && e.t < dat('1991-12-31'));
  function weer(o, zaad, n) {
    z = zaad; const R = { s: 0, d: 0, nat: 0, stort: 0, onweer: 0, ronde: 0, natr: 0, mnd: Array(12).fill(0), mn: Array(12).fill(0) }; for (let q = 0; q < n; q++) { const S = { weerz: 1 + Math.floor(Math.random() * 1e9), regen: { k: o.regen || 'normaal' } }; R.s += 5; for (const e of DAGEN) { let v = 0, on = 0; for (let b = 1; b < 16; b += 2) { const w = Spel.weer(S, e, b); R.ronde++; if (w.valt) R.natr++; v = Math.max(v, w.valt); if (w.onweer) on = 1; } const m = new Date(e.t).getUTCMonth(); R.d++; R.mn[m]++; if (v) { R.nat++; R.mnd[m]++; } if (v > .7) R.stort++; R.onweer += on; } } return R;
  }
  const TAAK = { rennen, loopbaan, opgroeien, nesten, weer }; let vormen = '';
  // m = { taak, o, w, zaad, n, banen }: w zijn de eigen cijfers, banen de aangepaste renbanen
  return (m, meld) => { const oud = Math.random; Math.random = worp; try { const q = JSON.stringify(m.banen || {}); if (q !== vormen) { vormen = q; for (const id in BANEN) Spel.zetBaan(id, (m.banen || {})[id]); } Spel.zetCijfers(m.w); return TAAK[m.taak](m.o, m.zaad, m.n, meld); } finally { Math.random = oud; } };
};
if (typeof module !== 'undefined') module.exports = MeetBron;
