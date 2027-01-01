/* Je jaar op de videoband (tweede beoordeling, punt 11; Jeroen koos op 1-1-2027 alle suggesties): "In december kijk je terug op je drie mooiste rennen, tien seconden per stuk, als een oude VHS-band met muziek en titels."
   Dit bestand kiest en bewaart de rennen. Het afspelen staat in js/bandspeler.js, dat pas wordt opgehaald als je een band opent.
   Een ren is geen film: js/herhaling.js bewaart waar elke hond per stap was (ongeveer 100 kB per ren). De rennen staan in een eigen opslag in de browser (IndexedDB red-palulu-band), los van de herhalingen die je zelf bewaart.
   Tijdens het seizoen blijven de beste zes staan, daarna de beste drie. Van jaren voor deze versie zijn er geen rennen; herhalingen die je toen zelf bewaarde, komen er wel op.
   Een kop: { id, kid: kennel, j: jaar, dag, baan, bn, afstand, mij: nummer van je hond in de ren, hond, hid, naam: "Finale", ronde, kl, plek, tijd, punt, w: waarom hij mooi was } */
self.Jaarband = (() => {
  const TOP = 3, RUIM = 6, VOL = 100 /* was 66, tot er drie kennels naast elkaar konden staan: zoveel rennen bewaart het spel samen, van alle kennels op dit apparaat */, jaarVan = t => new Date(t).getUTCFullYear(), merk = () => Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36), telt = S => !!S && !S.oefen && !S.vrij, goed = d => d.f && !d.val && !d.storen;
  let db = null, L = null, H = [], dag = 0; const open = () => db ||= new Promise((ja, nee) => { const r = indexedDB.open('red-palulu-band', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kop', { keyPath: 'id' }); r.result.createObjectStore('band'); }; r.onsuccess = () => ja(r.result); r.onerror = () => nee(r.error); }).catch(e => { db = null; throw e; });
  const doe = async (soort, f) => { const D = await open(); return new Promise((ja, nee) => { const T = D.transaction(['kop', 'band'], soort), r = f(T.objectStore('kop'), T.objectStore('band')); T.oncomplete = () => ja(r && 'result' in r ? r.result : r); T.onerror = T.onabort = () => nee(T.error); }); };
  const weg = id => { L = L.filter(q => q.id !== id); return doe('readwrite', (k, b) => { k.delete(id); b.delete(id); }); }, zet = async (kop, u) => { await doe('readwrite', (k, b) => { k.put(kop); b.put(u, kop.id); }); L = [...L.filter(q => q.id !== kop.id), kop]; };
  async function laad() { if (L) return L; try { L = await doe('readonly', k => k.getAll()); } catch (e) { L = []; } try { H = (await Herhaling.lijst()).filter(q => !q.vrij && q.mij >= 0); } catch (e) { H = []; } return L; }

  /* ---------- hoe mooi was een ren? ---------- */
  // de plaats van je hond toen de eerste halverwege was
  function halfweg(K, i) { const b = K.band || K.bron; if (!b) return 0; const s = Spel.BAND.indexOf('s'), half = (K.s0 + K.sFin) / 2; for (const d of b.d) { const l = d.map(r => r[s]); if (Math.max(...l) >= half) return 1 + l.filter(x => x > l[i]).length; } return 0; }
  const PLEK = [0, 30, 16, 10], RONDE = [0, 2, 8, 22];
  // o: { ronde: 0 tot en met 3, titel, record, eerste: de eerste ren van deze hond, zege: zijn eerste zege }
  function punt(K, i, o) {
    const d = K.d[i], l = K.uitslag().filter(goed), pl = goed(d) ? l.indexOf(d) + 1 : 0, w = []; let p = (pl ? PLEK[pl] || 4 : 0) + (RONDE[o.ronde] || 0); const erbij = (n, ...x) => { p += n; w.push(x); };
    if (o.titel) { if (pl === 1) erbij(45, 'titel', String(o.titel)); else p += 8; } if (o.record) erbij(26, 'record');
    if (o.zege && pl === 1) erbij(16, 'zege'); else if (o.eerste) erbij(9, 'eerste');
    const buur = pl === 1 ? l[1] : pl ? l[pl - 2] : null, m = buur ? Math.abs(buur.f - d.f) * ((pl === 1 ? buur : d).v0f || 15) : 99; if (m < .75) erbij(m < .35 ? 16 : 8, 'krap', +m.toFixed(2));
    const h = pl ? halfweg(K, i) : 0; if (h - pl > 1) erbij(5 * (h - pl), 'van', h); return { p, pl, w };
  }
  // de mooiste eerst, met wat afwisseling: liever een andere dag, een andere hond en een andere baan. De eerste drie van een langere keuze zijn altijd dezelfde als van een korte
  function kies(l, n) { const r = [], rest = [...l]; while (r.length < n && rest.length) { const w = q => q.punt - r.reduce((a, x) => a + (x.dag === q.dag ? 25 : 0) + (x.hid === q.hid ? 8 : 0) + (x.baan === q.baan ? 3 : 0), 0); rest.sort((a, b) => w(b) - w(a) || a.dag - b.dag); r.push(rest.shift()); } return r; }

  /* ---------- na elke ren met een eigen hond ---------- */
  async function neem(S, K, i, o) {
    if (!telt(S) || i < 0 || !K.band) return; const kid = S.kid ||= merk(), t = K.dag || S.t, j = jaarVan(t), d = K.d[i], h = d.h, q = punt(K, i, o), wint = K.uitslag()[0];
    const kop = { id: merk(), op: Date.now(), kid, j, dag: t, baan: K.baan.id, bn: K.baan.n, afstand: K.afstand, mij: i, hond: h.naam, hid: h.id, naam: o.naam, ronde: o.ronde, kl: o.kl, plek: q.pl, tijd: q.pl ? +d.f.toFixed(2) : 0, ...(d.val ? { val: 1 } : {}), wint: goed(wint) ? wint.naam : '', punt: Math.round(q.p), w: q.w };
    await laad(); const ik = L.filter(x => x.kid === kid), dubbel = ik.filter(x => x.dag === t && x.ronde === o.ronde && x.hid === h.id) /* de finale die je overdoet: de laatste telt */, al = ik.filter(x => x.j === j && !dubbel.includes(x)), houd = kies([...al, kop], RUIM);
    for (const x of dubbel) await weg(x.id); if (!houd.includes(kop)) return;
    await new Promise(r => setTimeout(r, 500)); /* eerst de uitslag in beeld, dan het inpakken */ const p = Herhaling.pak(K); if (!p) return; const u = await Herhaling.zip(p); kop.kb = Math.ceil(u.length / 1024); await zet(kop, u);
    for (const x of al) if (!houd.includes(x)) await weg(x.id); for (const k of new Set(ik.map(x => x.j))) if (k < j) { const l = L.filter(x => x.kid === kid && x.j === k), r = kies(l, TOP); for (const x of l) if (!r.includes(x)) await weg(x.id); }
    while (L.length > VOL) await weg([...L].sort((a, b) => (a.kid === kid) - (b.kid === kid) || a.op - b.op)[0].id);
  }

  /* ---------- de banden van deze kennel ---------- */
  const ronde = n => /kwart|halve/i.test(n) ? 2 : /herkansing/i.test(n) ? 1 : /finale/i.test(n) ? 3 : 0;
  // een herhaling die de speler zelf bewaarde, hoort bij de mooiste: die koos hij uit
  const vanHer = S => H.filter(q => q.kennel === S.kennel && S.honden.some(h => h.naam === q.hond)).map(q => { const r = ronde(q.naam || ''); return { id: q.id, her: 1, j: jaarVan(+q.dag), dag: +q.dag, baan: q.baan, bn: q.bn, afstand: +q.afstand, mij: +q.mij, hond: q.hond, hid: S.honden.find(h => h.naam === q.hond).id, naam: q.naam || '', ronde: r, plek: +q.plek || 0, tijd: q.hond === q.wint ? +q.tijd || 0 : 0, wint: q.wint || '', punt: 15 + (+q.plek ? PLEK[+q.plek] || 4 : 0) + RONDE[r], w: [] }; });
  // [{ j, af: het seizoen is voorbij, l: de rennen op volgorde van datum }], het nieuwste jaar eerst
  function jaren(S) {
    if (!L || !telt(S)) return []; const nu = jaarVan(S.t), ik = S.kid ? L.filter(q => q.kid === S.kid) : [], her = vanHer(S).filter(q => !ik.some(x => x.dag === q.dag && x.hid === q.hid && x.ronde === q.ronde)), alle = [...ik, ...her].filter(q => q.j <= nu);
    return [...new Set(alle.map(q => q.j))].sort((a, b) => b - a).map(j => ({ j, af: j < nu || !!S.einde, l: kies(alle.filter(q => q.j === j), TOP).sort((a, b) => a.dag - b.dag || a.ronde - b.ronde) }));
  }
  const kop = (S, id) => jaren(S).flatMap(q => q.l).find(q => q.id === id);
  // S.jb: van welk jaar je de band al zag of wegklikte
  const nieuw = S => { const q = jaren(S).find(x => x.af); return q && q.j > (S.jb || 0) && q.j >= jaarVan(S.t) - 1 ? q : null; };
  /* het etiket: eerst stond er iets anders op de band, en dat is doorgestreept. Een + ervoor: dat schreef oom Piet erop (js/bandspeler.js) */
  const ETIKET = { 1987: 'Bruiloft, deel 1', 1988: 'De tuin', 1989: "Ameland '86", 1990: 'Bruiloft, deel 2', 1991: '+alsjeblieft', 1992: 'Sinterklaas', 1993: 'Voetbal', 1994: 'Zwemles', 1995: 'Dierentuin', 1996: 'Niet wissen!' };
  const etiket = j => [ETIKET[j] || ETIKET[1987 + (j - 1987) % 10] || '', `Rennen ${j}`], oud = (j, t) => { const x = ETIKET[j]; return !x ? '' : x[0] === '+' ? `<u>${x.slice(1)}</u>${t}` : `<s>${x}</s>${t}`; };
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  return {
    etiket,
    // de rug van de band, voor op de plank en in de recorder. De voorkant, voor op de kaart bij Mijn honden
    rug: (j, x = '') => `<span class="vhsrug${x ? ' ' + x : ''}"><b>${oud(j, ' ')}Rennen ${j}</b></span>`,
    hoes: j => `<span class="vhsband" aria-hidden="true"><b>${oud(j, '')}<span>Rennen ${j}</span></b><i></i><i></i></span>`,
    TOP, laad, neem, punt, kies, jaren, nieuw, kop, /* de dag van de ren die nu op de band speelt, voor het jaargetijde rond de baan */ get dag() { return dag; }, set dag(t) { dag = t; },
    // de lijst met zelf bewaarde herhalingen is veranderd
    async ververs() { try { H = (await Herhaling.lijst()).filter(q => !q.vrij && q.mij >= 0); } catch (e) { /* dan de oude */ } },
    async haal(q) { if (q.her) return Herhaling.haal(q.id); const u = await doe('readonly', (k, b) => b.get(q.id)); return u ? Herhaling.uitZip(u) : null; },
    wis: async () => { L = []; H = []; try { await doe('readwrite', (k, b) => { k.clear(); b.clear(); }); } catch (e) { /* geen opslag, dan valt er niets te wissen */ } },
    // mee in het kennelbestand, en weer terug
    async pak(S) { if (!S.kid) return []; const r = []; try { await laad(); for (const kop of L.filter(q => q.kid === S.kid)) { const u = await doe('readonly', (k, b) => b.get(kop.id)); if (u) r.push({ kop, u: b64(new Uint8Array(u)) }); } } catch (e) { /* dan zonder */ } return r; },
    async terug(l, S) { if (!Array.isArray(l) || !S.kid) return; try { await laad(); for (const q of l) { const k = q?.kop; if (!k || !/^[a-z0-9]+$/.test(k.id) || L.some(x => x.id === k.id) || !isFinite(k.dag) || !isFinite(k.mij) || !isFinite(k.punt) || typeof k.bn !== 'string') continue; await zet({ ...k, kid: S.kid, w: Array.isArray(k.w) ? k.w : [] }, Uint8Array.from(atob(q.u), c => c.charCodeAt(0))); } } catch (e) { console.warn(e); } }
  };
})();
